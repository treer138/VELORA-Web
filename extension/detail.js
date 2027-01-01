'use strict';
const $=id=>document.getElementById(id),sliders=[],effects=[];
let o;
Mix.names.forEach((name,i)=>$('preset').add(new Option(name,i)));
function paint(){
 $('preset').options[6].disabled=!o.eq;
 $('preset').value=o.preset;$('device').value=o.device;
 $('automatic').checked=!!o.automatic;
 sliders.forEach(({key,input,output,unit})=>{
  const value=typeof key==='number'?o.tone[key]:o[key];
  input.value=value;output.textContent=value+unit;
 });
 effects.forEach((el,i)=>{el.checked=o.preset!==5&&!!(o.cues&(1<<i));el.disabled=o.preset===5});
 $('effectHint').textContent=o.preset===5?'Studio에서는 추가 효과를 사용하지 않습니다.':'보정 강도에 따라 효과의 크기가 달라집니다.';
 $('summary').textContent=o.preset===6?'사용자 EQ · 필터 '+o.eq.bands.length+'개 · 프리앰프 '+o.eq.preamp+' dB':'필터 설정만 저장하며 출력 장치 이름은 포함하지 않습니다.';
}
function change(message=''){
 paint();$('message').textContent=message;
 chrome.storage.local.set({mix3:o,tone:o.tone}).catch(()=>$('message').textContent='저장하지 못했습니다.');
}
for(const [key,name,min,max,unit] of [['strength','강도',0,200,'%'],[0,'저음',-3,3,' dB'],[1,'중음',-3,3,' dB'],[2,'고음',-3,3,' dB'],['gain','출력',-24,0,' dB'],['width','좌우 폭',-50,50,'%']]){
 const label=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output');
 label.className='band';Object.assign(input,{type:'range',min,max,step:1});
 sliders.push({key,input,output,unit});label.append(name,input,output);$('sliders').append(label);
 input.oninput=()=>{if(typeof key==='number')o.tone[key]=input.valueAsNumber;else o[key]=input.valueAsNumber;change()};
}
['공간감','악기 분리감','저음 질감','보컬 입체감'].forEach((name,i)=>{
 const label=document.createElement('label'),el=document.createElement('input');
 el.type='checkbox';label.className='toggle';label.append(name,el);effects.push(el);$('effects').append(label);
 el.onchange=()=>{o.cues=el.checked?o.cues|(1<<i):o.cues&~(1<<i);change()};
});
$('device').onchange=e=>{o.device=e.target.value;change()};
$('preset').onchange=e=>{o.preset=Number(e.target.value);change()};
$('automatic').onchange=e=>{o.automatic=Number(e.target.checked);change()};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  if(f.size>65536)throw Error('64 KB 이하의 설정 파일을 선택하세요.');
  const next=Mix.parse(await f.text());o=Mix.clean({...next,device:o.device});
  change('설정을 적용했습니다.');
 }catch(err){$('message').textContent=err.message}
 finally{e.target.value=''}
};
$('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Mix.serialize(o)],{type:'text/plain'}));
 a.download='VELORA-'+Mix.names[o.preset]+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
$('clear').onclick=()=>{o=Mix.clean();change('Balanced 기본 설정으로 돌아왔습니다.')};
chrome.storage.onChanged.addListener((c,area)=>{if(area==='local'&&c.mix3){o=Mix.clean(c.mix3.newValue);paint()}});
chrome.storage.local.get(['mix3','tone']).then(s=>{o=Mix.clean(s.mix3,s.tone);paint()});
