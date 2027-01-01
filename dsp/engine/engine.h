#ifndef VE_ENGINE
#define VE_ENGINE
#include <math.h>
#include <stdint.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define CAP 16384
#define RATE 48000

#include "presets.h"
#include "detect.h"
typedef struct { double a,b,c,d,e,x[2],y[2]; } Filter;
static void bell(Filter *f,double hz,double q,double db){
 double w=6.283185307179586*hz/RATE, A=pow(10,db/40),alpha=sin(w)/(2*q),k=1/(1+alpha/A);
 f->a=(1+alpha*A)*k;f->b=f->d=-2*cos(w)*k;f->c=(1-alpha*A)*k;f->e=(1-alpha/A)*k;
}
static double filter(Filter *f,int ch,double x){
 double y=f->a*x+f->x[ch];
 f->x[ch]=f->b*x-f->d*y+f->y[ch];f->y[ch]=f->c*x-f->e*y+1e-24;return y;
}
// ITU-R BS.1770-5 Annex 1, 48 kHz K-weighting. Compare the same frames,
// never normalize the programme to a fixed loudness or follow the limiter.
typedef struct {
 Filter shelf,highpass;
 double block,average;
} Ear;
static void earReset(Ear *ear){
 *ear=(Ear){
  .shelf={1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585},
  .highpass={1,-2,1,-1.99004745483398,.99007225036621}
 };
}
static inline void listenFrame(Ear *ear,double l,double r){
 double a=filter(&ear->highpass,0,filter(&ear->shelf,0,l));
 double b=filter(&ear->highpass,1,filter(&ear->shelf,1,r));
 ear->block+=a*a+b*b;
}

#include "blood3.h"

typedef struct {
 Blood3 v3;
 _Atomic int cues,compareDry,strength,mode,preset;
 _Atomic int automatic,matchTenths,knob[5],peak,glitch;
 _Atomic unsigned wr,rd;
 float ring[CAP][2];
 int primed;
 double phase,ratio;
 // Triple buffer: the UI and render thread each own a slot. The third
 // slot transfers a complete, validated EQ without blocking the callback.
 UserEQ slots[3],lastImport;
 int reader,writer;
 _Atomic int mailbox;
} Engine;
static void publishEQ(Engine *e,UserEQ eq){
 e->lastImport=eq;
 e->slots[e->writer]=eq;
 e->writer=atomic_exchange(&e->mailbox,e->writer|4)&3;
}
static Settings snapshot(Engine *e){
 Settings s={.preset=e->preset,.strength=e->strength,.cues=e->cues,.automatic=e->automatic};
 for(int i=0;i<5;i++)s.tone[i]=e->knob[i];
 if(s.preset==CUSTOM)s.eq=e->lastImport;
 return s;
}
static void init(Engine *e){
 memset(e,0,sizeof *e);
 e->writer=1;e->mailbox=2;e->mode=SPEAKER;
 e->ratio=1;e->cues=15;e->automatic=1;e->strength=100;
}
static void flushAudio(Engine *e){
 e->v3.started=0;e->wr=e->rd=0;e->peak=e->glitch=e->matchTenths=0;
 e->phase=0;e->primed=0;e->ratio=1;
}
static void push(Engine *e,const float *in,unsigned frames){
 unsigned w=e->wr,r=e->rd;if(w-r+frames>CAP){e->glitch++;return;}
 for(unsigned j=0;j<frames;j++)for(int c=0;c<2;c++){
  float v=in?in[2*j+c]:0;e->ring[(w+j)%CAP][c]=isfinite(v)?fminf(8,fmaxf(-8,v)):0;
 }
 e->wr=w+frames;
}
#include "render3.h"
static void pull(Engine *e,float *out,unsigned n){
 unsigned r=e->rd,w=e->wr,avail=w-r;
 if(n>4096){memset(out,0,n*2*sizeof(float));e->glitch++;return;} if(avail>8192){r=w-(n+1440);avail=n+1440;e->glitch++;}
 if(avail<n+12||(!e->primed&&avail<n+960)){
  if(e->primed){e->glitch++;e->v3.started=0;e->matchTenths=0;}
  e->primed=0;e->peak=0;memset(out,0,n*2*sizeof(float));return;
 }
 e->primed=1;
 double goal=1+fmin(.002,fmax(-.002,((double)avail-n-1200)*.000002));
 e->ratio+=.015*(goal-e->ratio);
 for(unsigned i=0;i<n;i++){
  for(int c=0;c<2;c++)out[i*2+c]=(float)((1-e->phase)*e->ring[r%CAP][c]+e->phase*e->ring[(r+1)%CAP][c]);
  e->phase+=e->ratio;unsigned skip=(unsigned)e->phase;r+=skip;e->phase-=skip;
 }
 e->rd=r;process(e,out,n);
}
#endif
