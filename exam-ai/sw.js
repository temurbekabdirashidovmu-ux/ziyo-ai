const NAME='exam-fox-offline-v3',files=['/atlas-bank.js','/atlas-offline.html','/icons/icon-192.png','/icons/icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(NAME)).addAll(files);await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('exam-fox-offline-')&&name!==NAME)await caches.delete(name);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(files.includes(u.pathname)){e.respondWith(caches.match(u.pathname).then(r=>r||fetch(e.request)));return}
 if(e.request.mode==='navigate'&&!u.pathname.startsWith('/api/'))e.respondWith(fetch(e.request).catch(()=>caches.match('/atlas-offline.html')))
})
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Exam AI · Fox',{body:'Bugungi mashq uchun vaqt ajratdingizmi?',icon:'/icons/icon-192.png',tag:'exam-practice'})))
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))})
