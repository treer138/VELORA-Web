// Blood 3.0 stereo adapter. One fixed memory per processor, no frame messaging.
class VeloraEngine {
 constructor(mod,rate){
  if(rate!==48000)throw Error('48 kHz required');
  let bytes;
  const env={pow:Math.pow,sin:Math.sin,cos:Math.cos,tanh:Math.tanh,log10:Math.log10,
   fmax:Math.max,fmin:Math.min,fmaxf:Math.max,fminf:Math.min,
   round:x=>x<0?-Math.round(-x):Math.round(x),
   memcmp:(a,b,n)=>{for(let i=0;i<n;i++)if(bytes[a+i]!==bytes[b+i])return bytes[a+i]-bytes[b+i];return 0}};
  const ex=this.ex=new WebAssembly.Instance(mod,{env}).exports;
  bytes=new Uint8Array(ex.memory.buffer);
  this.data=new Float32Array(bytes.buffer,ex.buffer(),1024);
  ex.reset();
 }
 configure(o){
  const {ex}=this;
  const mode=['speaker','laptop','earbud','headphone'].indexOf(o.device)+1||1;
  ex.beginEQ(o.eq?.preamp||0);
  for(const b of o.eq?.bands||[])ex.band(...b);
  ex.config(mode,o.preset,o.strength,o.cues,o.automatic,...o.tone,o.gain,o.width);
 }
 energy(buffer){
  const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
  this.ex.clearMeter();
  let total=0;
  for(let i=0;i<l.length;i+=512){
   const n=Math.min(512,l.length-i);
   for(let j=0;j<n;j++){this.data[2*j]=l[i+j];this.data[2*j+1]=r[i+j]}
   total=this.ex.energy(n);
  }
  return total/l.length;
 }
}
globalThis.VeloraEngine=VeloraEngine;
if(typeof registerProcessor==='function'){
 class Velora3 extends AudioWorkletProcessor {
  constructor({processorOptions:o}){
   super();
   this.core=new VeloraEngine(o.mod,sampleRate);
   this.core.configure(this.options=o);
   this.port.onmessage=({data:m})=>{
    if(m.shutdown){this.stopped=true;return}
    if(typeof m.sleep==='boolean'){
     if(!m.sleep&&this.sleeping){this.core.ex.reset();this.core.configure(this.options)}
     this.sleeping=m.sleep;
    }else this.core.configure(this.options=m);
   };
   this.port.postMessage({ready:true,delay:144,rate:sampleRate});
  }
  process(inputs,outputs){
   if(this.stopped)return false;
   const dst=outputs[0];
   if(this.sleeping||!dst?.[1])return true;
   const l=inputs[0]?.[0],r=inputs[0]?.[1]||l,a=this.core.data;
   for(let off=0;off<dst[0].length;off+=512){
    const n=Math.min(512,dst[0].length-off);
    if(l)for(let j=0;j<n;j++){
     const x=l[off+j],y=r[off+j];
     a[2*j]=Number.isFinite(x)?x:0;a[2*j+1]=Number.isFinite(y)?y:0;
    }else a.fill(0,0,n*2);
    this.core.ex.render(n);
    for(let j=0;j<n;j++){dst[0][off+j]=a[2*j];dst[1][off+j]=a[2*j+1]}
   }
   return true;
  }
 }
 registerProcessor('velora-studio',Velora3);
}
