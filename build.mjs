import fs from 'node:fs';
import path from 'node:path';
const out=new URL('./docs/vendor/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
const root='node_modules/@huggingface/transformers/dist';
for(const name of ['transformers.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm']) fs.copyFileSync(path.join(root,name),new URL(name,out));
const licenses=[['node_modules/@huggingface/transformers/LICENSE','TRANSFORMERS-LICENSE.txt'],['node_modules/@huggingface/jinja/LICENSE','JINJA-LICENSE.txt'],['notices/ONNXRUNTIME-LICENSE.txt','ONNXRUNTIME-LICENSE.txt']];
for(const [src,dest] of licenses)if(fs.existsSync(src))fs.copyFileSync(src,new URL(dest,out));
console.log('Vendor runtime prepared',fs.readdirSync(out));
