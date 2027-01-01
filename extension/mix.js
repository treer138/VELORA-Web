// Public device types only. EQ data comes from a local, explicit file selection.
globalThis.Mix=(()=>{
 const names=['Balanced','Vocal','Bass','Cinema','Gaming','Studio','Custom EQ'];
 const devices=['auto','speaker','laptop','earbud','headphone'];
 const types=['PK','LSC','HSC'];
 const defaults={preset:0,strength:100,cues:15,automatic:1,tone:[0,0,0],width:0,gain:0,device:'auto',eq:null};
 const integer=(v,min,max,d=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:d;
 const valid=({bands,preamp}={})=>Number.isFinite(preamp)&&preamp>=-24&&preamp<=0&&Array.isArray(bands)&&bands.length>0&&bands.length<=12&&bands.every(b=>
  Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&types[b[0]]&&b[1]>=20&&b[1]<=20000&&b[2]>=-12&&b[2]<=9&&b[3]>=.2&&b[3]<=12);
 function clean(raw,legacy){
  const o=raw||{},eq=valid(o.eq||{})?o.eq:null;
  return {preset:integer(o.preset,0,eq?6:5),strength:integer(o.strength,0,200,100),cues:integer(o.cues,0,15,15),
   automatic:integer(o.automatic,0,1,1),tone:[0,1,2].map(i=>integer(Math.round((o.tone||legacy)?.[i]),-3,3)),
   width:integer(o.width,-50,50),gain:integer(o.gain,-24,0),device:devices.includes(o.device)?o.device:'auto',eq};
 }
 function parse(text){
  const fail=()=>{throw Error('지원하지 않는 형식이거나 EQ 범위를 벗어났습니다.')};
  if(text.length>65536||text.includes('\0'))fail();
  let header=false,pre=false;
  const o={...defaults,preset:6},eq={bands:[],preamp:0};
  for(const raw of text.split(/\r?\n/)){
   if(raw.length>1023)fail();
   const s=raw.trim();if(!s)continue;
   if(/^# VELORA-1\b/i.test(s)){
    const vals=s.split(/\s+/).slice(2).map(Number);
    const limits=[[0,7],[0,200],[-3,3],[-3,3],[-3,3],[-24,0],[-50,50],[0,15],[0,1]];
    if(header||vals.length!==9||vals.some((x,i)=>integer(x,...limits[i],NaN)!==x))fail();
    header=true;
    const [id,strength,l,m,h,gain,width,cues,automatic]=vals;
    Object.assign(o,{preset:id===7?6:id===6?0:id,strength,tone:[l,m,h],gain,width,cues,automatic});
   }else if(s.startsWith('#')||/^Filter\s*\d*\s*:\s*OFF\b/i.test(s))continue;
   else if(/^Preamp:/i.test(s)){
    const row=s.match(/^Preamp:\s*([-+.\deE]+)\s*dB$/i);if(pre||!row)fail();
    pre=true;eq.preamp=Number(row[1]);
   }else{
    const row=s.match(/^Filter\s*\d*\s*:\s*ON\s+(PK|LSC|HSC)\s+Fc\s+([-+.\deE]+)\s*Hz\s+Gain\s+([-+.\deE]+)\s*dB\s+Q\s+([-+.\deE]+)$/i);
    if(!row)fail();eq.bands.push([types.indexOf(row[1].toUpperCase()),...row.slice(2).map(Number)]);
   }
  }
  if(o.preset===6){if(!valid(eq))fail();o.eq=eq}
  else if(pre||eq.bands.length)fail();
  return o;
 }
 function serialize(o){
  const fields=[o.preset===6?7:o.preset,o.strength,...o.tone,o.gain,o.width,o.cues,o.automatic];
  let text='# VELORA-1 '+fields.join(' ')+'\n';
  if(o.preset===6){
   text+='Preamp: '+o.eq.preamp+' dB\n';
   o.eq.bands.forEach(([t,hz,db,q],i)=>text+='Filter '+(i+1)+': ON '+types[t]+' Fc '+hz+' Hz Gain '+db+' dB Q '+q+'\n');
  }
  return text;
 }
 return {names,devices,defaults,clean,parse,serialize};
})();
