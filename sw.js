// Rede primeiro, cache como reserva: funciona offline e sempre atualiza quando há internet.
const C='fraseado-5';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','frases.js','frases-violao.js','acordes.js','banda.js','estudo.js','pratica.js','palco.js','compartilhar.js','aulas.js','manifest.webmanifest','icon-192.png','icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fraseado-')&&x!==C&&x!=='fraseado-sons').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 // sons gravados não mudam: cache primeiro
 if(e.request.url.includes('/sons/'))return e.respondWith(caches.open('fraseado-sons').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok&&r.status===200)c.put(e.request,r.clone());return r})));
 e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
