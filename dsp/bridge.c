// VELORA Web adapter for the unmodified Apache-2.0 VELORA public DSP.
#include "engine/engine.h"
static Engine e;
static Ear ear;
static float audio[1024];
static UserEQ eq;
#ifdef __wasm__
#define API(f) __attribute__((export_name(#f)))
#else
#define API(f)
#endif
API(reset) void reset(void){init(&e);}
API(buffer) float *buffer(void){return audio;}
API(beginEQ) void beginEQ(double preamp){memset(&eq,0,sizeof eq);eq.preamp=preamp;}
API(band) void band(int type,double hz,double db,double q){
 if(eq.size<12) eq.bands[eq.size++]=(Band){type,hz,db,q};
}
API(config) void config(int mode,int preset,int strength,int flags,int automatic,int low,int mid,int high,int gain,int width){
 e.mode=mode;e.preset=preset;e.strength=strength;e.cues=flags;e.automatic=automatic;
 e.knob[0]=low;e.knob[1]=mid;e.knob[2]=high;e.knob[3]=gain;e.knob[4]=width;
 if(preset==CUSTOM) publishEQ(&e,eq);
}
API(render) int render(unsigned frames){
 if(frames>512)return -1;
 process(&e,audio,frames);
 return e.peak;
}
API(match) int match(void){return e.matchTenths;}
API(clearMeter) void clearMeter(void){earReset(&ear);}
API(energy) double energy(unsigned n){
 if(n>512)return 0;
 for(unsigned i=0;i<n;i++)listenFrame(&ear,audio[2*i],audio[2*i+1]);
 return ear.block;
}
