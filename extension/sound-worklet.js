// Transport only. sample rate, device, filters, tone and the KEMAR impulse
// are copied into a fixed, private buffer for each Blood instance.
class VeloraEngine {
 constructor(mod,rate){
  const env={vm_cos:Math.cos,vm_sin:Math.sin,vm_tan:Math.tan,vm_exp:Math.exp,
   vm_pow:Math.pow,vm_log10:Math.log10,vm_log1p:Math.log1p};
  const ex=new WebAssembly.Instance(mod,{env}).exports;
  ex.__wasm_call_ctors?.();
  const len=38000,ptr=ex.blood_alloc(len*8,16);
  if(!ptr)throw Error('DSP allocation');
  const a=this.state=new Float64Array(ex.memory.buffer,ptr,len);
  a.fill(0);a[0]=rate;
  const impulse=[-0.00259425, -0.00277022, -0.00342302, -0.00394772, -0.00241788, 0.00147182, 0.00855001, 0.02134551, 0.03988703, 0.0606854, 0.08122622, 0.09492899, 0.09576018, 0.08701228, 0.07356296, 0.05797675, 0.04221958, 0.02953181, 0.02102974, 0.0153536, 0.01166626, 0.00922144, 0.00802233, 0.00848423, 0.00999676, 0.01183202, 0.01350756, 0.01459002, 0.01512145, 0.01494799, 0.01417109, 0.01277792, 0.01084782, 0.0091106, 0.00847206, 0.00922371, 0.01094167, 0.01301827, 0.0149976, 0.01656589, 0.01736588, 0.01702543, 0.01529059, 0.01246851, 0.00928243, 0.00632356, 0.00364781, 0.00106313, -0.00138161, -0.00328322, -0.00432169, -0.00472138, -0.00503799, -0.00559166, -0.00617541, -0.00633549, -0.00587521, -0.00501521, -0.00405746, -0.00311436, -0.00207189, -0.00086541, 0.00032435, 0.00121225, 0.00175326, 0.00215513, 0.00257244, 0.00289774, 0.00290477, 0.00254171, 0.00198907, 0.00146729, 0.0010575, 0.00072525, 0.00044692, 0.00024243, 0.00011971, 5.207e-05, 1.326e-05, 0.0];
  a[7]=impulse.length;a.set(impulse,256);
  this.run=(n,op)=>{if(ex.render(ptr,len,n,op)!==1)throw Error('DSP block')};
  this.inputs=[a.subarray(512,640),a.subarray(1024,1152)];
 }
 configure(m){
  const a=this.state;
  if(m.tone)for(let i=0;i<3;i++)a[4+i]=Number.isFinite(m.tone[i])?Math.max(-3,Math.min(3,m.tone[i])):0;
  if(!m.device&&this.key)return;
  const key=JSON.stringify([m.device,m.model,m.filters]);
  if(this.key===key)return;
  a[1]=['speaker','laptop','earbud','headphone'].indexOf(m.device);
  a[2]=m.model?1:0;
  a[3]=Math.min(12,m.filters?.length||0);
  for(let i=0;i<a[3];i++)for(let j=0;j<3;j++)a[128+i*3+j]=m.filters[i][j];
  this.run(0,this.key?2:1);
  this.key=key;
 }
 energy(buffer){
  this.run(0,3);
  const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
  for(let i=0;i<l.length;i+=512){
   this.state.set(l.subarray(i,i+512),512);
   this.state.set(r.subarray(i,i+512),1024);
   this.run(Math.min(512,l.length-i),4);
  }
  return this.state[18]/l.length;
 }
}
// The browser only transfers audio and control messages. The complete
// processing path runs in the packaged Blood module, one call per quantum.
class Velora21 extends AudioWorkletProcessor {
 constructor({processorOptions:m}){
  super();
  this.core=new VeloraEngine(m.mod,sampleRate);
  this.elapsed=0;this.stopped=false;
  this.apply(m);
  this.port.onmessage=e=>this.apply(e.data);
  this.port.postMessage({ready:true,rate:sampleRate,delay:this.core.state[8]});
 }
 apply(m){
  if(m.shutdown){this.stopped=true;return}
  if(typeof m.sleep==='boolean'){
   if(!m.sleep&&this.sleeping){
    // Flush old delay samples. Keep the current device, EQ targets and impulse.
    this.core.state.fill(0,8,128);
    this.core.state.fill(0,512);
    this.core.run(0,1);this.elapsed=0;
   }
   this.sleeping=m.sleep;
   return;
  }
  if(m.device||!this.device)this.device=m.device||'speaker';
  this.core.configure(m);
 }
 process(inputs,outputs){
  if(this.stopped)return false;
  if(this.sleeping)return true;
  const dst=outputs[0],src=inputs[0];
  if(!dst?.[1])return true;
  const n=dst[0].length,a=this.core.state;
  const l=src?.[0],r=src?.[1]||l;
  if(l){a.set(l,512);a.set(r,1024)}
  else{a.fill(0,512,512+n);a.fill(0,1024,1024+n)}
  this.core.run(n,0);
  if(n===128){
   dst[0].set(this.core.inputs[0]);dst[1].set(this.core.inputs[1]);
  }else for(let i=0;i<n;i++){dst[0][i]=a[512+i];dst[1][i]=a[1024+i]}
  this.elapsed+=n;
  if(this.elapsed>=sampleRate*.5){
   this.port.postMessage({engine:2.1,rate:sampleRate,delay:a[8],device:this.device,
    input:a[9],output:a[10],level:a[11],peakEstimate:a[12],limiter:a[13],
    mask:a[14],resonance:a[15],spatial:a[16],match:a[17]});
   this.elapsed=a[9]=a[10]=a[12]=0;
  }
  return true;
 }
}
registerProcessor('velora-studio',Velora21);
