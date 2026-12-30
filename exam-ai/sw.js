const NAME='exam-wolf-offline-v6',files=['/atlas-bank.js','/atlas-offline.html','/icons/icon-192.png','/icons/icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(NAME)).addAll(files);await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('exam-fox-offline-')&&name!==NAME)await caches.delete(name);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(files.includes(u.pathname)){
 e.respondWith((async()=>{
 const cache=await caches.open(NAME)
 const saved=await cache.match(u.pathname)
 if(saved)return saved
 const response=await fetch(e.request)
 if(response.ok)await cache.put(u.pathname,response.clone()).catch(()=>{})
 return response
 })())
 return
 }
 if(e.request.mode==='navigate'&&!u.pathname.startsWith('/api/')&&!u.pathname.startsWith('/auth/')){
 e.respondWith((async()=>{
 let response
 try{
 response=await fetch(e.request)
 if(response.status<500||!['/','/learn'].includes(u.pathname))return response
 }catch{}
 const cached=await caches.match('/atlas-offline.html')
 return cached||response||new Response('Internet aloqasini tekshiring va sahifani qayta oching.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})
 })())
 }
})
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Exam AI · Oq Bo‘ri',{body:'Bugungi mashq uchun vaqt ajratdingizmi?',icon:'/icons/icon-192.png',tag:'exam-practice'})))
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))})
