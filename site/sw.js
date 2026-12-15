const cache='dunesday-v7',files=['./','index.html','scene.js?v=7','app.js?v=7','film.css?v=7','experience.js?v=7','festival.js?v=7','icon.png','manifest.webmanifest','avengers.webp','dune.webp']
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith(fetch(req).then(r=>{if(!r.ok)throw Error();return r}).catch(()=>caches.open(cache).then(c=>c.match(req.mode==='navigate'?'./':req)).then(r=>r||Response.error())))
})