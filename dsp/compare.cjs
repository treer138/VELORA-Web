const fs=require('fs'),assert=require('node:assert/strict');
require('../extension/sound-worklet.js');
const mod=new WebAssembly.Module(fs.readFileSync(__dirname+'/blood3.wasm'));
const b=fs.readFileSync('native.f32'),native=new Float32Array(b.buffer,b.byteOffset,b.length/4);
let seed=1,pos=0,err=0;
for(const device of ['speaker','laptop','earbud','headphone'])for(let preset=0;preset<7;preset++){
 const core=new VeloraEngine(mod,48000);
 core.configure({device,preset,strength:preset===5?85:100,cues:15,automatic:1,tone:[1,0,-1],gain:-2,width:15,eq:{preamp:-3,bands:[[0,440,2,.71],[1,96,-2,1],[2,7000,2,1]]}});
 for(let k=0;k<180;k++){
  for(let j=0;j<256;j++){seed=(1664525*seed+1013904223)>>>0;core.data[j]=((seed>>>16)-32768)/131072}
  core.ex.render(128);
  for(let j=0;j<256;j++) err=Math.max(err,Math.abs(native[pos++]-core.data[j]));
 }
}
console.log({pos,err});assert.equal(pos,native.length);assert(err<1e-6);
const engine=new VeloraEngine(mod,48000);
engine.configure({device:'speaker',preset:0,strength:100,cues:15,automatic:1,tone:[0,0,0],gain:0,width:0});
const input=Float32Array.from({length:256},(_,i)=>Math.sin(i*.18)*.18);
for(let r=0;r<3;r++){
 const t=performance.now();
 for(let i=0;i<3750;i++){engine.data.set(input);engine.ex.render(128)}
 console.log('10s synthetic stereo, WASM only (ms)',performance.now()-t);
}
