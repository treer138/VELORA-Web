// A saved rule is scoped to one HTTPS hostname. Never store the page URL or media URL.
globalThis.VeloraSites=(()=>{
 'use strict';
 const files=['audio-presets.js','audio-controls.js','route.js','sites.js','session.js'];
 const prefix='autoSite:';
 function pattern(url){
  try{
   const {protocol,hostname}=new URL(url);
   if(protocol==='https:'&&hostname&&!hostname.includes('*'))return 'https://'+hostname+'/*';
  }catch{}
  return '';
 }
 const valid=p=>!!p&&pattern(p)===p;
 const key=p=>prefix+p;
 const id=p=>'velora-'+Array.from(p.slice(8,-2),x=>x.charCodeAt(0).toString(16).padStart(2,'0')).join('');
 const request=p=>({origins:[p]});
 async function revoke(p){
   if(p==='https://velora-audio.afoothaven64.chatgpt.site/*'&&(await chrome.storage.local.get('notify')).notify)return;
   return chrome.permissions.remove({origins:[p]});
 }
 const permitted=p=>chrome.permissions.contains(request(p));
 async function removeRule(p){
  await chrome.storage.local.remove(key(p));
  const list=await chrome.scripting.getRegisteredContentScripts();
  if(list.some(r=>r.id===id(p)))await chrome.scripting.unregisterContentScripts({ids:[id(p)]});
 }
 async function register(p){
  const list=await chrome.scripting.getRegisteredContentScripts();
  if(list.some(r=>r.id===id(p)))return;
  await chrome.scripting.registerContentScripts([{id:id(p),matches:[p],js:files,runAt:'document_idle',
    allFrames:false,persistAcrossSessions:true}]);
 }
 async function configure(p,on){
  if(!valid(p))throw Error('Invalid site');
  if(on){
   if(!await permitted(p))throw Error('No permission');
   try{
    await register(p);
    await chrome.storage.local.set({[key(p)]:true});
    if(!await permitted(p))throw Error('Permission revoked');
    return;
   }catch(e){
    await removeRule(p).catch(()=>{});
    await revoke(p).catch(()=>{});
    throw e;
   }
  }
  try{await removeRule(p)}finally{await revoke(p)}
 }
 async function reconcile(){
  const prefs=await chrome.storage.local.get(null);
  const wanted=new Set(Object.keys(prefs).filter(k=>prefs[k]===true&&k.startsWith(prefix)).map(k=>k.slice(prefix.length)).filter(valid));
  for(const p of wanted){
   if(!await permitted(p)){wanted.delete(p);await chrome.storage.local.remove(key(p))}
  }
  const existing=await chrome.scripting.getRegisteredContentScripts();
  const stale=existing.filter(r=>r.id.startsWith('velora-')&&(!wanted.has(r.matches[0])||r.matches.length!==1||
    id(r.matches[0])!==r.id||JSON.stringify(r.js)!==JSON.stringify(files))).map(r=>r.id);
  if(stale.length)await chrome.scripting.unregisterContentScripts({ids:stale});
  for(const p of wanted)await register(p);
 }
 return {pattern,key,files,configure,reconcile};
})();
