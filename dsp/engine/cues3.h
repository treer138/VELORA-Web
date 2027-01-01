// Stereo cues for Blood 3.0. Four independent wet gains. No delay or allocation.
typedef struct {
 Filter presence,detail,bass;
 double amount[4],sideLow,midEnergy,sideEnergy;
 double fast[2],slow[2],bassFast,bassSlow;
} Cues3;

static Filter band3(double hz,double q){
 double w=6.283185307179586*hz/RATE,a=sin(w)/(2*q),k=1/(1+a);
 return (Filter){.a=a*k,.c=-a*k,.d=-2*cos(w)*k,.e=(1-a)*k};
}
static void setupCues3(Cues3 *s){
 s->presence=band3(1650,.84);
 s->detail=band3(3250,.66);
 s->bass=band3(88,.74);
}
// Ratio of short and long envelopes: suppress the sustained part of each note.
static inline double onset3(double a,double *fast,double *slow){
 *fast+=.006*(fabs(a)-*fast);
 *slow+=.00038*(fabs(a)-*slow);
 return fmax(0,(*fast-1.25*(*slow))/(.002+*fast));
}
static void applyCues3(Cues3 *s,double x[2],int mask,double strength){
 int live=0;
 for(int i=0;i<4;i++){
  double target=(mask&(1<<i))?strength:0;
  double delta=target-s->amount[i];
  s->amount[i]+=fmax(-1./1440,fmin(1./1440,delta));
  live|=s->amount[i]>0;
 }
 double m=.5*(x[0]+x[1]),d=.5*(x[0]-x[1]);
 // Expand existing stereo information above ~300 Hz. Leave the sum intact.
 s->sideLow+=.0385*(d-s->sideLow);
 double space=.23*(d-s->sideLow);
 // Independent attack detection in mid and side avoids shifting a centered hit.
 double transient[2];
 for(int i=0;i<2;i++){
  double t=filter(&s->detail,i,i?d:m);
  transient[i]=t*onset3(t,&s->fast[i],&s->slow[i])*(i?.42:.24);
 }
 // Isolate the low mid-channel fundamental. Shape its attack and generate
 // a small odd-harmonic residual, bounded independently of the input level.
 double b=filter(&s->bass,0,m);
 double attack=onset3(b,&s->bassFast,&s->bassSlow);
 double u=b/(.018+s->bassSlow*2.4);
 double texture=b*(.26*attack+.16*u*u/(1+u*u));
 // Presence follows center dominance rather than assuming stems are available.
 double p=filter(&s->presence,0,m),q=filter(&s->presence,1,d);
 s->midEnergy+=.001*(p*p-s->midEnergy);
 s->sideEnergy+=.001*(q*q-s->sideEnergy);
 double focus=s->midEnergy/(1e-7+s->midEnergy+3*s->sideEnergy);
 if(!live)return;
 double center=s->amount[1]*transient[0]+s->amount[2]*texture+s->amount[3]*.20*focus*p;
 double side=s->amount[0]*space+s->amount[1]*transient[1];
 x[0]+=center+side;x[1]+=center-side;
}
