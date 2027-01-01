// VELORA Audio. Operate only on a supported, already-playing element in this tab.
(()=>{
 'use strict';
 const pattern=VeloraSites.pattern(location.href);
 if(!pattern||window!==top||globalThis.veloraSession)return;
 globalThis.veloraSession=true;
 const autoKey=VeloraSites.key(pattern);
 const defaults={mix3:null,tone:[0,0,0],[autoKey]:false},sources=new WeakMap(),failed=new WeakMap();
 let prefs={...defaults},loaded=false,choice=null,current,ctx,module,busy=false,stamp=0,label='',via='browser',note='',lastScan=0;
 let hiddenPage=false;
 // Keep only the current page's media identity in memory. Seeking, opening
 // comments or replacing a live stream's blob URL must not end an A/B choice.
 function mediaKey(){
  const url=new URL(location.href);
  return JSON.stringify([url.pathname,...['v','id','videoId','channelId'].map(k=>url.searchParams.get(k))]);
 }
 let selectedAt='';
 function followNavigation(){
  if(choice!=='original'||!prefs[autoKey]||selectedAt===mediaKey())return;
  choice=null;fade();
 }
 const eligible=()=>!hiddenPage&&loaded&&(prefs[autoKey]||choice!==null);
 const studio=()=>choice!=='original';
 const device=()=>{const d=Mix.clean(prefs.mix3).device;return d==='auto'?Velora.route(Velora.defaults(),label):{soundDevice:d,resolution:'manual'}};
 const options=()=>({...Mix.clean(prefs.mix3,prefs.tone),device:device().soundDevice});
 const detector=Velora.detector((name,source)=>{label=name;via=source;current?.fx.port.postMessage(options())});
 function player(){
  // Prefer an audible player, then keep the current one when sizes are equal.
  return [...document.querySelectorAll('audio,video')].filter(v=>v.isConnected&&!v.ended&&!v.paused&&v.readyState>=2)
   .sort((a,b)=>Number(a.muted||!a.volume)-Number(b.muted||!b.volume)||
     b.clientWidth-a.clientWidth||Number(b===current?.v)-Number(a===current?.v))[0];
 }
 function retry(v,conflict=false){
  const count=Math.min(5,(failed.get(v)?.count||0)+1);
  failed.set(v,{count,conflict,source:v.currentSrc,
    after:performance.now()+[0,800,2000,5000,15000,30000][count]});
 }
 function unsupported(v){
  if(v.mediaKeys||v.srcObject||!v.currentSrc)return '이 재생 방식은 원음을 유지합니다.';
  if(v.sinkId&&v.sinkId!=='default')return '플레이어 전용 출력 사용 중 · 원음 유지';
  try{
   const u=new URL(v.currentSrc);
   if((u.protocol==='blob:'&&u.origin===location.origin)||
      (u.protocol==='https:'&&(u.origin===location.origin||v.crossOrigin==='anonymous'||v.crossOrigin==='use-credentials'))){
     const error=failed.get(v);
     if(error?.conflict)return '이미 사용 중인 플레이어입니다. 다른 음향 보정을 끄고 새로고침하세요.';
     if(error?.source!==v.currentSrc)failed.delete(v);
     else if(performance.now()<error.after)return '원음 재생 중 · 자동으로 다시 연결합니다.';
     return '';
   }
  }catch{}
  return '지원하지 않는 소스 · 원음 유지';
 }
 function dispose(fx){
  fx.onprocessorerror=null;fx.port.onmessage=null;fx.port.postMessage({shutdown:true});fx.port.close();fx.disconnect();
 }
 function detach(){
  if(!current)return;
  clearTimeout(current.idle);
  const {src,delay,dry,wet,fx}=current;current=null;
  src.disconnect();src.connect(ctx.destination);
  for(const n of [delay,dry,wet])n.disconnect();dispose(fx);
 }
 function fade(){
  if(!current)return;
  const record=current;
  clearTimeout(record.idle);
  const wake=studio()&&record.sleeping;
  if(wake){
   record.sleeping=false;
   record.fx.port.postMessage({sleep:false});
  }
  // Leave the worklet warm during quick comparisons. Keep the delayed dry
  // path connected during longer bypass periods so playback never seeks.
  if(!studio())record.idle=setTimeout(()=>{
   if(current!==record||studio())return;
   record.sleeping=true;
   record.fx.port.postMessage({sleep:true});
  },3000);
  const time=ctx.currentTime+(wake?.025:0);
  for(const [g,t] of [[current.dry.gain,studio()?0:1],[current.wet.gain,studio()?1:0]]){
   g.cancelAndHoldAtTime(time);g.linearRampToValueAtTime(t,time+.02);
  }
 }
 async function load(){
  const path=chrome.runtime.getURL('sound-worklet.js');
  try{await ctx.audioWorklet.addModule(path)}
  catch{
   const r=await fetch(path);if(!r.ok)throw Error('module');
   const u=URL.createObjectURL(new Blob([await r.text()],{type:'text/javascript'}));
   try{await ctx.audioWorklet.addModule(u)}finally{URL.revokeObjectURL(u)}
  }
 }
 function ready(fx){
  return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('timeout')),2500);
   fx.onprocessorerror=()=>{clearTimeout(timeout);reject(Error('processor'))};
   fx.port.onmessage=e=>{if(e.data.ready){clearTimeout(timeout);resolve(e.data.delay)}};
  });
 }
 async function attach(v){
  const token=++stamp;let fx;
  busy=true;note='오디오 준비 중';
  const valid=()=>token===stamp&&eligible()&&studio()&&v===player()&&!unsupported(v);
  try{
   if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive',sampleRate:48000});
    ctx.addEventListener('statechange',sync);
   }
   if(ctx.state!=='running'){resume();return}
   module??=Promise.all([Velora.compile(),load()]).catch(e=>{module=null;throw e});
   const [mod]=await module;
   if(!valid())return;
   fx=new AudioWorkletNode(ctx,'velora-studio',{outputChannelCount:[2],processorOptions:{...options(),mod}});
   const delaySamples=await ready(fx);
   if(!valid()||ctx.state!=='running')return;
   const dry=ctx.createGain(),wet=ctx.createGain(),delay=ctx.createDelay(.1);
   delay.delayTime.value=delaySamples/ctx.sampleRate;
   dry.gain.value=1;wet.gain.value=0;
   let src=sources.get(v);
   if(!src){
    try{src=ctx.createMediaElementSource(v);sources.set(v,src)}
    catch(e){if(e.name==='InvalidStateError')retry(v,true);throw e}
   }
   current={v,src,fx,delay,dry,wet};
   const record=current;fx=null;
   record.fx.onprocessorerror=()=>{if(current===record){retry(v);detach();sync()}};
   record.fx.port.onmessage=null;failed.delete(v);
   record.fx.port.postMessage(options());
   src.disconnect();src.connect(delay).connect(dry).connect(ctx.destination);
   src.connect(record.fx).connect(wet).connect(ctx.destination);
   note='';fade();
  }catch(e){
   if(token===stamp&&studio()){
    if(!failed.get(v)?.conflict)retry(v);
    note=unsupported(v);detach();
   }
  }finally{
   if(fx)dispose(fx);busy=false;
   if(eligible()&&studio()&&(token!==stamp||v!==player()))queueMicrotask(sync);
  }
 }
 let resuming=false;
 function resume(){
  note='재생 화면을 클릭해 주세요.';
  if(resuming)return;
  resuming=true;
  ctx.resume().catch(()=>{}).finally(()=>{resuming=false;if(ctx.state==='running')sync()});
 }
 function sync(event){
  if(hiddenPage)return;
  if(!chrome.runtime?.id){hiddenPage=true;detach();detector.stop();clearInterval(timer);return}
  followNavigation();
  const active=eligible(),v=active?player():null;
  if(current&&(!active||!current.v.isConnected||v&&current.v!==v||unsupported(current.v)))detach();
  detector.update(!!v,false);
  if(!v){if(busy)stamp++;note=active?'재생을 기다리고 있어요.':'';return}
  if(ctx&&ctx.state!=='running'){
   if(event?.isTrusted&&(event.type==='pointerdown'||event.type==='keydown'))resuming=false;
   resume();return;
  }
  if(performance.now()-lastScan>6000){detector.refresh();lastScan=performance.now()}
  if(busy)return;
  note=unsupported(v);
  if(note)return;
  if(!current){if(studio())attach(v);return}
 }
 function status(){
  if(choice==='original'&&prefs[autoKey]&&selectedAt!==mediaKey())sync();
  const s=device();
  const mode=!eligible()?'idle':!studio()?'original':
   !current||ctx?.state!=='running'?'waiting':'studio';
  return {mode,note,label,via,device:s.soundDevice,resolution:s.resolution,
   rate:ctx?.sampleRate||0};
 }
 function choose(next){
  if(!['original','studio'].includes(next))return;
  choice=next;selectedAt=mediaKey();
  if(next==='studio'){
   const v=player();if(v&&!failed.get(v)?.conflict)failed.delete(v);
  }
  fade();sync();
 }
 chrome.runtime.onMessage.addListener((m,_,reply)=>{
  if(m?.pattern&&m.pattern!==pattern)return;
  if(m?.type==='resync'){sync();reply({alive:true});return}
  if(m?.type==='choose')choose(m.mode);
  if(m?.type==='status'||m?.type==='choose')reply(status());
 });
 chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return;
  if(!changes.mix3&&!changes.tone&&!changes[autoKey])return;
  for(const k in defaults)if(changes[k])prefs[k]=changes[k].newValue??defaults[k];
  if(changes[autoKey]){choice=null;fade()}
  current?.fx.port.postMessage(options());sync();
 });
 window.addEventListener('keydown',e=>{
  if(!eligible()||!e.isTrusted||!e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing)return;
  if(e.code!=='KeyA'&&e.code!=='KeyB')return;
  const el=e.composedPath()[0];if(el?.isContentEditable||el?.matches?.('input,textarea,select,[role=textbox]'))return;
  e.preventDefault();e.stopImmediatePropagation();choose(e.code==='KeyA'?'original':'studio');
 },true);
 for(const event of ['playing','loadeddata','emptied','ended','volumechange','canplay','pointerdown','keydown','visibilitychange'])
  document.addEventListener(event,sync,true);
 window.addEventListener('focus',sync);
 window.addEventListener('online',sync);
 window.addEventListener('popstate',sync);
 window.navigation?.addEventListener('currententrychange',sync);
 let timer=setInterval(sync,900);
 window.addEventListener('pagehide',()=>{hiddenPage=true;stamp++;clearInterval(timer);detach();detector.stop()});
 window.addEventListener('pageshow',e=>{if(e.persisted){hiddenPage=false;timer=setInterval(sync,900);sync()}});
 chrome.storage.local.get(defaults).then(s=>{prefs=s;loaded=true;sync()}).catch(()=>{note='설정을 읽을 수 없습니다.'});
})();
