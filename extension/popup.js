(()=>{
 'use strict';
 const $=id=>document.getElementById(id),S=VeloraSites;
 const bars=['low','mid','high'].map($),outputs=document.querySelectorAll('.velora output');
 let mix=Mix.clean(),tab,pattern='',info,connecting=false,pending=0,checking=true,repairAfter=0;
 const err=msg=>$('error').textContent=msg;
 function screen(){
  const mode=info?.mode||'idle',restoring=mode==='idle'&&$('siteAuto').checked;
  const active=mode==='studio'||mode==='waiting'||restoring;
  $('site').textContent=pattern?new URL(pattern).hostname:'현재 탭';
  $('a').disabled=connecting||!pattern||mode==='idle';
  $('b').disabled=connecting||!pattern;
  $('a').setAttribute('aria-pressed',String(!checking&&!active));
  $('b').setAttribute('aria-pressed',String(active));
  $('status').textContent=!pattern?'HTTPS 재생 탭에서 열어 주세요.':connecting?'연결 중…':
   checking?'재생 상태 확인 중':restoring?'자동 보정 연결을 확인하고 있어요.':
   mode==='original'?($('siteAuto').checked?'이 영상만 원음 · 다음 영상은 자동 보정':'원음으로 듣고 있어요.'):mode==='idle'?'자동 보정을 누르면 이 탭에서 시작합니다.':
   info.note||(mode==='studio'?'자동 보정 중':'재생을 기다리고 있어요.');
  const names={laptop:'내장 스피커',speaker:'스피커',headphone:'헤드폰',earbud:'이어폰'};
  $('profile').textContent=active?(info.model||(['type','manual'].includes(info.resolution)?names[info.device] : '기본 기기 설정'))+' · '+Mix.names[mix.preset]+' '+mix.strength+'%':'';
 }
 async function query(mode){
  if(!pattern||connecting)return;
  const id=++pending;
  if(mode){connecting=true;err('');screen()}
  const send=()=>chrome.tabs.sendMessage(tab.id,mode?{type:'choose',mode,pattern}:{type:'status',pattern},{frameId:0});
  let result;
  try{
   result=await send().catch(()=>null);
   if(!result&&(mode==='studio'||(!mode&&$('siteAuto').checked&&Date.now()>=repairAfter))){
    repairAfter=Date.now()+10000;
    if(!mode){
     await readSite();
     if(!$('siteAuto').checked)return;
    }
    if(S.pattern((await chrome.tabs.get(tab.id)).url)!==pattern)throw Error('Tab changed');
    await chrome.scripting.executeScript({target:{tabId:tab.id},files:S.files});
    result=await send();
    if(!result)throw Error('No response');
   }
  }catch{
   if(mode)err('이 탭에 연결할 수 없습니다. 일반 웹페이지에서 재생한 뒤 다시 시도하세요.');
  }finally{
   if(mode)connecting=false;
   if(id===pending){info=result;checking=false;screen()}
  }
 }
 async function readSite(){
  const box=$('siteAuto');
  if(!pattern){box.disabled=true;$('siteHint').textContent='HTTPS 사이트에서 설정할 수 있습니다.';return}
  const key=S.key(pattern);
  const on=!!(await chrome.storage.local.get(key))[key]&&await chrome.permissions.contains({origins:[pattern]});
  box.checked=on;box.disabled=false;
  $('siteHint').textContent=on?'다음에 방문해도 보정을 시작합니다. 스위치를 끄면 자동 시작을 멈춥니다.':'켜면 위 주소에서만 자동으로 시작하도록 권한을 요청합니다.';
 }
 async function changeSite(){
  const box=$('siteAuto'),on=box.checked;
  box.disabled=true;err('');
  try{
   if(on&&!await chrome.permissions.request({origins:[pattern]})){
    err('자동 시작을 허용하지 않았습니다. 자동 보정을 눌러 직접 시작할 수 있습니다.');return;
   }
   const reply=await chrome.runtime.sendMessage({type:'autoSite',pattern,on});
   if(!reply?.ok)throw Error('Site change failed');
   await query(on?'studio':undefined);
  }catch{
   err('사이트 설정을 변경하지 못했습니다. 확장의 사이트 접근 권한을 확인하세요.');
  }finally{await readSite()}
 }

 function paint(){
  bars.forEach((b,i)=>{
   const n=b.valueAsNumber;
   outputs[i].textContent=(n>0?'+':'')+n+' dB';
   b.setAttribute('aria-valuetext',outputs[i].textContent);
  });
 }
 function update(){
  paint();
  mix.tone=bars.map(b=>b.valueAsNumber);
  chrome.storage.local.set({tone:mix.tone,mix3:mix}).catch(()=>err('EQ를 저장하지 못했습니다.'));
 }
 async function init(){
  [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  pattern=S.pattern(tab?.url);
  const old=await chrome.storage.local.get(['mix3','tone']);mix=Mix.clean(old.mix3,old.tone);const tone=mix.tone;
  bars.forEach((b,i)=>{b.value=Number.isFinite(tone?.[i])?tone[i]:0;b.disabled=false;b.oninput=update});
  paint();$('reset').disabled=false;
  $('reset').onclick=()=>{for(const b of bars)b.value=0;update()};
  $('siteAuto').onchange=changeSite;
  $('a').onclick=()=>query('original');$('b').onclick=()=>query('studio');
  screen();await readSite();await query();setInterval(()=>query(),1000);
 }
 init().catch(()=>err('설정을 열지 못했습니다. 확장을 다시 로드하세요.'));
})();

(()=>{
 const $=id=>document.getElementById(id),box=$('notify');
 const help='켜면 하루에 한 번 벨로라 홈페이지에서 버전만 확인합니다.';
 const paint=({enabled,latest,failed})=>{
  box.checked=!!enabled;
  $('new').hidden=!latest;
  $('news').textContent=failed?'확인 실패 · 연결과 사이트 권한을 확인하세요.':
   !enabled?help:latest?latest+' 버전을 받을 수 있습니다.':'새 버전이 나오면 아이콘에 NEW가 표시됩니다.';
 };
 $('about').onclick=()=>{
  $('extras').hidden=!$('extras').hidden;
  $('about').setAttribute('aria-expanded',String(!$('extras').hidden));
 };
 box.disabled=true;
 chrome.storage.local.get({notify:false,latest:''}).then(s=>{paint({enabled:s.notify,latest:s.latest});box.disabled=false});
 box.onchange=async()=>{
   const on=box.checked;box.disabled=true;
   try{
    if(on&&!await chrome.permissions.request({origins:['https://velora-audio.afoothaven64.chatgpt.site/*']})){
      box.checked=false;$('news').textContent='권한을 허용하지 않아 알림을 꺼 두었습니다.';return;
    }
    const state=await chrome.runtime.sendMessage({type:'notify',on});
    if(!state)throw Error('worker');
    paint(state);
   }catch{box.checked=!on;$('news').textContent='설정을 변경하지 못했습니다.'}
   finally{box.disabled=false}
 };
})();
