'use strict'
const Olmos=(()=>{
 let wallet=null,catalog=[],packs={},owner=false,busy=false,sequence=0,prices=null,canPay=false
 const fmt=n=>new Intl.NumberFormat('uz-UZ').format(n).replace(/[,\u00a0\u202f]/g,' ')
 const time=t=>new Date(t).toLocaleDateString('uz-UZ',{timeZone:'Asia/Tashkent'})
 const find=id=>catalog.find(i=>i.id===id)
 const current=kind=>find(wallet?.outfit?.[kind])
 const icon=()=>current('avatar')?.description
 const diamond='<i class="cutGem" aria-hidden="true"></i>'
 const label={sky:'Manzaralar',avatar:'Hamrohlar',title:'Unvonlar',frame:'Hoshiyalar',practice:'Mashqlar'}
 const sections=[['practice','Mashqlar'],['style','Bezaklar'],['packs','Paketlar'],['log','Tarix']]
 const gemBtn=(text,id,cls='')=>'<button type="button" class="'+cls+'" data-do="'+id+'">'+text+'</button>'
 const msg=()=>document.querySelector('#gemStatus')
 const note=s=>{const e=msg();if(e)e.textContent=s}
 function decorate(){
  const hero=document.querySelector('#welcome .glassHero')
  const skin=current('sky'),frame=current('frame'),title=current('title')
  if(hero)hero.dataset.sky=skin?.id||''
  for(const span of document.querySelectorAll('[data-gem-balance]'))span.textContent=wallet?fmt(wallet.balance)+' ◆':'Go · 1 500 ◆'
  for(const anchor of document.querySelectorAll('#welcome .gHello,.scene.me .sceneBadge,.scene.me .switchProfile')){
    anchor.querySelector('.gemSignature')?.remove()
    if(!title&&!icon()&&!frame)continue
    const tag=document.createElement('span');tag.className='gemSignature'
    tag.dataset.frame=frame?.id||''
    tag.textContent=(icon()||'🐺')+(title?' '+title.name:'')
    anchor.append(tag)
  }
 }
 async function api(data){
  const res=await fetch('/api/diamonds',{method:data?'POST':'GET',headers:{'X-Fox-Account':identity,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store',signal:AbortSignal.timeout?.(12500)})
  const json=await res.json()
  if(!res.ok)throw Error(json.error||'Hamyonni qayta tekshiring.')
  return json
 }
 async function sync(result){
  if(!identity||identity==='guest'&&!document.querySelector('#gemStore'))return
  const user=identity,no=++sequence,old=wallet
  try{
   const r=await api()
   if(user!==identity||no!==sequence)return
   if(!!r.guest!==(identity==='guest'))throw Error('Hisobni yangilang.')
   catalog=r.items;packs=r.packs;wallet=r.state||null;owner=!!r.owner;decorate()
   if(result?.isConnected&&old&&wallet){
    const gains=wallet.history.filter(h=>h.revision>old.revision&&h.item==='lesson').reduce((s,h)=>s+h.change,0)
    if(gains)result.textContent+=' · +'+gains+' olmos ◆'
   }
   return true
  }catch{if(no===sequence){wallet=null;decorate()}return false}
 }
 const login='<a class="gemLink" href="/?login=1">Google orqali kirish →</a>'
 function open(){
  if(busy)return
  view('<section id="gemStore" class="gemStore">'+back()+'<p role="status">Olmos do‘koni ochilmoqda…</p></section>')
  const root=$('#gemStore')
  root.onclick=event=>{
   const target=event.target.closest('[data-do]')
   if(!target||busy||!root.isConnected)return
   const [action,id]=target.dataset.do.split(':')
   if(action==='retry')return open()
   if(action==='tab')return pane(id)
   if(action==='start')return play(find(id))
   if(action==='cancel'){root.querySelector('dialog')?.close();return}
   if(action==='ask')return confirmBuy(find(id))
   if(['buy','wear','off'].includes(action))return act(action,id,target)
  }
  Promise.all([sync(),fetch('/api/order-prices',{cache:'no-store',signal:AbortSignal.timeout?.(8500)}).then(r=>r.ok?r.json():null).catch(()=>null)]).then(([ok,info])=>{
   if(!root.isConnected)return
   prices=info?.enabled?info.prices:null
   canPay=!!(prices&&info.packs)
   if(!ok&&!catalog.length){root.innerHTML=back()+'<div class="card"><h1>Olmos do‘koni</h1><p>Hamyonga ulanib bo‘lmadi. Pul o‘tkazmang.</p>'+gemBtn('Qayta urinish','retry')+'</div>';return}
   render('practice')
  })
 }
 function render(selected,notice=''){
  const root=$('#gemStore')
  if(!root)return
  const balance=wallet?.balance||0,earned=wallet?.today||[]
  const premium=wallet?.plan!=='go'&&Date.parse(wallet?.until)>Date.now()
  const active=wallet?.plan==='go'&&Date.parse(wallet?.until)>Date.now()
  root.innerHTML='<div class="gemTop">'+back()+'<b>EXAM AI · OLMOS</b>'+gemBtn('Yangilash','retry')+'</div>'+
   '<div class="gemHero"><div><small>HISOBDAGI OLMOSLAR</small><h1>'+(wallet?fmt(balance):identity==='guest'?'Mehmon':'—')+'</h1><p>Bugun '+earned.reduce((n,x)=>n+x.value,0)+' / 15 ◆ · '+earned.length+' / 3 dars</p></div><div class="gemArt">'+diamond+'</div></div>'+
   (wallet?'':(!canPay?'<p>Do‘konni ko‘rishingiz mumkin. Hamyon yoki to‘lov tizimi hozir ishlamayapti. Pul o‘tkazmang.</p>':'')+(identity==='guest'?'<p>Olmos yig‘ish va xarid qilish uchun hisobga kiring. '+login+'</p>':'<p>Hamyonni tekshirib bo‘lmadi. Yangilang.</p>'))+
   '<div class="goExchange"><div><small>GO · 30 KUN</small><h2>1 500 '+diamond+'</h2><p>Cheksiz jonlar, reklamasiz mashqlar va 10 tagacha profil.</p>'+(prices?'<a href="/?plans=1&tarif=go">Go tarifini bevosita olish · '+fmt(prices.go)+' so‘m →</a>':'')+'</div>'+
   '<div><progress max="1500" value="'+Math.min(balance,1500)+'"></progress>'+
   (owner?'Barcha imkoniyatlar sizda ochiq.':premium?'Premium '+time(wallet.until)+' gacha faol.':(active?'Go '+time(wallet.until)+' gacha faol. ':'')+
    (balance>=1500?gemBtn(active?'30 kun uzaytirish':'Go olish','ask:go30','gemMain'):'Yana '+fmt(1500-balance)+' olmos kerak.'))+'</div></div>'+
   '<details class="gemEarn"><summary>Olmosni qanday yig‘aman?</summary><p>Hisobga kiring va asosiy darslarni yeching. Har kuni birinchi 3 ta turli muvaffaqiyatli dars hisoblanadi. 5/6 uchun 3 ta, 6/6 uchun 5 ta olmos beriladi. Bir dars bir kunda bir marta, barcha profillar uchun umumiy. Hisob Toshkent vaqti bilan 00:00 da yangilanadi.</p>'+
   '<p>Kunlik 30 savol va qo‘shimcha mashqlar bu hisobga kirmaydi. Kuniga 15 tadan yig‘sangiz, 100 kunda Go olasiz.</p>'+
   earned.map(r=>'<p>✓ '+safe(r.lesson)+' · +'+r.value+' ◆</p>').join('')+
   '<p>Avvalgi olmoslaringiz yulduzlarga aylantirildi. Ular Vazifalar bo‘limida ishlaydi.</p>'+btn('Asosiy darslar →','go(1)','mini')+'</details>'+
   '<div class="gemTabs" role="group" aria-label="Do‘kon bo‘limlari">'+sections.map(([k,t])=>gemBtn(t,'tab:'+k)).join('')+'</div><p role="status" id="gemStatus"></p><div id="gemPane"></div><dialog aria-labelledby="gemConfirm"></dialog>'
  pane(selected);note(notice)
 }
 function pane(selected){
  const target=$('#gemPane')
  target.dataset.section=selected
  note('')
  for(const tab of document.querySelectorAll('.gemTabs button'))tab.setAttribute('aria-pressed',String(tab.dataset.do==='tab:'+selected))
  if(selected==='log'){
   target.innerHTML=!wallet?(identity==='guest'?login:'Hamyonni yangilang.'):('<h2>Oxirgi 20 ta amal</h2>'+wallet.history.map(r=>'<div class="gemLine"><span>'+safe(find(r.item)?.name||({pack:'Paket',lesson:'Dars',refund:'Qaytarildi'}[r.item]||'Xarid'))+'<small>'+time(r.created_at)+'</small></span><strong>'+(r.change>0?'+':'')+fmt(r.change)+' ◆</strong></div>').join('')||'')
   if(wallet&&!wallet.history.length)target.insertAdjacentHTML('beforeend','<p>Hali kirim yoki xarid yo‘q.</p>')
   return
  }
  if(selected==='packs'){
   target.innerHTML='<h2>Olmos paketlari</h2><p>Bir martalik xarid. Administrator to‘lovni tekshirgach, olmoslar shu hisobga tushadi. Olmos pulga qayta almashtirilmaydi.</p>'+
    (owner?'<p>Loyiha egasi uchun to‘lov yopiq.</p>':(!canPay?'<p>To‘lov hozir mavjud emas.</p>':'')+
    '<div class="gemGrid">'+Object.entries(packs).map(([id,amount])=>'<div class="gemItem pack">'+diamond+'<h3>'+fmt(Number(id.slice(3)))+' olmos</h3><b>'+fmt(amount)+' so‘m</b>'+(!canPay?'':wallet?'<a class="gemLink" href="/?plans=1&tarif='+safe(id)+'">Paketni ko‘rish →</a>':identity==='guest'?login:'')+'</div>').join('')+'</div>')+
    '<p><a href="/?plans=1">Ochiq buyurtma va to‘lovlar tarixi →</a></p>'
   return
  }
  target.innerHTML=(selected==='style'?['sky','avatar','frame','title']:['practice']).map(kind=>'<h2>'+label[kind]+'</h2><div class="gemGrid">'+catalog.filter(i=>i.kind===kind).map(i=>{
   const own=wallet?.owned.includes(i.id),on=wallet?.outfit[i.kind]===i.id,playing=kind==='practice'
   const preview=kind==='sky'?'<i class="gemSwatch" data-sky="'+i.id+'"></i>':kind==='frame'?'<span class="gemSignature" data-frame="'+i.id+'">🐺</span>':kind==='avatar'?'<span class="gemPet">'+i.description+'</span>':kind==='practice'?gIcon('book'):gIcon('cup')
   const control=own?gemBtn(playing?'Boshlash':on?'Yechish':'Tanlash',(playing?'start:':on?'off:':'wear:')+i.id,'gemMain'):gemBtn(fmt(i.cost)+' ◆','ask:'+i.id)
   return '<article class="gemItem">'+preview+'<h3>'+safe(i.name)+'</h3><p>'+(kind==='avatar'?'Profil va bosh sahifa uchun.':safe(i.description))+'</p><small>'+(on?'Faol ✓':own?'Sizda bor':'Doimiy')+'</small>'+control+'</article>'
  }).join('')+'</div>').join('')
 }
 function confirmBuy(item){
  if(!item)return
  const modal=$('#gemStore dialog')
  const diff=(wallet?.balance||0)-item.cost
  modal.innerHTML='<small>OLMOS DO‘KONI</small><h2 id="gemConfirm">'+safe(item.name)+'</h2><p>'+safe(item.description)+'</p>'+
   '<p>Narxi · '+fmt(item.cost)+' ◆</p>'+
   (!wallet?(identity==='guest'?login:'Balansni yangilang.'):diff<0?'<p>Yana '+fmt(-diff)+' ta olmos kerak.</p>':'<p>Qoladi · '+fmt(diff)+' ◆</p><p>'+(item.kind==='go'?'30 kunlik Go barcha profillarga qo‘shiladi. Avtomatik uzaytirilmaydi.':'Buyum hisobingizda doimiy qoladi.')+'</p>'+gemBtn('Tasdiqlash · '+fmt(item.cost)+' ◆','buy:'+item.id,'gemMain'))+gemBtn('Ortga','cancel')
  modal.showModal()
 }
 async function act(action,item,button){
  if(!wallet||busy)return
  const root=$('#gemStore'),selected=$('#gemPane').dataset.section,revision=wallet.revision
  busy=true;button.disabled=true
  root.querySelector('dialog')?.close()
  let message,success=false
  try{
   await api({action,item,revision})
   success=true;message=item==='go30'?'Go 30 kunga faollashdi.':action==='off'?'Bezak olib tashlandi.':action==='wear'?'Tanlandi.':'Xarid bajarildi.'
  }catch(e){message=e.name==='TimeoutError'||e.name==='TypeError'?'Natija noaniq. Qayta xarid qilishdan avval tarixni tekshiring.':e.message}
  const fresh=await sync()
  busy=false
  if(root.isConnected){
   render(selected,fresh?message:message+' Balansni yangilang.')
   msg()?.scrollIntoView({block:'center'})
   if(success)party()
  }
  if(success&&item==='go30')void refreshLife()
 }
 function play(item){
  if(!item||item.kind!=='practice'||!wallet?.owned.includes(item.id))return
  const count=item.id==='marathon'?10:item.id==='master'?8:5
  const topic=Math.floor(Math.random()*5),pool=mix(Array.from({length:240},(_,i)=>i))
  const rows=Array.from({length:count},(_,i)=>atlasBank(item.id==='marathon'?i%5:p.c,5*pool[i]+(item.id==='master'?topic:i%5)))
  view('<section class="card gemGame">'+back()+'<h1>'+safe(item.name)+'</h1><p id="gemClock"></p><div id="gemRound"></div></section>')
  const game=$('#gemRound'),clock=$('#gemClock')
  let i=0,score=0,stop=false,tick
  function finish(){
   stop=true;clearInterval(tick)
   game.innerHTML='<h2>Natija · '+score+' / '+count+'</h2><p>Qo‘shimcha mashq uchun jon va olmos sarflanmaydi.</p>'+btn('Do‘konga qaytish','Olmos.open()','wide primary')
  }
  function ask(){
   if(i===rows.length)return finish()
   const row=rows[i]
   game.innerHTML='<small>'+(i+1)+' / '+count+' · '+safe(row.topic)+'</small><h2>'+safe(row.q)+'</h2>'
   for(const answer of mix(row.choices)){
    const b=document.createElement('button');b.textContent=answer;game.append(b)
    b.onclick=()=>{
     if(stop||b.disabled)return
     for(const node of game.querySelectorAll('button'))node.disabled=true
     const good=row.a===answer;score+=Number(good);i++
     game.insertAdjacentHTML('beforeend','<p role="status">'+(good?'To‘g‘ri!':'Javob · '+safe(row.a))+' '+safe(row.why)+'</p>')
     const next=document.createElement('button');next.textContent=i===count?'Natija':'Keyingi →';next.onclick=ask;game.append(next);next.focus()
    }
   }
  }
  if(item.id==='lightning'){
   const until=Date.now()+45000
   clock.textContent='45 s'
   tick=setInterval(()=>{
    if(!game.isConnected)return clearInterval(tick)
    const n=Math.max(0,Math.ceil((until-Date.now())/1000));clock.textContent=n+' s'
    if(!n)finish()
   },250)
  }
  ask()
 }
 return {open,sync,decorate,icon}
})()
