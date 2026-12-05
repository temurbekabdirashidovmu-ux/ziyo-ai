self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.mode!=='navigate') return;
  event.respondWith(fetch(event.request).catch(()=>new Response(
    '<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Exam AI</title><main style="max-width:34rem;margin:4rem auto;padding:1rem;font:1.1rem system-ui"><h1>Internet aloqasi uzildi</h1><p>Exam AI mashqlarini ochish uchun internetga ulaning.</p><a href="/">Qayta urinish</a></main></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
