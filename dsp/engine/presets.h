#ifndef VELORA_EQ
#define VELORA_EQ
#include <ctype.h>
#include <errno.h>

enum { BALANCED, VOCAL, BASS, CINEMA, GAMING, STUDIO, CUSTOM, PRESET_COUNT };
enum { PEAKING, LOW_SHELF, HIGH_SHELF };
typedef struct { int type; double hz,db,q; } Band;
typedef struct { int size; double preamp; Band bands[12]; } UserEQ;
typedef struct {
 int preset, strength, tone[5], cues, automatic;
 UserEQ eq;
} Settings;
static const char *const presetNames[]={
 "Balanced","Vocal","Bass","Cinema","Gaming","Studio","Custom EQ"
};
static const char *const shapeNames[]={"PK","LSC","HSC"};
static char *spaces(char *s){
 while(isspace((unsigned char)*s))s++;
 return s;
}
static int token(char **line,const char *word){
 char *p=spaces(*line);
 while(*word){
  if(toupper((unsigned char)*p)!=toupper((unsigned char)*word))return 0;
  p++;word++;
 }
 *line=p;
 return 1;
}
static int number(char **line,double *v,double low,double high){
 char *p=spaces(*line),*tail;
 errno=0;double x=strtod(p,&tail);
 if(tail==p||errno||!isfinite(x)||x<low||x>high)return 0;
 *line=tail;*v=x;
 return 1;
}
// Keep file identifiers independent of menu positions.
enum { FILE_LEGACY_HIFI=6, FILE_CUSTOM=7 };
static int readSettings(char **line,Settings *s){
 int lo[]={0,0,-3,-3,-3,-24,-50,0,0},hi[]={FILE_CUSTOM,200,3,3,3,0,50,15,1};
 int vals[9];
 for(int i=0;i<9;i++){
  double v;
  if(!number(line,&v,lo[i],hi[i])||trunc(v)!=v)return 0;
  vals[i]=(int)v;
 }
 s->preset=vals[0]==FILE_CUSTOM?CUSTOM:vals[0]==FILE_LEGACY_HIFI?BALANCED:vals[0];
 s->strength=vals[1];s->cues=vals[7];s->automatic=vals[8];
 memcpy(s->tone,vals+2,sizeof s->tone);
 return !*spaces(*line);
}
// Read only a small numeric subset of APO, never include or execute a command.
static int importSettings(FILE *f,Settings *out){
 if(!f)return 0;
 char line[1024];size_t total=0,len=0;
 Settings s={.preset=CUSTOM,.strength=100,.automatic=1,.cues=15};
 int header=0,pre=0;
 for(;;){
  int c=fgetc(f);
  if(c==EOF&&!len)break;
  if(++total>65536||!c||len>=sizeof line-1)return 0;
  if(c!='\n'&&c!=EOF){line[len++]=(char)c;continue;}
  line[len]=0;
  char *p=line;
  if(total==len+1&&len>=3&&!memcmp(p,"\xef\xbb\xbf",3))p+=3;
  len=0;p=spaces(p);
  if(!*p)continue;
  if(*p=='#'){
   if(token(&p,"# VELORA-1 ")){
    if(header++||!readSettings(&p,&s))return 0;
   }
   continue;
  }
  if(token(&p,"Preamp:")){
   if(pre++||!number(&p,&s.eq.preamp,-24,0)||!token(&p,"dB")||*spaces(p))return 0;
   continue;
  }
  if(!token(&p,"Filter"))return 0;
  p=spaces(p);while(isdigit((unsigned char)*p))p++;
  if(!token(&p,":"))return 0;
  if(token(&p,"OFF"))continue;
  if(!token(&p,"ON")||s.eq.size>=12)return 0;
  Band *b=&s.eq.bands[s.eq.size++];
  if(token(&p,"PK"))b->type=PEAKING;
  else if(token(&p,"LSC"))b->type=LOW_SHELF;
  else if(token(&p,"HSC"))b->type=HIGH_SHELF;
  else return 0;
  if(!token(&p,"Fc")||!number(&p,&b->hz,20,20000)||!token(&p,"Hz")||
     !token(&p,"Gain")||!number(&p,&b->db,-12,9)||!token(&p,"dB")||
     !token(&p,"Q")||!number(&p,&b->q,.2,12)||*spaces(p))return 0;
 }
 if(ferror(f)||(s.preset==CUSTOM?!s.eq.size:(s.eq.size||pre)))return 0;
 *out=s;return 1;
}
static int exportSettings(FILE *f,const Settings *s){
 if(!f)return 0;
 fprintf(f,"# VELORA-1 %d %d",s->preset==CUSTOM?FILE_CUSTOM:s->preset,s->strength);
 for(int i=0;i<5;i++)fprintf(f," %d",s->tone[i]);
 fprintf(f," %d %d\n",s->cues,s->automatic);
 if(s->preset==CUSTOM){
  fprintf(f,"Preamp: %.17g dB\n",s->eq.preamp);
  for(int i=0;i<s->eq.size;i++){
   const Band *b=s->eq.bands+i;
   fprintf(f,"Filter %d: ON %s Fc %.17g Hz Gain %.17g dB Q %.17g\n",
           i+1,shapeNames[b->type],b->hz,b->db,b->q);
  }
 }
 return !ferror(f)&&!fflush(f);
}
#endif
