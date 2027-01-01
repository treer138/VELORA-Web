const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
process.chdir(__dirname);
const get=f=>fs.readFileSync('../extension/'+f,'utf8');
for(const f of fs.readdirSync('../extension').filter(f=>f.endsWith('.js')))new vm.Script(get(f),{filename:f});
const m=JSON.parse(get('manifest.json'));assert.equal(m.version_name,'1.0.0-beta.2');
assert.deepEqual(m.permissions,['storage','activeTab','scripting','alarms']);
assert.deepEqual(Buffer.from(get('route.js').match(/atob\('([^']+)'/)[1],'base64'),fs.readFileSync('blood3.wasm'));
globalThis.sampleRate=48000;
globalThis.AudioWorkletProcessor=class {port={postMessage(){}}};
globalThis.registerProcessor=(id,cls)=>globalThis.Fx=cls;
for(const f of ['mix','route','sound-worklet'])require('../extension/'+f+'.js');
for(let i=0;i<7;i++){
 const data={...Mix.defaults,preset:i,gain:-1,width:10,strength:123};
 if(i===6)data.eq={preamp:-2,bands:[[0,200,1,.7],[1,130,-3,1],[2,8000,1,1]]};
 assert.deepEqual(Mix.parse(Mix.serialize(data)),data);
}
for(const s of ['Include: file','Filter 1: ON PK Fc 5 Hz Gain 0 dB Q 1','Preamp: 1 dB','# VELORA-1 7 100 0 0 0 0 0 15 1',''])assert.throws(()=>Mix.parse(s));
(async()=>{
 const mod=await Velora.compile();
 const fx=new Fx({processorOptions:{...Mix.defaults,mod,device:'speaker'}});
 const input=new Float32Array(128);input[0]=.2;
 const run=()=>{const output=[new Float32Array(128),new Float32Array(128)];fx.process([[input]],[output]);assert.deepEqual(output[0],output[1]);return output[0]};
 assert(run().every(x=>x===0));input.fill(0);assert(run()[16]>.1);
 fx.port.onmessage({data:{sleep:true}});assert(run().every(x=>x===0));
 fx.port.onmessage({data:{sleep:false}});assert(run().every(x=>Math.abs(x)<1e-10));
 console.log('Manifest, embedded core, preset round trips, invalid files, mono, delay, sleep and wake OK');
})();
