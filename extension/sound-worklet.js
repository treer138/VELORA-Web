// Blood 4.0 public preview, 48 kHz stereo.
class VeloraEngine {
  constructor(mod,rate) {
    if(rate!==48000)throw Error('48 kHz required');
    const e=this.e=new WebAssembly.Instance(mod).exports;
    e.__wasm_call_ctors?.();
    this.ptr=e.blood_alloc(4096,16);
    this.state=e.blood_alloc(1472*8,16);
    if(!this.ptr||!this.state)throw Error('Allocation failed');
    this.a=new Float32Array(e.memory.buffer,this.ptr,1024);
    this.s=new Float64Array(e.memory.buffer,this.state,1472);
    this.s.fill(0);
  }
  configure(o) {
    this.device=typeof o.device==='number'?o.device:Math.max(1,['','speaker','laptop','earbud','headphone'].indexOf(o.device));
    this.preset=o.preset??0;
    const eq=this.preset===6?o.eq:null;
    this.s.fill(0,1408,1466);
    this.s.set([o.strength??100,o.cues??15,o.automatic??1,...(o.tone??[0,0,0]),o.gain??0,o.width??0,eq?.preamp??0,eq?.bands.length??0],1408);
    if(eq)for(let i=0;i<Math.min(12,eq.bands.length);i++)this.s.set(eq.bands[i],1418+4*i);
    this.s[1466]=1;
  }
  render(n) {
    return this.e.v4_process(this.ptr,n*2,this.state,1472,this.device,this.preset)===1;
  }
  energy(buffer) {
    this.s.fill(0);
    const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
    let total=0;
    for(let i=0;i<l.length;i+=512){
      const n=Math.min(512,l.length-i);
      for(let j=0;j<n;j++){this.a[2*j]=l[i+j];this.a[2*j+1]=r[i+j]}
      total+=this.e.v4_energy(this.ptr,2*n,this.state,1472);
    }
    return total/l.length;
  }
}
globalThis.VeloraEngine=VeloraEngine;
if(typeof registerProcessor==='function'){
 class Blood4 extends AudioWorkletProcessor {
  constructor({processorOptions:o}) {
    super();
    this.fx=new VeloraEngine(o.mod,sampleRate);
    this.fx.configure(o);
    if(!this.fx.render(0))throw Error('Invalid settings');
    this.port.onmessage=({data:m})=>{
      if(m.shutdown)this.stopped=true;
      else if(typeof m.sleep==='boolean'){
        if(!m.sleep&&this.sleeping){this.fx.s.fill(0,0,1408);this.fx.s.fill(0,1467)}
        this.sleeping=m.sleep;
      }else this.fx.configure(m);
    };
    this.port.postMessage({ready:true,delay:144,rate:sampleRate});
  }
  process(inputs,outputs) {
    if(this.stopped)return false;
    if(this.sleeping)return true;
    const left=outputs[0][0],right=outputs[0][1],l=inputs[0]?.[0],r=inputs[0]?.[1]||l,a=this.fx.a;
    if(!left||!right)return false;
    for(let offset=0;offset<left.length;offset+=512){
      const n=Math.min(512,left.length-offset);
      for(let i=0;i<n;i++){a[2*i]=l?.[offset+i]??0;a[2*i+1]=r?.[offset+i]??0}
      if(!this.fx.render(n))throw Error('DSP fault');
      for(let i=0;i<n;i++){left[offset+i]=a[2*i];right[offset+i]=a[2*i+1]}
    }
    return true;
  }
 }
 registerProcessor('velora-studio',Blood4);
}
