const assert=require('node:assert/strict');
global.sampleRate=48000;global.AudioWorkletProcessor=class{port={postMessage(){}}};
global.registerProcessor=(_,cls)=>global.Fx=cls;
require('../extension/mix.js');require('../extension/route.js');require('../extension/sound-worklet.js');
(async()=>{
 const mod=await Velora.compile(),fx=new Fx({processorOptions:{mod,...Mix.defaults,device:'headphone'}});
 const pair=()=>[[new Float32Array(128),new Float32Array(128)]],src=pair(),out=pair();
 const send=data=>fx.port.onmessage({data});
 let max=0;
 for(let step=0;step<240;step++){
   const eq={preamp:-3,bands:[[0,440,2,.71],[1,96,-2,1],[2,7000,2,1]]};
   const cfg=Mix.clean({device:Mix.devices[step%4+1],preset:step%7,eq,tone:[-2,1,3],width:step%101-50,gain:-2,strength:step%201,cues:step%16,automatic:step%2});
   send(cfg);
   for(let j=0;j<12;j++){
      for(let i=0;i<128;i++){
        src[0][0][i]=i===41?NaN:0.25*Math.sin(.05*(128*j+i));
        src[0][1][i]=i===19?Infinity:3.1*Math.cos(.21*(128*j+i));
      }
      assert(fx.process(src,out));
      for(const ch of out[0])for(const x of ch)max=Math.max(max,Math.abs(x));
   }
   assert.equal(fx.fx.s[1468],0);
   assert.equal(fx.fx.s[fx.fx.s[1467]+144],cfg.preset);
 }
 assert(max<=.96001 && max>0);
 send({sleep:true});assert(fx.process(src,out));send({sleep:false});assert(fx.process(src,out));
 assert(out[0][0].every(x=>x===0));send({shutdown:true});assert(!fx.process(src,out));
 console.log('PASS 240 transitions, sleep/wake, shutdown, peak',max);
})();
