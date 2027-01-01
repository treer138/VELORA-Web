const fs=require('fs'),file=__dirname+'/../extension/route.js',b=fs.readFileSync(__dirname+'/blood4.wasm');
if(!WebAssembly.Module.exports(new WebAssembly.Module(b)).some(e=>e.name==='v4_process'))throw Error('Invalid DSP');
fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/atob\('[A-Za-z0-9+/=]+'\)/,"atob('"+b.toString('base64')+"')"));
