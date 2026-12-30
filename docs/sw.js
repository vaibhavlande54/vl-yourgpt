const SHELL='localchat-shell-v10',RUNTIME='localchat-runtime-v1';
const shell=['./','./index.html','./logo.svg','./app.mjs','./core.mjs','./themes.mjs','./device.mjs','./calculator.mjs','./modelcache.mjs','./worker.mjs','./style.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(shell)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;const u=new URL(e.request.url),scope=new URL(self.registration.scope);if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(u.pathname.includes('/vendor/')){e.respondWith((async()=>{const c=await caches.open(RUNTIME),hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)try{await c.put(e.request,r.clone())}catch{}return r})());return}
 if(!['document','script','style','worker'].includes(e.request.destination))return;
 e.respondWith((async()=>{const c=await caches.open(SHELL);try{const r=await fetch(e.request);if(r.ok)try{await c.put(e.request,r.clone())}catch{}return r}catch(err){const hit=await c.match(e.request);if(hit)return hit;if(e.request.mode==='navigate'){const page=await c.match(new URL('index.html',scope));if(page)return page}throw err}})())
});
