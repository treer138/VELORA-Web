const fs=require('node:fs');
process.chdir(__dirname);
const path='../extension/route.js',src=fs.readFileSync(path,'utf8');
if(!/atob\('[^']+'\)/.test(src))throw Error('module not found');
fs.writeFileSync(path,src.replace(/atob\('[^']+'\)/,"atob('"+fs.readFileSync('blood3.wasm').toString('base64')+"')"));
