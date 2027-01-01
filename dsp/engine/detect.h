#ifndef VE_DETECT
#define VE_DETECT
enum { SPEAKER=1, LAPTOP, EARBUD, HEADPHONE };
static const char *const typeText[]={"","스피커","내장 스피커","이어폰","헤드폰"};
static int recognize(const char *label,int hint){
 char text[2048];size_t n=0;
 for(;*label&&n+1<sizeof text;label++){
  unsigned char c=(unsigned char)*label;
  if(c>=128||isalnum(c))text[n++]=(char)tolower(c);
 }
 text[n]=0;
 #define HAS(x) (strstr(text,x)!=NULL)
 if(HAS("내장스피커")||HAS("builtinspeaker")||(HAS("macbook")&&
    (HAS("speaker")||HAS("스피커"))))return LAPTOP;
 if(HAS("airpodsmax")||HAS("헤드셋")||HAS("headset")||HAS("gamingdongle"))return HEADPHONE;
 if(HAS("이어폰")||HAS("airpods")||HAS("earbud")||HAS("earphone")||HAS("inear"))return EARBUD;
 if(HAS("헤드폰")||HAS("headphone"))return HEADPHONE;
 if(HAS("스피커")||HAS("speaker"))return SPEAKER;
 #undef HAS
 return hint>=SPEAKER&&hint<=HEADPHONE?hint:SPEAKER;
}
#endif
