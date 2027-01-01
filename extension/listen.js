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
  const saved=Mix.clean((await chrome.storage.local.get('mix3')).mix3);
  const type=saved.device==='auto'?Velora.route(Velora.defaults(),Velora.browserName(media)).soundDevice:saved.device;
  const render=new OfflineAudioContext(2,n+delay,rate);
  const [mod]=await Promise.all([Velora.compile(),render.audioWorklet.addModule('sound-worklet.js')]);
  const source=render.createBufferSource();source.buffer=dry;
  const fx=new AudioWorkletNode(render,'velora-studio',{outputChannelCount:[2],processorOptions:{...Mix.defaults,device:type,mod}});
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
  state.textContent=(n/rate).toFixed(1)+'초 반복 · '+({speaker:'스피커',laptop:'내장 스피커',headphone:'헤드폰',earbud:'이어폰'})[type]+' · Balanced';
  shuffle();$('test').hidden=false;
 }catch(err){
  state.textContent=err.message.match(/[가-힣]/)?err.message:'파일을 처리하지 못했습니다. 다른 음원으로 시도해 주세요.';
 }finally{e.target.disabled=false;e.target.value=''}
};
window.addEventListener('pagehide',pause);
