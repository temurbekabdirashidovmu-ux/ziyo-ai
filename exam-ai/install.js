;(()=>{
 if(window.ExamInstall)return
 const ua=navigator.userAgent
 const ios=/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const android=/Android/i.test(ua)
 const mac=!ios&&/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/Chrome|Edg/.test(ua)
 const mode=matchMedia('(display-mode: standalone)')
 let pending,busy=false,installed=false,panel
 const opened=()=>installed||mode.matches||navigator.standalone===true||window.Capacitor?.isNativePlatform?.()
 function sync(){
  const done=opened()
  for(const el of document.querySelectorAll('#install-app,#axinstall')){
   el.hidden=!!done
   el.disabled=busy
  }
  const info=document.querySelector('#axready')
  if(info)info.textContent=done?'Exam AI ilova sifatida ochilgan.':''
  if(done)panel?.close()
 }
 function guide(){
  if(panel?.open)return
  const steps=ios?[
   'Safari’da Exam AI’ni oching. Boshqa ilova ichida bo‘lsangiz, kompas belgisini yoki menyudan “Safari’da ochish”ni tanlang.',
   'Ulashish (Share) tugmasini bosing. U “…” menyusida ham bo‘lishi mumkin.',
   'Ro‘yxatdan “Add to Home Screen” (На экран «Домой») ni tanlang.',
   '“Open as Web App” ko‘rinsa, yoqing va “Add” (Добавить) ni bosing.'
  ]:android?[
   'Sahifani Chrome’da oching. Ilova ichida bo‘lsangiz, ⋮ menyusidan brauzerda ochishni tanlang.',
   'Chrome menyusida “Bosh ekranga qo‘shish” yoki “Ilovani o‘rnatish”ni tanlang.',
   '“O‘rnatish”ni tasdiqlang. Faqat yorliq taklif qilinsa, uni bosh ekranga qo‘shishingiz mumkin.'
  ]:mac?['Safari’da File (Fayl) menyusini oching.','“Add to Dock” ni tanlang, so‘ng “Add” ni bosing.']:[
   'Saytni Chrome yoki Edge’da oching.',
   'Manzil satridagi o‘rnatish belgisini yoki brauzer menyusidagi ilovani o‘rnatish bandini tanlang.',
   '“Install” ni tasdiqlang. Band ko‘rinmasa, ilovalar ro‘yxatida Exam AI borligini tekshiring.'
  ]
  const d=panel=document.createElement('dialog')
  d.setAttribute('aria-labelledby','exam-install-title')
  d.style.cssText='position:fixed;inset:0;margin:auto;padding:22px;box-sizing:border-box;width:min(420px,94vw);max-height:86vh;overflow:auto;border:none;border-radius:24px;background:#fff;color:#162b29;box-shadow:0 12px 64px #001e2966;text-align:left;font:16px/1.45 system-ui;overscroll-behavior:contain'
  d.innerHTML='<style>dialog.exam-install::backdrop{background:#061e2999}dialog.exam-install button{font:600 16px system-ui;padding:12px;border-radius:14px;min-height:44px;cursor:pointer;box-shadow:none;border:0}dialog.exam-install li{margin:10px 0;color:#203631}dialog.exam-install li::marker{color:#12634c;font-weight:bold}</style>'+
   '<div style="display:flex;gap:12px;align-items:center"><img width="46" height="46" style="border-radius:12px" src="/icons/icon-192.png" alt=""><div><b style="font-size:20px;color:#12382b" id="exam-install-title">Exam AI</b><br><span style="font-size:14px;color:#17694d">'+(ios?'iPhone / iPad':android?'Android':mac?'Mac · Safari':'Kompyuter')+' · O‘rnatish</span></div><button type="button" aria-label="Yopish" style="margin-left:auto;background:#edf4f1;color:#17362b">✕</button></div>'+
   '<ol style="padding:0 0 0 24px;list-style:decimal">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
   '<button type="button" data-native style="width:100%;background:#12634c;color:white;margin-bottom:8px">Ilovani o‘rnatish</button>'+
   '<button type="button" data-copy style="width:100%;background:#e4f5ee;color:#11563f">Havolani nusxalash</button><div role="status" style="font-size:14px;margin-top:6px"></div>'
  d.className='exam-install'
  document.body.append(d)
  d.querySelector('button').onclick=()=>d.close()
  const native=d.querySelector('[data-native]')
  native.hidden=!pending
  native.style.display=pending?'block':'none'
  native.onclick=()=>{d.close();start()}
  d.querySelector('[data-copy]').onclick=async()=>{
   const url=location.origin+'/',status=d.querySelector('[role=status]')
   try{
    await navigator.clipboard.writeText(url)
    status.textContent='Nusxalandi. '+(ios?'Safari':android?'Chrome':'Brauzer')+' manzil satriga joylang.'
   }catch{
    const input=document.createElement('input')
    input.readOnly=true;input.value=url;input.style.cssText='width:100%;color:#123;background:white;font-size:16px'
    status.textContent='Havolani qo‘lda nusxalang.'
    status.append(input);input.focus();input.select()
   }
  }
  d.onclose=()=>{d.remove();if(panel===d)panel=null}
  if(d.showModal)d.showModal()
  else{d.setAttribute('open','');d.style.zIndex='2147483647';d.close=()=>d.onclose()}
 }
 async function start(){
  if(busy||opened())return sync()
  if(!pending)return guide()
  const event=pending
  pending=null;busy=true;sync()
  try{
   const result=await event.prompt()
   const choice=result?.outcome?result:await event.userChoice
   if(choice?.outcome==='accepted')installed=true
  }catch{if(!opened())guide()}
  finally{busy=false;sync()}
 }
 window.ExamInstall={start,sync}
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();pending=e;installed=false;sync()
  const b=panel?.querySelector('[data-native]')
  if(b){b.hidden=false;b.style.display='block'}
 })
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;sync()})
 window.addEventListener('pageshow',sync)
 mode.addEventListener?.('change',sync)
 function init(){
  const button=document.querySelector('#install-app')
  if(button)button.onclick=start
  sync()
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init)
 else init()
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
})()
