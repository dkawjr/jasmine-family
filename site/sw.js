const scope=self.registration.scope;
const ns='jasmine-family-public-',cacheName=ns+'5';
const core=['','style.css','app.js','install.js','archive.js?v=5','archive.json','people.json','manifest.webmanifest','swing.webp','icon-192.png','icon-512.png','apple-touch-icon.png'];
const absolute=s=>new URL(s,scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(core.map(k=>new Request(absolute(k),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(ns)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(scope)||r.headers.has('range'))return;
 let rel=r.url.slice(scope.length);
 if(rel==='index.html')rel='';
 if(!core.includes(rel)&&!/^media\/[a-z0-9-]+\.(png|jpg|webp)$/.test(rel))return;
 const key=absolute(rel);
 const net=fetch(r,{cache:'no-cache',redirect:'error'}).then(res=>{if(!res.ok)throw Error('offline');return res});
 e.waitUntil(net.then(res=>{const clone=res.clone();return caches.open(cacheName).then(c=>c.put(key,clone))}).catch(()=>{}));
 e.respondWith(net.catch(async()=>await (await caches.open(cacheName)).match(key)||Response.error()));
});
