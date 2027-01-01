#include "bridge.c"
int main(void){
 FILE *out=fopen("native.f32","wb"); if(!out)return 1;
 unsigned seed=1;
 for(int mode=1;mode<=4;mode++)for(int p=0;p<=6;p++){
  reset();beginEQ(-3);band(0,440,2,.71);band(1,96,-2,1);band(2,7000,2,1);
  config(mode,p,p==5?85:100,15,1,1,0,-1,-2,15);
  for(int b=0;b<180;b++){
   for(int j=0;j<256;j++){seed=1664525*seed+1013904223;audio[j]=((int)(seed>>16)-32768)/131072.f;}
   render(128);fwrite(audio,sizeof(float),256,out);
  }
 }
 return fclose(out);
}
