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
// Offline, randomized paired preference test. The reference and processed
// excerpts share the same source clock. Do not upload audio or retain votes.
const $=id=>document.getElementById(id),rate=48000;
let ctx,buffers=[],nodes=[],gains=[],position=0,start=0,order=0,pick=0,frame;
const votes=[0,0,0];
function pause(){
 if(!nodes.length)return;
 const t=ctx.currentTime;
 position=(t-start)%buffers[0].duration;
 for(let i=0;i<2;i++){
  gains[i].gain.cancelAndHoldAtTime(t);gains[i].gain.linearRampToValueAtTime(0,t+.015);
  nodes[i].stop(t+.016);
 }
 nodes=[];gains=[];cancelAnimationFrame(frame);$('play').textContent='재생';
}
function select(index){
 pick=index;
 ['a','b'].forEach((id,i)=>$(id).setAttribute('aria-pressed',String(i===pick)));
 for(let i=0;i<gains.length;i++){
  const t=ctx.currentTime;
  gains[i].gain.cancelAndHoldAtTime(t);
  gains[i].gain.linearRampToValueAtTime(i===(pick^order)?.48:0,t+.02);
 }
}
function shuffle(){
 pause();position=0;$('progress').value=0;
 order=crypto.getRandomValues(new Uint8Array(1))[0]&1;
 select(0);$('answer').textContent='';$('again').hidden=true;
 for(const button of $('vote').children)button.disabled=true;
}
$('again').onclick=shuffle;
$('a').onclick=()=>select(0);$('b').onclick=()=>select(1);
$('play').onclick=async()=>{
 if(nodes.length){pause();return}
 ctx??=new AudioContext({sampleRate:rate});
 await ctx.resume();
 if(nodes.length||!buffers.length)return;
 const t=ctx.currentTime+.025;start=t-position;
 for(const buffer of buffers){
  const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=0;
  s.buffer=buffer;s.loop=true;s.connect(g).connect(ctx.destination);s.start(t,position);
  nodes.push(s);gains.push(g);
 }
 select(pick);$('play').textContent='일시 정지';
 if($('again').hidden)for(const b of $('vote').children)b.disabled=false;
 const animate=()=>{
  $('progress').value=(Math.max(0,ctx.currentTime-start)/buffers[0].duration)%1;
  frame=requestAnimationFrame(animate);
 };
 animate();
};
Array.from($('vote').children).forEach((el,i)=>el.onclick=()=>{
 const winner=i===1?2:((i/2)^order);votes[winner]++;
 for(const button of $('vote').children)button.disabled=true;
 $('answer').textContent=order?'A는 자동 보정, B는 원음입니다.':'A는 원음, B는 자동 보정입니다.';
 $('score').textContent='원음 '+votes[0]+'회 · 자동 보정 '+votes[1]+'회 · 차이 없음 '+votes[2]+'회';
 $('again').hidden=false;
});
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 pause();buffers=[];e.target.disabled=true;$('test').hidden=true;
 const state=$('state');state.textContent='두 소리의 음량을 맞추고 있습니다…';
 try{
  if(file.size>80*1024*1024)throw Error('80MB 이하의 파일을 선택하세요.');
  const decoder=new OfflineAudioContext(2,1,rate);
  const input=await decoder.decodeAudioData(await file.arrayBuffer());
  const n=Math.min(input.length,rate*20),delay=Math.round(.003*rate);
  if(n<rate||input.numberOfChannels>2)throw Error('1초 이상의 모노 또는 스테레오 파일을 선택하세요.');
  const dry=decoder.createBuffer(2,n,rate);
  for(let i=0;i<2;i++)dry.copyToChannel(input.getChannelData(i%input.numberOfChannels).subarray(0,n),i);
  const media=await navigator.mediaDevices.enumerateDevices().catch(()=>[]);
  const device=Velora.route(Velora.defaults(),Velora.browserName(media));
  const render=new OfflineAudioContext(2,n+delay,rate);
  const [mod]=await Promise.all([Velora.compile(),render.audioWorklet.addModule('sound-worklet.js')]);
  const source=render.createBufferSource();source.buffer=dry;
  const fx=new AudioWorkletNode(render,'velora-studio',{outputChannelCount:[2],processorOptions:{...Velora.tuned(device,[0,0,0]),mod}});
  source.connect(fx).connect(render.destination);source.start();
  const result=await render.startRendering(),wet=decoder.createBuffer(2,n,rate);
  for(let i=0;i<2;i++)wet.copyToChannel(result.getChannelData(i).subarray(delay),i);
  const meter=new VeloraEngine(mod,rate);
  const a=meter.energy(dry),b=meter.energy(wet),min=Math.min(a,b);
  if(!(min>1e-10))throw Error('첫 구간에서 소리를 찾지 못했습니다.');
  buffers=[dry,wet];
  let peak=1;
  for(let i=0;i<2;i++)for(let c=0;c<2;c++){
    const samples=buffers[i].getChannelData(c),gain=Math.sqrt(min/(i?b:a));
    for(let j=0;j<n;j++)peak=Math.max(peak,Math.abs(samples[j]*=gain));
  }
  for(const buffer of buffers)for(let c=0;c<2;c++){
    const s=buffer.getChannelData(c);
    for(let j=0;j<n;j++)s[j]*=Math.min(1,j/480,(n-1-j)/480)/peak;
  }
  state.textContent=(n/rate).toFixed(1)+'초 반복 · '+(device.soundStudio.models[device.soundDevice]||veloraAudio.names[device.soundDevice]);
  shuffle();$('test').hidden=false;
 }catch(err){
  state.textContent=err.message.match(/[가-힣]/)?err.message:'파일을 처리하지 못했습니다. 다른 음원으로 시도해 주세요.';
 }finally{e.target.disabled=false;e.target.value=''}
};
window.addEventListener('pagehide',pause);
