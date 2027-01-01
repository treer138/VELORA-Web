importScripts('sites.js');
// Serialize changes across popups, including permission-removal events raised by a change.
let queue=Promise.resolve();
function run(job){
 const result=queue.then(job);
 queue=result.catch(()=>{});
 return result;
}
const refresh=()=>{run(VeloraSites.reconcile)};
chrome.runtime.onInstalled.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
chrome.permissions.onRemoved.addListener(refresh);
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(sender.url!==chrome.runtime.getURL('popup.html')||m?.type!=='autoSite'||typeof m.on!=='boolean')return;
 run(()=>VeloraSites.configure(m.pattern,m.on)).then(()=>reply({ok:true}),()=>reply({ok:false}));
 return true;
});

// Opt-in notification only. No downloaded code or server-provided link is executed.
const releaseHost='https://velora-audio.afoothaven64.chatgpt.site/';
const releaseOrigin=releaseHost+'*',alarm='velora-version';
const permission={origins:[releaseOrigin],permissions:['alarms']};
function newer(next,current){
 if(typeof next!=='string'||!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(next))return false;
 const a=next.split('.').map(Number),b=current.split('.').map(Number);
 for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];
 return false;
}
async function announce(version){
 const latest=newer(version,chrome.runtime.getManifest().version)?version:'';
 await chrome.storage.local.set({latest});
 await chrome.action.setBadgeText({text:latest?'NEW':''});
 return latest;
}
async function syncUpdates(force=false){
 const store=chrome.storage.local;
 const {notify=false,lastCheck=0,latest=''}=await store.get({notify:false,lastCheck:0,latest:''});
 if(!notify||!await chrome.permissions.contains(permission)){
   if(notify)await store.set({notify:false});
   if(chrome.alarms)await chrome.alarms.clear(alarm);
   await announce('');return {enabled:false};
 }
 if(!await chrome.alarms.get(alarm))await chrome.alarms.create(alarm,{periodInMinutes:1440});
 if(!force&&Date.now()-lastCheck<23*3600000)return {enabled:true,latest:await announce(latest)};
 try{
   const response=await fetch(releaseHost+'version.json',{credentials:'omit',referrerPolicy:'no-referrer',
     cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)});
   if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('metadata');
   const data=await response.json();
   if(!['VELORA Web','VELORA Audio'].includes(data.product)||typeof data.version!=='string'||!/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(data.version))throw Error('release');
   await store.set({lastCheck:Date.now()});
   return {enabled:true,latest:await announce(data.version) /* numeric build */};
 }catch{return {enabled:true,failed:true,latest:await announce(latest)}}
}
function requestCheck(force=false){
 return run(()=>syncUpdates(force));
}
if(chrome.alarms){
 chrome.alarms.onAlarm.addListener(a=>{if(a.name===alarm)requestCheck()});
 chrome.runtime.onInstalled.addListener(()=>requestCheck());
 chrome.runtime.onStartup.addListener(()=>requestCheck());
 chrome.permissions.onRemoved.addListener(p=>{if(p.origins?.includes(releaseOrigin))requestCheck()});
 chrome.runtime.onMessage.addListener((m,sender,reply)=>{
   if(sender.url!==chrome.runtime.getURL('popup.html')||m?.type!=='notify'||typeof m.on!=='boolean')return;
   run(async()=>{
     if(m.on&&!await chrome.permissions.contains(permission))throw Error('not granted');
     await chrome.storage.local.set({notify:m.on});
     if(!m.on){
       const key=VeloraSites.key(releaseOrigin);
       if(!(await chrome.storage.local.get(key))[key])await chrome.permissions.remove({origins:[releaseOrigin]});
     }
     return syncUpdates(m.on);
   }).then(reply,()=>reply({failed:true}));
   return true;
 });
}

// A restored tab can finish before the persistent content script is registered.
// Only repair a missing listener for an explicitly saved and still granted host.
// A live listener owns the user's choice (including Original) in this tab.
async function reconnectTab(tabId,pattern){
 const key=VeloraSites.key(pattern);
 if((await chrome.storage.local.get(key))[key]!==true)return;
 if(!await chrome.permissions.contains({origins:[pattern]}))return;
 const state=await chrome.tabs.sendMessage(tabId,{type:'resync',pattern},{frameId:0}).catch(()=>null);
 if(state)return;
 const tab=await chrome.tabs.get(tabId);
 if(tab.discarded||VeloraSites.pattern(tab.url)!==pattern)return;
 await chrome.scripting.executeScript({target:{tabId,frameIds:[0]},files:VeloraSites.files});
}
if(chrome.tabs?.onUpdated){
 chrome.tabs.onUpdated.addListener((tabId,change,tab)=>{
  if(tab.discarded||!(change.status==='complete'||change.url&&tab.status==='complete'))return;
  const pattern=VeloraSites.pattern(tab.url);
  if(pattern)run(()=>reconnectTab(tabId,pattern)).catch(()=>{}); // tab closed or navigated
 });
}
