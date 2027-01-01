// Blood 3.0, stereo 48 kHz. All state belongs to one stream.
#include "cues3.h"
enum { B3_DELAY=144, B3_BANDS=19 };
typedef struct {
 Cues3 cues;
 Filter bank[B3_BANDS],custom[12];
 double customMix,customTrim;
 UserEQ current;
 double db[B3_BANDS],freq[4],q[4],low[2],cross,env;
 double drive,feed,width,trim,blend,match,target,limit;
 Ear ref,wet;
 int group,samples,quiet,started,clock,pos;
 double line[B3_DELAY][2],maxima[10];
} Blood3;

static void start3(Blood3 *s,double trim){
 memset(s,0,sizeof *s);
 setupCues3(&s->cues);
 earReset(&s->ref);earReset(&s->wet);
 s->customTrim=1;s->trim=trim;s->match=s->target=s->limit=1;
}
static double approach3(double x,double goal,double mix){
 double d=goal-x;
 return fabs(d)<1e-6?goal:x+mix*d;
}

// Balanced adds bass and clarity to the device-specific response.
static const double peq[CUSTOM][4][3]={
 {{86,.95,2.1},{260,.91,-.85},{2400,.85,.65},{8600,.8,1.1}},
 {{115,.85,-.7},{310,1,-1.3},{2100,.9,2.1},{6200,1,-.6}},
 {{65,.8,3.1},{125,1,.8},{300,.9,-1.2},{3400,.75,.5}},
 {{79,1.05,2.8},{235,.9,-1.1},{1850,.78,1.2},{6600,.95,.7}},
 {{100,.83,-1.4},{360,.85,-.8},{2600,1,2.2},{5800,1,.9}},
 {{86,.95,0},{260,.91,0},{2400,.85,0},{8600,.8,0}}
};
static void shelf3(Filter *f,Band b,double db){
 double a=pow(10,db/40),w=6.283185307179586*b.hz/RATE;
 double sign=b.type==HIGH_SHELF?1:-1,c=cos(w)*sign,t=sqrt(a)*sin(w)/b.q;
 double u=a+1,v=a-1,k=1/(u-v*c+t);
 f->a=a*(u+v*c+t)*k;f->b=-sign*2*a*(v+u*c)*k;f->c=a*(u+v*c-t)*k;
 f->d=sign*2*(v-u*c)*k;f->e=(u-v*c-t)*k;
}
static void tune3(Blood3 *s,int mode,int preset,const int *v,double strength,double width,const UserEQ *eq){
 int flat=preset==STUDIO||preset==CUSTOM;
 static const double voice[4][3]={{1.7,1.65,1.35},{-.9,1.6,1.2},{1.1,.85,.65},{1.4,.7,.95}};
 static const int hz[15]={96,2150,8600,35,62,110,190,330,570,1000,1750,3000,5000,8000,12500};
 double mix=s->started?.045:1;
 for(int k=0;k<B3_BANDS;k++){
  double f,q,g;
  if(k<15){
   f=hz[k];q=k<3?.69:1.65;
   g=k<3?v[k]+(flat?0:voice[mode-1][k]):0;
   if(!flat&&mode==1&&k==7){g=-1.45;q=.85;}
  }else{
   int j=k-15;
   const double *p=peq[flat?STUDIO:preset][j];
   f=s->freq[j]=approach3(s->freq[j],p[0],mix);
   q=s->q[j]=approach3(s->q[j],p[1],mix);
   g=p[2];
  }
  double next=approach3(s->db[k],fmax(-12,fmin(9,g*strength)),mix);
  if(k>=15||!s->started||next!=s->db[k])bell(&s->bank[k],f,q,next);
  s->db[k]=next;
 }
 // Fade out before replacing the filter topology. Only the audio thread
 // owns the delay elements. Zero-gain bypass avoids stale filter tails.
 int same=eq&&eq->size==s->current.size&&!memcmp(eq->bands,s->current.bands,sizeof eq->bands)&&eq->preamp==s->current.preamp;
 if(eq&&!same&&s->customMix==0){
  s->current=*eq;memset(s->custom,0,sizeof s->custom);same=1;
 }
 s->customMix=approach3(s->customMix,same?1:0,s->started?.23:1);
 if(s->customMix<.001&&!same)s->customMix=0;
 if(s->customMix>0){
  for(int j=0;j<s->current.size;j++){
   Band b=s->current.bands[j];double db=fmin(9,fmax(-12,b.db*strength));
   if(b.type==PEAKING)bell(s->custom+j,b.hz,b.q,db);else shelf3(s->custom+j,b,db);
  }
 }
 s->customTrim=approach3(s->customTrim,eq?pow(10,eq->preamp/20.):1,mix);
 double timbre=preset==STUDIO?0:strength;
 s->drive=approach3(s->drive,timbre*(mode==2?.32:.15),mix);
 s->feed=approach3(s->feed,mode>=3?.14*timbre:0,mix);
 s->width=approach3(s->width,width*strength,mix);
 s->started=1;
}
// Single K-weighted gain estimate before manual trim and peak protection.
static void measure3(Blood3 *s,int automatic){
 double a=s->ref.block/480,b=s->wet.block/480;
 s->ref.block=s->wet.block=0;s->samples=0;
 if(a>1e-7&&b>1e-9){
  s->quiet=0;
  double alpha=s->ref.average>0?.022:1;
  s->ref.average+=alpha*(a-s->ref.average);
  s->wet.average+=alpha*(b-s->wet.average);
  s->target=automatic?fmin(1.995262,fmax(.354813,sqrt(s->ref.average/s->wet.average))):1;
 }else if(++s->quiet>=35){
  s->target=1;s->ref.average=s->wet.average=0;
 }
}
// Retain 10 peak groups so all 144 buffered frames stay covered across wrap.
static void protect3(Blood3 *s,double *x,float *out){
 int p=s->pos;
 if(p%16==0){s->group=(s->group+1)%10;s->maxima[s->group]=0;}
 int j=s->group;
 double a=s->line[p][0],b=s->line[p][1];
 double peak=fmax(fabs(a),fabs(b));
 for(int k=0;k<10;k++)peak=fmax(peak,s->maxima[k]);
 s->maxima[j]=fmax(s->maxima[j],fmax(fabs(x[0]),fabs(x[1])));
 s->line[p][0]=x[0];s->line[p][1]=x[1];s->pos=(p+1)%B3_DELAY;
 double ceiling=.96/fmax(.001,fmax(peak,s->maxima[j]));
 double goal=fmin(1,ceiling);
 s->limit+=(goal<s->limit?.06:.00025)*(goal-s->limit);
 s->limit=fmin(s->limit,.96/fmax(.001,fmax(fabs(a),fabs(b))));
 out[0]=(float)(a*s->limit);out[1]=(float)(b*s->limit);
}
