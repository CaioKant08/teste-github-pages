const key='ritmo-motion-06',files=['./','./index.html','./style.css','./plan.js','./app.js','./motion.js','./poses.webp','./hero.webp','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ritmo-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!files.some(f=>new URL(f,self.registration.scope).href===e.request.url))return
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)))
})
