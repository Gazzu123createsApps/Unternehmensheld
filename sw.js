// Holt immer zuerst die neue Version aus dem Netz, ohne Netz die gespeicherte.
// Bei jeder neuen Version die Zahl hinter ?v= hier und in index.html erhöhen.
const CACHE='uh-5';
const FILES=['./','index.html','game.js?v=5','events.js?v=5','map.js?v=5','cloud.js?v=5','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
// Nur eigene alte Speicher löschen: Kursheld liegt auf derselben Adresse.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('uh-')&&n!==CACHE).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});
