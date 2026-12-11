importScripts('version.js');
const CACHE='game-catalog-v'+self.APP_VERSION.split('.').pop();
const SHELL=['./','index.html','styles.css','app.js','qrcode.js','version.js','manifest.webmanifest','catalog.json','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
const cacheable=r=>r&&r.ok&&!r.redirected;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(cacheable(r))return c.put(u,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(url.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(cacheable(r)){const cl=r.clone();caches.open(CACHE).then(c=>c.put('./',cl))}return r}).catch(()=>caches.match('./').then(h=>h||caches.match('index.html'))));return;}
 if(url.pathname.endsWith('catalog.json')){e.respondWith(fetch(e.request).then(r=>{if(cacheable(r)){const cl=r.clone();caches.open(CACHE).then(c=>c.put('catalog.json',cl))}return r}).catch(()=>caches.match('catalog.json')));return;}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(cacheable(r)){const cl=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cl))}return r})))});
