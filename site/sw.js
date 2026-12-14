const cache='dunesday-v5',files=['./','index.html','scene.js?v=5','app.js?v=5','film.css?v=5','experience.js?v=5','icon.png','manifest.webmanifest','avengers.webp','dune.webp']
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith(fetch(req).then(r=>{if(!r.ok)throw Error();return r}).catch(()=>caches.open(cache).then(c=>c.match(req.mode==='navigate'?'./':req)).then(r=>r||Response.error())))
})