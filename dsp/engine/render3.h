static void process(Engine *e,float *out,unsigned n){
 Blood3 *s=&e->v3;
 int mode=e->mode,preset=e->preset;
 if(mode<SPEAKER||mode>HEADPHONE)mode=SPEAKER;
 if(preset<0||preset>=PRESET_COUNT)preset=BALANCED;
 if(atomic_load(&e->mailbox)&4)e->reader=atomic_exchange(&e->mailbox,e->reader)&3;
 const UserEQ *eq=preset==CUSTOM?&e->slots[e->reader]:NULL;
 int v[]={e->knob[0],e->knob[1],e->knob[2]};
 double strength=fmin(2,fmax(0,e->strength*.01)),width=e->knob[4]*.01;
 double gain=pow(10,e->knob[3]/20.),peak=0;
 int cues=preset==STUDIO?0:e->cues;
 int automatic=e->automatic,dry=e->compareDry||strength==0;
 if(!automatic||!strength)s->target=1;
 if(!s->started){start3(s,gain);s->blend=dry;}
 for(unsigned i=0;i<n;i++){
  if(!s->clock)tune3(s,mode,preset,v,strength,width,eq);
  s->clock=(s->clock+1)%32;
  float *in=out+2*i;
  double x[2]={in[0],in[1]};
  listenFrame(&s->ref,x[0],x[1]);
  for(int k=0;k<B3_BANDS;k++)for(int c=0;c<2;c++)x[c]=filter(s->bank+k,c,x[c]);
  if(s->customMix>0)for(int c=0;c<2;c++){
   double y=x[c];
   for(int j=0;j<s->current.size;j++)y=filter(s->custom+j,c,y);
   x[c]+=s->customMix*(y-x[c]);
  }
  // Linked bass envelope reduces harmonic drive on loud passages.
  for(int c=0;c<2;c++)s->low[c]+=.018*(x[c]-s->low[c]);
  double bass=fmax(fabs(s->low[0]),fabs(s->low[1]));
  s->env+=(bass>s->env?.01:.0003)*(bass-s->env);
  double drive=s->drive/(1+6*s->env);
  for(int c=0;c<2;c++){
   double z=s->low[c];
   x[c]+=drive*(tanh(4*z)*.25-z);
  }
  double side=.5*(x[0]-x[1]);
  s->cross+=.085*(side-s->cross);
  double change=(side-s->feed*s->cross)*(1+s->width)-side;
  x[0]+=change;x[1]-=change;
  applyCues3(&s->cues,x,cues,strength);
  listenFrame(&s->wet,x[0],x[1]);
  if(++s->samples==480)measure3(s,automatic&&strength>0);
  s->match+=(s->target<s->match?.00026:.000069)*(s->target-s->match);
  s->trim+=.002*(gain-s->trim);
  s->blend=fmin(1,fmax(0,s->blend+(dry?1:-1)/960.));
  for(int c=0;c<2;c++)x[c]=s->trim*((1-s->blend)*s->match*s->customTrim*x[c]+s->blend*in[c]);
  protect3(s,x,in);
  peak=fmax(peak,fmax(fabs(in[0]),fabs(in[1])));
 }
 e->peak=(int)(peak*1000);
 e->matchTenths=(int)round(200*log10(1+(s->match-1)*(1-s->blend)));
}
