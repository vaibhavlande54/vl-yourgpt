import http from 'node:http'; import fs from 'node:fs';import path from 'node:path';
const root=path.resolve('docs');const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wasm':'application/wasm','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{let p;try{const u=new URL(req.url,'http://127.0.0.1');p=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(root+path.sep)||!['GET','HEAD'].includes(req.method))throw Error()}catch{res.writeHead(400).end();return}
if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end('Not found');return}
res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Length':fs.statSync(p).size});if(req.method==='HEAD')res.end();else fs.createReadStream(p).pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('VL YourGPT at http://127.0.0.1:4173'));
