'use strict'
const Atlas=(()=>{
const chars=['Oq Bo‘ri','Lola','Miro','Ziyo','Nola','Chaqmoq','Yulduz','Bodom','Tomchi','Quyosh','Sadaf','Olov','Anor','Buloq','To‘lqin','Yo‘lchi']
const colors=['#d8edff','#ef639a','#45b4d1','#7266df','#39ac91','#f6b33d','#855ac3','#ba7549','#4799ef','#fea93c','#ce6ca8','#fa705a']
const animal=['ona bo‘ri','quyon','ayiq','boyqush','mushuk','it','pingvin','sichqon','kit','sher','panda','ajdar','qizil panda','koala','suvsar','yo‘lbars']
// New Academy companions. Ears, eyelids and mouth move independently.
function companion(i){
 const [fur,shade,inner,scarf]=[
  ['#ff9358','#b53d32','#633045','#34e1c6'],['#cddeff','#758bc1','#ffadbe','#9d78ff'],
  ['#94eeda','#249da0','#176274','#ffba45'],['#ffd06f','#d67527','#79333e','#71bbff']
 ][i-12]
 const koala=i===13,otter=i===14,tiger=i===15
 const ear=koala?'<circle cx="23" cy="30" r="22" fill="'+shade+'"/><circle cx="23" cy="30" r="15" fill="'+inner+'"/>':
 otter||tiger?'<circle cx="22" cy="26" r="15" fill="'+shade+'"/><circle cx="22" cy="26" r="10" fill="'+inner+'"/>':
 '<path d="M11 40Q4 -2 19 6Q37 9 44 28Z" fill="#fff3de"/><path d="M16 32Q10 4 31 22Z" fill="'+inner+'"/>'
 const both=shape=>shape+'<g transform="translate(112 0) scale(-1 1)">'+shape+'</g>'
 const patches=koala?'':otter?'<path fill="#fff7db" d="M12 60Q25 47 44 60Q56 67 68 60Q87 47 100 60Q100 91 56 91Q12 91 12 60Z"/>':
 tiger?'<path fill="#773548" d="M50 16h12l-6 21Z"/>'+both('<path fill="#773548" d="M30 23l10 -4 2 15ZM11 46l14 6 -16 3ZM10 62l17 -1 -15 9Z"/>'):
 both('<path fill="#fff5d9" d="M10 54Q20 74 47 53L55 75L35 88Q9 81 10 54M26 40Q34 28 42 36Q41 42 26 40"/>')
 return `<svg class="axpet wdPet" role="img" aria-label="${chars[i]} · ${animal[i]}" viewBox="0 0 112 108">
 <path fill="${scarf}" d="M26 77Q11 106 53 102L76 108L71 101Q96 98 86 77Z"/>
 ${both('<g class="wdEar">'+ear+'</g>')}
 <path fill="${shade}" d="M8 59Q9 15 56 15Q103 15 104 59Q106 94 56 94Q6 94 8 59"/>
 <path fill="${fur}" d="M9 54Q12 14 56 14Q100 14 103 54Q105 90 56 90Q7 90 9 54"/>
 <path fill="#fff" opacity=".33" d="M24 30Q39 12 71 19Q43 19 24 30"/>${patches}
 ${both('<g class="axeye"><ellipse cx="35" cy="51" rx="9" ry="11" fill="#fff"/><ellipse cx="36" cy="52" rx="7.6" ry="9.4" fill="#262548"/><circle fill="white" cx="38" cy="48" r="3"/><circle cx="33" cy="56" r="1.2" fill="#8cddff"/></g><ellipse cx="25" cy="65" rx="7" ry="3" fill="#ff8d9c" opacity=".8"/>')}
 <ellipse cx="56" cy="71" rx="21" ry="16" fill="#fff6e3"/>
 <ellipse cx="56" cy="${koala?55:61}" rx="${koala?10:7}" ry="${koala?13:5}" fill="#292447"/>
 <ellipse cx="54" cy="${koala?48:59}" rx="3" ry="1.5" fill="#8a82a7"/>
 <g class="axlip"><path fill="#492742" d="M45 71Q56 74 67 71Q56 93 45 71"/><path fill="#ff7894" d="M50 78Q56 74 62 78Q56 85 50 78"/></g>
 </svg>`
}
function face(i){
 if(i>=12)return companion(i)
 if(i===0){
  const wolf=document.querySelector('#mascot')?.content?.querySelector('.wolfArt')
  if(wolf)return '<svg class="axpet" viewBox="0 0 112 108" role="img" aria-label="Oq ona bo‘ri"><g class="wolfNod">'+wolf.innerHTML+'</g></svg>'
 }
 const c=colors[i],ears=['M12 40L7 6L42 26 M88 40L93 6L58 26','M25 37Q-2 -19 39 10L44 30 M75 37Q102 -19 61 10L56 30','M17 43A16 16 0 1 1 37 24 M83 43A16 16 0 1 0 63 24','M16 44L8 13L48 29 M84 44L92 13L52 29','M15 38L15 5L42 23 M85 38L85 5L58 23','M31 23Q0 7 3 64L23 55 M69 23Q100 7 97 64L77 55','','M25 52A22 22 0 1 1 43 24 M75 52A22 22 0 1 0 57 24','M37 28Q22 -11 50 18Q77 -11 63 28','M10 49L1 22L26 20L37 1L53 16L72 3L79 22L99 28L90 53L99 80L68 82L52 99L29 85L3 80Z','M16 47A17 17 0 1 1 39 23 M84 47A17 17 0 1 0 61 23','M17 42L7 4L35 26L50 2L66 26L93 4L83 42']
 return '<svg class="axpet" viewBox="0 0 100 102" role="img" aria-label="'+chars[i]+' · '+animal[i]+'"><path fill="'+(i===10?'#253151':c)+'" d="'+ears[i]+'"/><rect x="10" y="18" width="80" height="74" rx="35" fill="'+(i===9?'#ffe490':c)+'"/><ellipse cx="50" cy="63" rx="32" ry="25" fill="#fff7e9"/>'+[33,67].map(x=>'<circle cx="'+x+'" cy="49" r="15" fill="'+(i===10?'#273756':'#fff')+'"/><g class="axeye"><circle cx="'+x+'" cy="49" r="8" fill="#19223c"/><circle cx="'+(x+2)+'" cy="46" r="3" fill="white"/></g>').join('')+'<path d="M44 60L56 60L50 66Z" fill="'+([3,6].includes(i)?'#fe9d1d':'#1f2e43')+'"/><path class="axlip" d="M40 70Q50 84 60 70Z" fill="#bd4361" stroke="#4d273d" stroke-width="2"/></svg>'
}
const get=()=>readJSON(key+'.atlas',{}),put=o=>{try{localStorage.setItem(key+'.atlas',JSON.stringify(o))}catch{}}
function stat(c=p.c){let o=get();return o[c]||{theta:0,count:0,ok:0,weak:[0,0,0,0,0],due:[],seen:[],level:null}}
function persist(v){
 const o=get(),prev=o[p.c]
 delete v.pendingAcademy
 if(signedIn()&&(prev?.pendingAcademy||JSON.stringify(portable(prev||{}))!==JSON.stringify(portable(v))))v.pendingAcademy=true
 o[p.c]=v;put(o)
}
const buddy=()=>Math.max(0,Math.min(chars.length-1,Math.trunc(Number(get().buddy)||0)))
const action=(label,command,cls='')=>btn(label,'Atlas.'+command,cls)
const card=(title,body)=>'<section class="card ax"><small>EXAM AI · '+course.name+'</small><h1>'+title+'</h1>'+body+'</section>'
let sessionRun,rec,call=null,utter
function cameraOff(){
 if(call?.stream){call.stream.getTracks().forEach(t=>t.stop());call.stream=null}
 const video=document.querySelector('#axself')
 if(video){video.srcObject=null;video.hidden=true}
 const b=document.querySelector('#axcamera');if(b)b.textContent='Kamerani yoqish'
}
window.addEventListener('pagehide',cameraOff)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cameraOff()})
function cancel(){
 if(window.Capacitor?.isNativePlatform?.())window.Capacitor.Plugins.TextToSpeech?.stop().catch(()=>{})
 cameraOff()
 if(rec){rec.onresult=null;try{rec.abort()}catch{}rec=null}
 if(utter){window.speechSynthesis?.cancel();utter=null}
 call=null
}
function page(title,content){
 cancel();window.foxSpeech?.stop();clearInterval(timer);quiz=null;room=null;epoch++
 view(card(title,'<div class="axback">'+action('← Markaz','hub()','mini')+btn('Fanlar','go(0)','mini')+'</div>'+content))
}
function entry(){
 retryAcademy()
 const canInstall=window.ExamInstall&&!navigator.standalone&&!window.Capacitor?.isNativePlatform?.()&&!matchMedia('(display-mode: standalone)').matches
 if(canInstall)queueMicrotask(window.ExamInstall.sync)
 const install=canInstall?'<button id="axinstall" type="button" class="wide" onclick="ExamInstall.start()">Ilovani o‘rnatish</button>':''
 return install+'<div class="axentry">'+face(buddy())+'<div><b>Oq Bo‘ri akademiyasi</b><small>Daraja testi · Liga · Jonli suhbat</small></div>'+action('Ochish →','hub()','primary')+'</div>'}
function hub(){
 preview=null
 retryAcademy()
 cancel();window.foxSpeech?.stop();clearInterval(timer);quiz=null;room=null;epoch++
 const v=stat()
 view(card('Oq Bo‘ri akademiyasi','<div class="row">'+btn('← Fanlar','go(0)','mini')+select().replace('go(tab)','Atlas.hub()')+'</div><div class="axentry">'+face(buddy())+'<div><b>'+chars[buddy()]+' bilan mashq</b><small>'+v.count+' javob · '+v.ok+' to‘g‘ri · '+(v.level||'Darajani aniqlang')+'</small></div></div>'+dailyCard(v)+action(gIcon('bulb')+' Ziyo AI bilan suhbat','wolfChat()','wide')+mentorCard(v)+shortcuts(v)+'<div class="axgrid axmenu">'+[
 ['01','Daraja testi','10 savol','begin(1)'],['02','Moslashuvchan mashq','3 000 variant · 8 savol','begin(0)'],['03','Orollar xaritasi','10 asosiy dars','map()'],['04','Jonli suhbat','English · animatsion ustoz','dialog()'],['05','Talaffuz','So‘zlarni tekshiring','pronounce()'],['06','Hikoyalar','Tanlovli sarguzasht','stories()'],['07','Liga va do‘stlar','Haftalik jamoa vazifasi','social()'],['08','Yutuqlar','Medallar va ustozlar','awards()'],['09','Telefon va eslatma','Oflayn · bildirishnomalar','mobile()']].map(([n,label,sub,cmd])=>action('<div class="axidx">'+symbol(n)+'<small>'+n+'</small></div><strong>'+label+'</strong><small>'+sub+'</small>',cmd)).join('')+'</div>'))
}
function island(index){
 // Project a ring mesh with different shoreline heights into an orthographic camera.
 const ring=(r,h)=>Array.from({length:16},(_,k)=>{
 const angle=k*Math.PI/8,scale=r*(1+.05*Math.sin(k*3+index))
 return [Math.cos(angle)*scale,h,Math.sin(angle)*scale]
 })
 const project=([x,y,z])=>(95+x).toFixed(1)+','+(64+z*.42-y).toFixed(1)
 const rim=ring(76,13),cliff=ring(70,-5),bottom=ring(46,-22)
 const poly=(pts,c)=>'<polygon fill="'+c+'" stroke="'+c+'" points="'+pts.map(project).join(' ')+'"/>'
 let svg='<svg class="land" viewBox="0 0 190 129" aria-hidden="true"><ellipse cx="95" cy="91" rx="86" ry="32" fill="#1456a3" opacity=".24"/>'
 for(let k=0;k<8;k++){
 const j=k+1
 svg+=poly([cliff[k],cliff[j],bottom[j],bottom[k]],['#925a40','#b2724b','#7c4a3e'][k%3])
 svg+=poly([rim[k],rim[j],cliff[j],cliff[k]],['#298467','#239c68','#257e59'][k%3])
 }
 svg+=poly(rim,'#7dde88')
 for(const x of [37,143,153])svg+='<path d="M'+x+' 42v10" stroke="#62392e" stroke-width="4"/><path d="M'+(x-10)+' 43l10 -30 10 30Z" fill="#13635d"/><path d="M'+(x-8)+' 32l8 -26 8 26Z" fill="#1ea37c"/>'
 return svg+'</svg>'
}
const glyphs=['M5 4h14v17H5z M8 9l2 2 5-5 M9 16h6','M3 16h4v5H3z M10 10h4v11h-4z M17 3h4v18h-4z','M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15 M16 6v15','M3 6h12v12H3z M15 10l6-4v12l-6-4','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4','M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14','M6 4h12v6a6 6 0 0 1-12 0z M6 6H2q0 7 5 6 M18 6h4q0 7-5 6 M12 16v5 M7 21h10','M7 13l-2 9 7-4 7 4-2-9 M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0','M6 2h12v20H6z M11 18h2 M9 6h6']
const symbol=n=>'<svg class="axicon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[Number(n)-1]+'"/></svg>'
function map(){
 const n=next()
 page('Bilim orollari','<div class="axsea">'+course.units.map((u,i)=>'<div class="axstop" style="--s:'+Math.round(Math.sin(i*1.38)*17)+'%;--t:'+i*45+'ms">'+island(i)+'<button aria-label="'+safe(u.title)+'" '+(i===n||done(i)?'onclick="start('+i+')"':'disabled')+' class="'+(done(i)?'won':i===n?'active':'')+'">'+(done(i)?'✓':i===n?'▶':i+1)+'</button><b>'+safe(u.title)+'</b>'+(i%3===2?'<small>'+(done(i)?'🏆 Nishon ochildi':'🔒 Bosqich mukofoti')+'</small>':'')+'</div>').join('')+'</div>'+action('Nishonlarni ko‘rish','awards()','wide'))
}
function mode(test,topic){return test?'level':topic<0?'mixed':'topic'+topic}
function lesson(t){
 const examples=[
 [
 ['Gapda harakatni bildirgan so‘zni toping. He, she, it bilan oddiy hozirgi zamonda ko‘p fe’llarga -s qo‘shiladi.','She reads a book. → U kitob o‘qiydi. Read — o‘qimoq.'],
 ['Son ketidan kelgan ot nimani sanayotganingizni bildiradi.','I buy three apples. → Men uchta olma sotib olaman.'],
 ['Rang is fe’lidan keyin ham, otning oldida ham keladi.','The bag is blue. → A blue bag — ko‘k sumka.'],
 ['Where savoli joyni so‘raydi. Predlog va otni birga eslab qoling.','Where is Sara? She is at school. → Sara maktabda.'],
 ['Oy bilan in, aniq sana bilan on ishlatiladi.','In May — mayda. On 5 May — 5-mayda.']
 ],[
 ['Gapdagi fe’lni toping. Ayrim fe’llarning o‘zagi tuslanganda o‘zgaradi.','Lesen → Er liest ein Buch. U kitob o‘qiydi.'],
 ['Nemis tilida otlar bosh harf bilan yoziladi. Ko‘plik shaklini birlik bilan birga o‘rganing.','Das Buch → die Bücher. Zwei Bücher — ikkita kitob.'],
 ['Sein fe’lidan keyin rangni bildirgan sifatga qo‘shimcha qo‘shilmaydi.','Das Auto ist rot. → Mashina qizil.'],
 ['Wo? savoliga javob beruvchi joy birikmasini toping.','Wo ist Ali? Er ist im Park. → Ali bog‘da.'],
 ['Oy nomi bosh harf bilan yoziladi. Oy uchun im, aniq kun uchun am ishlatiladi.','Im März — martda. Am 3. März — 3-martda.']
 ],[
 ['Avval qavs ichini hisoblang. Keyin ko‘paytirish va bo‘lish, so‘ng qo‘shish va ayirishni bajaring.','(4 + 3) × 3 = 21. Ammo 4 + 3 × 3 = 13.'],
 ['Tenglikning ikkala tomonida bir xil amal bajaring. Avval erkin sonni, keyin koeffitsiyentni yo‘qoting.','3x + 5 = 20 → 3x = 15 → x = 5. Tekshirish: 3 × 5 + 5 = 20.'],
 ['Sonning p foizini topish uchun uni p ga ko‘paytirib, 100 ga bo‘ling. Chegirmada chiqqan summani eski narxdan ayiring.','80 000 so‘mning 15 foizi 12 000 so‘m. Chegirmadan keyin 68 000 so‘m qoladi.'],
 ['Perimetr tomonlar uzunliklarining yig‘indisi. Uchburchak yuzi asos bilan unga tushirilgan balandlik ko‘paytmasining yarmi.','4 va 6 sm tomonli to‘g‘ri to‘rtburchak perimetri 20 sm. Asosi 4, balandligi 6 sm bo‘lgan uchburchak yuzi 12 sm².'],
 ['Har bir x o‘rniga berilgan sonni qo‘ying. Darajani ko‘paytirishdan oldin hisoblang.','f(x) = x² − 3x bo‘lsa, f(5) = 25 − 15 = 10.']
 ],[
 ['Qaratqich kelishigi kimning? nimaning? so‘roqlariga javob beradi.','Bolaning kitobi → bola + ning.'],
 ['Tushum kelishigi kimni? nimani? so‘roqlariga javob beradi.','Kitobni o‘qidim → kitob + ni.'],
 ['Jo‘nalish kelishigi kimga? nimaga? qayerga? so‘roqlariga javob beradi.','Maktabga bordim → maktab + ga.'],
 ['O‘rin-payt kelishigi joy yoki vaqtni bildirishi mumkin.','Darsda yozdim → dars + da.'],
 ['Chiqish kelishigi kimdan? nimadan? qayerdan? so‘roqlariga javob beradi.','Uydan chiqdim → uy + dan.']
 ],[
 ['Qo‘shni sonlarning ayirmasini toping. Bir xil qadamni oxirgi songa qo‘shing.','17, 13, 9, 5. Qadam −4. Keyingi son 1.'],
 ['Oldinda va orqada turganlar soniga o‘zingizni qo‘shing. Ikki tomondan tartib raqami berilsa, birni ayiring.','Boshidan 4-, oxiridan 6-o‘rin: jami 4 + 6 − 1 = 9 kishi.'],
 ['Har bir tanlovni boshqa guruhdagi barcha variant bilan birlashtirish mumkin bo‘lsa, sonlarni ko‘paytiring.','3 xil ko‘ylak va 2 xil shim → 3 × 2 = 6 juftlik.'],
 ['Sutkada 24 soat bor. Natija 24 ga yetsa, 24 ni ayiring. Manfiy bo‘lsa, 24 qo‘shing.','22:00 dan 5 soat keyin 27 − 24 = 3, ya’ni 03:00.'],
 ['Har bir tur uchun miqdorni alohida hisoblang. So‘ng yig‘indini toping.','3 ta velosiped va 2 ta avtomobilda 3 × 2 + 2 × 4 = 14 ta g‘ildirak bor.']
 ]][p.c][t]
 page(safe(atlasBank(p.c,t).topic),'<p>'+examples[0]+'</p><div class="axentry"><div><small>MISOL</small><b>'+examples[1]+'</b></div></div>'+action(stat().runs?.[mode(false,t)]?'Mashqni davom ettirish':'5 savol bilan sinash','begin(0,'+t+')','primary wide')+action('Boshqa mavzular','report()','wide'))
}
function studyDay(){return Math.floor((Date.now()+18000000)/86400000)}
function ready(v){
 return [...new Set([...v.due,...Object.keys(v.calendar||{}).map(Number).filter(id=>v.calendar[id].day<=studyDay())])]
}
function schedule(v,id,good){
 const cal=v.calendar??={},prev=cal[id],d=studyDay()
 if(!good){delete cal[id];return}
 if(!v.due.includes(id)&&(!prev||prev.day>d))return
 const stage=prev?prev.stage+1:0
 if(stage>=3)delete cal[id]
 else cal[id]={stage,day:d+[1,3,7][stage]}
}
function revision(){
 const v=stat(),saved=v.runs?.review,queue=saved?.queue||ready(v).slice(0,8)
 if(!(saved&&saved.answers.length===saved.total)&&blocked())return
 if(!queue.length)return report()
 const rows=(saved?.answers||[]).map(([id,opt])=>{const q=atlasBank(p.c,id);return {...q,opt,correct:q.a===opt}})
 sessionRun={test:0,topic:-1,slot:'review',queue,v,rows,hits:rows.filter(x=>x.correct).length,total:queue.length,owner:key,c:p.c}
 ask()
}
function plan(v){
 const n=ready(v).length,run=v.runs?.review
 const nextDay=Math.min(...Object.values(v.calendar||{}).map(x=>x.day).filter(d=>d>studyDay()))
 const count=run?run.total-run.answers.length:Math.min(n,8)
 return (run||n?action(count?'Xatolarni takrorlash · '+count+' savol':'Takrorlash natijasi','revision()','wide primary'):'')+(Number.isFinite(nextDay)?'<small>Keyingi takrorlash '+(nextDay-studyDay())+' kundan keyin. Oraliqlar: 1, 3 va 7 kun.</small>':'')
}
function signedIn(){return typeof identity==='string'&&identity&&identity!=='guest'}
function syncLabel(){
 return signedIn()?'<small role="status" id="axsync">Sinovlar va reja tekshirilmoqda…</small>'+action('Hisob bilan sinxronlash','syncAcademy()','wide mini'):'<small>Mehmon · natijalar faqat shu brauzerda. Qurilmalar orasida saqlash uchun mashqdan oldin hisobga kiring.</small><a href="/?login=1">Google bilan kirish</a>'
}
function portable(v){return {exams:v.exams||[],study:v.study}}
function examKey(r){return JSON.stringify([r.at,r.by,r.mistakes,r.timeout])}
function joined(a,b){
 if(!b)return portable(a)
 const exams=[...new Map([...b.exams,...(a.exams||[])].map(r=>[examKey(r),r])).values()].sort((x,y)=>y.at-x.at||(examKey(x)<examKey(y)?-1:1)).slice(0,5)
 let study=a.study
 if(b.study){
 if(!study||b.study.start>study.start)study=b.study
 else if(study.start===b.study.start){
 const other=b.study,done={...other.done}
 // A second mock on the same day can revise future lessons without adding a completed day.
 const extraDays=Object.keys(study.done).length-Object.keys(done).length
 const newerExam=(a.exams?.[0]?.at??0)>(b.exams?.[0]?.at??0)
 const tasks=(extraDays>0||(extraDays===0&&newerExam)?study:other).tasks.slice()
 for(const [k,v] of Object.entries(study.done)){
 if(done[k]==null||v>done[k]){done[k]=v;tasks[k]=study.tasks[k]}
 }
 study={start:study.start,tasks,done}
 }
 }
 return {exams,study}
}
const academyJobs=new Map(),academyRetries=new Map()
function deferSync(id,c){
 if(typeof setTimeout!=='function'||!stat(c).pendingAcademy)return
 const n=academyRetries.get(id)||0
 if(n>=3)return
 academyRetries.set(id,n+1)
 setTimeout(()=>{
 if(signedIn()&&key+':'+c===id&&academyRetries.get(id)===n+1&&stat(c).pendingAcademy&&!academyJobs.has(id))syncAcademy(true,c)
 },[12000,45000,120000][n])
}
function retryAcademy(){
 if(!signedIn()||typeof key!=='string'||!key||!p)return
 const o=get()
 for(let c=0;c<5;c++)if(o[c]?.pendingAcademy)syncAcademy(true,c)
}
window.addEventListener('online',retryAcademy)
window.addEventListener('focus',retryAcademy)
async function syncAcademy(refresh=true,c=p.c){
 if(!signedIn())return
 const owner=key,account=identity,scope=activeSlot+'-'+c,id=owner+':'+c
 const current=()=>owner===key&&identity===account
 const visible=()=>current()&&c===p.c
 const status=s=>{if(visible()&&$('#axsync'))$('#axsync').textContent=s}
 if(academyJobs.has(id)){academyJobs.get(id).again=true;return}
 const job={};academyJobs.set(id,job)
 const headers={'X-Fox-Account':account,'X-Fox-Academy':scope}
 const request=async body=>{
 const r=await fetch('/api/fox-cloud',{headers:{...headers,'Content-Type':'application/json'},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(22000)})
 if(r.status===409)return null
 if(!r.ok)throw Error()
 const data=await r.json()
 if(typeof data.version!=='string'||(!body&&!('data' in data)))throw Error()
 return data
 }
 try{
 status('Hisob tekshirilmoqda…')
 for(let attempt=0;attempt<3;attempt++){
 const remote=await request()
 if(!current())return
 if(!remote)continue
 const v=stat(c),before=JSON.stringify(portable(v)),merged=joined(v,remote.data)
 const after=JSON.stringify(merged)
 if((merged.study||merged.exams.length)&&after!==JSON.stringify(remote.data)){
 if(!await request({version:remote.version,data:merged}))continue
 }
 if(!current())return
 const latest=stat(c)
 if(JSON.stringify(portable(latest))!==before)continue
 if(after!==before){
 const imported=merged.exams.filter(r=>!(latest.exams||[]).some(x=>examKey(x)===examKey(r))).reverse()
 for(const r of imported){
 latest.count+=30;latest.ok+=r.hits
 const rows=[]
 for(let j=0;j<6;j++)r.by.forEach((hits,t)=>rows.push({t,good:j<hits}))
 latest.recent=[...(latest.recent||[]),...rows].slice(-100)
 latest.due=[...new Set([...latest.due,...r.mistakes.map(x=>x[0])])].slice(-40)
 }
 Object.assign(latest,merged)
 }
 if(after!==before||latest.pendingAcademy){
 const all=get()
 delete latest.pendingAcademy
 all[c]=latest
 put(all)
 if(JSON.stringify(portable(stat(c)))!==after||stat(c).pendingAcademy)throw Error()
 }
 if(after!==before&&refresh&&visible()&&$('#axmentorSync')&&!$('#axadvice')?.textContent)mentor(false)
 academyRetries.delete(id)
 status('✓ Hisob bilan tekshirildi · oxirgi 5 ta sinov va joriy reja. Tugallanmagan sinov shu qurilmada qoladi.')
 return
 }
 throw Error()
 }catch{if(current())deferSync(id,c);status('Hisobga ulanib bo‘lmadi. Saqlanmagan o‘zgarishlar internet tiklanganda qayta yuboriladi.')}
 finally{academyJobs.delete(id);if(job.again&&current())syncAcademy(true,c)}
}

function mentorCard(v){
 const s=v.sim,score=v.exams?.[0]
 return '<div class="axentry"><div style="flex:1;min-width:0"><small>SHAXSIY AI USTOZ</small><b>'+(s?'Sinov · '+s.picks.filter(x=>x!=null).length+'/30 javob':score?'So‘nggi sinov · '+score.hits+'/30':'Imtihonga tayyorgarlik')+'</b><small>30 savol · 30 daqiqa · shaxsiy reja</small>'+action(s?'Sinovga qaytish':'Tahlil va 30 kunlik reja','mentor()','wide primary')+'</div></div>'
}
function diagnosis(v){
 const recent=v.recent||[]
 return Array.from({length:5},(_,t)=>{
 const rows=recent.filter(x=>x.t===t),n=rows.length,ok=rows.filter(x=>x.good).length
 return {t,n,ok,name:atlasBank(p.c,t).topic,rate:n?ok/n:0.5}
 }).sort((a,b)=>a.rate-b.rate||b.n-a.n)
}
function assignment(day,topics){
 if([7,14,21,30].includes(day))return -1
 return topics[([0,1,0,2,3,4,1,0,2,0,3,4])[(day-1-Math.floor((day-1)/7))%12]].t
}
function makePlan(v){
 const topics=focusTopics(v)
 v.study={start:studyDay(),tasks:Array.from({length:30},(_,i)=>assignment(i+1,topics)),done:{}}
}
function planDay(v){return v.study?studyDay()-v.study.start:-1}
function logStudy(v,t,score){
 const i=planDay(v)
 if(i<0||i>=30)return
 if(v.study.tasks[i]===t)v.study.done[i]=Math.max(score,v.study.done[i]??0)
 const topics=focusTopics(v)
 for(let j=i+1;j<30;j++)v.study.tasks[j]=assignment(j+1,topics)
}
function startPlan(){
 const v=stat()
 if(!v.study||planDay(v)>=30){makePlan(v);persist(v)}
 mentor()
}
function timetable(v){
 const i=planDay(v),s=v.study
 if(!s)return '<p>Har kuni 5 ta savol. 7, 14, 21 va 30-kunlari vaqtli sinov. Mavzular natijangizga qarab o‘zgaradi.</p>'+action('Bugundan boshlash','startPlan()','primary wide')
 const task=t=>t===-1?'Sinov · 30 savol':safe(atlasBank(p.c,t).topic)+' · 5 savol'
 let html='<p>'+Object.keys(s.done).length+' / 30 kun bajarildi</p>'+bar(Object.keys(s.done).length,30)
 if(i>=0&&i<30){
 const t=s.tasks[i],done=s.done[i]!=null
 html+='<div class="axentry"><div><small>BUGUN · '+(i+1)+'-KUN</small><b>'+task(t)+'</b>'+(done?'<p>✓ Bajarildi · '+s.done[i]+'%</p>':action(t===-1?'Sinovga kirish':'Dars va mashq',t===-1?'simulation()':'lesson('+t+')','primary wide'))+'</div></div>'
 }else if(i>=30)html+=action('Yangi 30 kunlik reja','startPlan()','primary wide')
 return html+'<details><summary>30 kunni ko‘rish</summary>'+s.tasks.map((t,j)=>{
 const date=new Date((s.start+j)*86400000).toISOString().slice(5,10).split('-').reverse().join('.')
 return '<p><b>'+date+'</b> · '+task(t)+(s.done[j]!=null?' ✓ '+s.done[j]+'%':j===i?' · Bugun':j<i?' · O‘tkazildi':'')+'</p>'
 }).join('')+'</details>'
}
function mentor(refresh=true){
 preview=null
 const v=stat(),topics=diagnosis(v),tested=topics.filter(x=>x.n),last=v.exams?.[0]
 if(v.sim&&v.sim.end<=Date.now())return finishSim()
 let html='<div class="axentry">'+face(buddy())+'<div><b>Sinov imtihoni</b><small>5 mavzu · 30 savol · 30 daqiqa. Sahifadan chiqsangiz ham vaqt o‘tadi. Javobsiz savolga ball berilmaydi. Bu rasmiy baho emas.</small></div></div>'+action(v.sim?'Davom etish · '+v.sim.picks.filter(x=>x!=null).length+'/30':'30 daqiqalik sinovni boshlash','simulation()','primary wide')
 if(!v.sim)html+=action('Demo · 5 savol / 5 daqiqa','simulation(true)','wide')+'<small>Demo natijasi tarixga yozilmaydi. Sahifadan chiqsangiz, demo tugaydi.</small>'
 if(last)html+=action('Oxirgi sinov · '+last.hits+'/30 · izohlar','examReview()','wide')+(v.exams.length>1?'<details><summary>Oldingi sinovlar</summary>'+v.exams.slice(1).map((r,i)=>action(new Date(r.at).toLocaleString('en-GB',{timeZone:'Asia/Tashkent',dateStyle:'short',timeStyle:'short'})+' · '+r.hits+'/30','examReview('+(i+1)+')','wide')).join('')+'</details>':'')
 html+='<h2>Shaxsiy tahlil</h2>'
 if(tested.length){
 const weak=tested.find(x=>x.ok<x.n),strong=tested.at(-1)
 html+='<small>Oxirgi '+v.recent.length+' javob, shu qurilmada. Sinovda bo‘sh qoldirilgan savollar ham hisoblanadi.</small>'
 if(strong.rate>=.8)html+='<p>Yaxshi natija · '+safe(strong.name)+' ('+strong.ok+'/'+strong.n+')</p>'
 if(weak)html+='<p>Avval <b>'+safe(weak.name)+'</b> mavzusini takrorlang. '+weak.n+' savoldan '+(weak.n-weak.ok)+' tasiga to‘g‘ri javob berilmadi.</p>'+action('Mavzuni tushunish','lesson('+weak.t+')','wide')
 else html+='<p>Hozircha barcha javoblar to‘g‘ri.</p>'
 html+=topics.map(x=>'<p>'+safe(x.name)+' · '+(x.n?x.ok+'/'+x.n+' ('+Math.round(x.rate*100)+'%)':'Hali sinalmagan')+'</p>'+(x.n?bar(x.ok,x.n):'')).join('')
 if(signedIn())html+='<button class="wide" id="axmentor" onclick="Atlas.advice()">Ziyo AI tavsiyasi · Go / Premium</button><small>1 ta AI so‘rovi. Fan, mavzu natijalari va oxirgi sinovdan 2 tagacha xato misol yuboriladi.</small><p role="status" id="axadvice" style="white-space:pre-wrap"></p>'
 }else{
 html+='<p>Sinovni yakunlang yoki mashq ishlang. Natijalar asosida tavsiya olasiz.</p>'
 if(signedIn())html+='<button class="wide" id="axmentor" onclick="Atlas.advice()">Ziyo AI bilan birinchi dars · Go / Premium</button><small>1 ta AI so‘rovi. Tanlangan fan yuboriladi.</small><p role="status" id="axadvice" style="white-space:pre-wrap"></p>'
 }
 page('Shaxsiy AI ustoz','<div id="axmentorSync">'+syncLabel()+'</div>'+html+'<h2>30 kunlik reja</h2>'+timetable(v)+plan(v))
 if(refresh)syncAcademy()
}
async function advice(){
 const v=stat(),out=$('#axadvice'),b=$('#axmentor')
 if(!out||!b||b.disabled)return
 b.disabled=true
 out.textContent='Ziyo natijalarni tahlil qilmoqda…'
 const examples=(v.exams?.[0]?.mistakes||[]).filter(x=>x[1]!=null).slice(0,2).map(([id,opt])=>{
 const q=atlasBank(p.c,id)
 return [q.q,opt,q.a,q.why]
 })
 let message='O‘zbek tilida qisqa dars bering. Fan: '+course.name+'. To‘g‘ri/jami: '+diagnosis(v).map(x=>x.name+' '+x.ok+'/'+x.n).join(', ')+'. Misollar [savol,tanlov,kalit,izoh]: '+JSON.stringify(examples)+'. Bitta kuchli jihat va takrorlash kerak bo‘lgan mavzuni dalil bilan ayting. Xato sababini taxmin sifatida tushuntiring. Yechilgan misol va mustaqil savol bering. Ma’lumot kam bo‘lsa ayting. Rasmiy ball bashorat qilmang.'
 if(!v.recent?.length)message='Fan: '+course.name+'. Birinchi mavzu: '+atlasBank(p.c,0).topic+'. Boshlovchi uchun o‘zbekcha qisqa dars bering. Bitta yechilgan misol, bitta mustaqil savol va ertangi mashqni yozing. Hali baholash uchun natija yo‘q.'
 if(message.length>900)message=message.replace(JSON.stringify(examples),JSON.stringify(examples.slice(0,1)))
 if(message.length>900)message=message.replace(JSON.stringify(examples.slice(0,1)),'[]')
 try{
 const res=await fetch('/api/ziyo-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:[]}),signal:AbortSignal.timeout(55000)})
 const data=await res.json()
 if(!res.ok||!data.reply)throw Error(data.error||'AI javob bermadi.')
 out.textContent=data.reply
 }catch(e){out.textContent=(e.name==='Error'?e.message:'AI bilan aloqa o‘rnatilmadi.')+' Mavzu darsi va reja ochiq.';b.disabled=false}
}
let preview=null
function previewing(){return preview&&preview.key===key&&preview.c===p.c}
function examState(){return previewing()?preview:stat()}
function saveExam(v){if(!previewing())persist(v)}
function flagQuestion(){
 const v=examState(),s=v.sim
 if(!s)return mentor()
 if(s.end<=Date.now())return finishSim()
 s.flags??=[]
 s.flags=s.flags.includes(s.at)?s.flags.filter(x=>x!==s.at):[...s.flags,s.at]
 saveExam(v);renderSim()
}
function findQuestion(marked=false){
 const s=examState().sim
 if(!s)return mentor()
 for(let step=1;step<=s.ids.length;step++){
 const i=(s.at+step)%s.ids.length
 if(marked?s.flags?.includes(i):s.picks[i]==null)return jump(i)
 }
 renderSim(true)
}
function simulation(demo=false){
 preview=null
 const v=stat()
 if(demo&&!v.sim){
 const size=Math.floor((atlasBank.size||1200)/5)
 const ids=Array.from({length:5},(_,t)=>Math.floor(Math.random()*size)*5+t)
 preview={key,c:p.c,sim:{ids,end:Date.now()+300000,at:0,picks:Array(5).fill(null),rotations:ids.map(()=>Math.floor(Math.random()*4))}}
 return renderSim()
 }
 if(!v.sim){
 if(blocked())return
 const size=Math.floor((atlasBank.size||1200)/5),ids=[]
 for(let t=0;t<5;t++){
 const pool=Array.from({length:size},(_,i)=>5*i+t)
 ids.push(...mix(pool).slice(0,6))
 }
 v.sim={end:Date.now()+1800000,ids:mix(ids),rotations:ids.map(()=>Math.floor(Math.random()*4)),picks:Array(30).fill(null),at:0}
 persist(v)
 if(!stat().sim)return page('Sinov','Saqlash uchun brauzer xotirasiga ruxsat bering.')
 }
 renderSim()
}
function renderSim(confirming=false){
 const s=examState().sim
 if(!s)return mentor()
 if(Date.now()>=s.end)return finishSim()
 const j=s.at,q=atlasBank(p.c,s.ids[j]),count=s.picks.filter(x=>x!=null).length
 const total=s.ids.length,flags=s.flags||[],flagged=flags.includes(j)
 const shortcutsHtml=()=>'<div class="axback">'+(s.picks.includes(null)?action('Javobsiz · '+s.picks.filter(x=>x==null).length,'findQuestion()','mini'):'')+(flags.length?action('★ Belgilangan · '+flags.length,'findQuestion(true)','mini'):'')+'</div>'
 const choices=q.choices.slice()
 const shift=s.rotations[j]
 choices.push(...choices.splice(0,shift))
 const head='<div class="axentry"><div style="flex:1"><small>JAVOB BERILDI</small><b>'+count+' / '+total+'</b></div><strong id="axclock" role="timer" style="font-size:1.5em;font-variant-numeric:tabular-nums"></strong></div>'+bar(count,total)+"<small role='status' id='axwarn'></small>"
 let body
 if(confirming){
 body='<h2>Sinovni yakunlaysizmi?</h2><p>'+(total-count)+' ta savol javobsiz. '+flags.length+' ta savol belgilangan. Yakunlagach javoblarni o‘zgartirib bo‘lmaydi.</p>'+shortcutsHtml()+action('Javoblarni tekshirish','renderSim()','wide')+action('Natijani hisoblash','finishSim()','primary wide')
 }else{
 body='<p>'+(j+1)+' / '+total+' · '+safe(q.topic)+'</p><h2>'+safe(q.q)+'</h2><div class="axgrid">'+choices.map((opt,k)=>'<button type="button" data-sim="'+k+'" aria-pressed="'+(s.picks[j]===opt)+'" style="'+(s.picks[j]===opt?'outline:3px solid var(--main)':'')+'">'+(s.picks[j]===opt?'✓ ':'')+safe(opt)+'</button>').join('')+'</div>'
 body+='<div class="axback">'+(j?action('← Oldingi','jump('+(j-1)+')','mini'):'')+(j<total-1?action('Keyingi →','jump('+(j+1)+')','primary'):action('Yakunlash','renderSim(true)','primary'))+'</div>'
 body+=action(flagged?'★ Belgini olib tashlash':'☆ Keyin ko‘rish uchun belgilash','flagQuestion()','wide mini')+'<div id="axquick">'+shortcutsHtml()+'</div>'
 body+='<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px">'+s.ids.map((id,k)=>'<button type="button" style="padding:10px 0;min-width:0;min-height:44px;font-size:14px;'+(j===k?'outline:2px solid var(--main)':'')+'" aria-label="'+(k+1)+'-savol, '+(s.picks[k]==null?'javobsiz':'javob berildi')+(flags.includes(k)?', yulduzcha':'')+'" onclick="Atlas.jump('+k+')">'+(flags.includes(k)?'★':'')+(s.picks[k]!=null?'✓':'')+(k+1)+'</button>').join('')+'</div>'+(j===total-1?'':action('Sinovni yakunlash','renderSim(true)','wide'))
 }
 page(previewing()?'Demo sinov':'Sinov imtihoni',head+body)
 const clock=$('#axclock'),owner=key,c=p.c,frame=epoch
 const valid=()=>frame===epoch&&owner===key&&p.c===c&&clock.isConnected
 if(!confirming)main.querySelectorAll('[data-sim]').forEach((b,k)=>b.onclick=()=>{
 if(!valid())return
 const v=examState()
 if(v.sim?.end!==s.end||v.sim.at!==j)return mentor()
 if(Date.now()>=s.end)return finishSim()
 v.sim.picks[j]=choices[k];saveExam(v)
 main.querySelectorAll('[data-sim]').forEach((el,i)=>{
 el.setAttribute('aria-pressed',String(k===i));el.style.outline=k===i?'3px solid var(--main)':''
 el.textContent=(k===i?'✓ ':'')+choices[i]
 })
 const label=clock.parentElement.querySelector('b')
 const answered=v.sim.picks.filter(x=>x!=null).length
 if(label)label.textContent=answered+' / '+total
 s.picks[j]=choices[k]
 $('#axquick').innerHTML=shortcutsHtml()
 if(r.slot==='daily')dailyFeedback(r,j,q,good)
 const meter=main.querySelector('progress')
 if(meter)meter.value=answered
 const nav=main.querySelectorAll('button[aria-label*="-savol"]')[j]
 if(nav){nav.textContent=(flagged?'★':'')+'✓'+(j+1);nav.setAttribute('aria-label',(j+1)+'-savol, javob berildi'+(flagged?', yulduzcha':''))}
 })
 const tick=()=>{
 if(!valid()){clearInterval(handle);return}
 const left=Math.ceil((s.end-Date.now())/1000)
 if(left<=0){clearInterval(handle);if(examState().sim?.end===s.end)finishSim();else mentor();return}
 const note=$('#axwarn'),msg=left<=60?'Oxirgi daqiqa. Javobsiz savollarni tekshiring.':left<=300&&total===30?'5 daqiqa yoki undan kam vaqt qoldi.':''
 if(note&&note.textContent!==msg)note.textContent=msg
 clock.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
 }
 const handle=setInterval(tick,500);timer=handle;tick()
}
function jump(j){
 const v=examState()
 if(!v.sim||!Number.isInteger(j)||j<0||j>=v.sim.ids.length)return mentor()
 v.sim.at=j;saveExam(v);renderSim()
}
function finishSim(){
 if(previewing()){
 const s=preview.sim
 preview=null
 let hits=0
 const review=s.ids.map((id,j)=>{
 const q=atlasBank(p.c,id),ok=s.picks[j]===q.a
 if(ok)hits++
 return '<details><summary>'+(ok?'✓ ':'✗ ')+safe(q.q)+'</summary><p>Tanlov: '+safe(s.picks[j]??'Javobsiz')+'</p><b>Javob: '+safe(q.a)+'</b><p>'+safe(q.why)+'</p></details>'
 }).join('')
 return page('Demo · '+hits+' / 5','<p>Natija tarixga yozilmadi. Izoh uchun savolni oching.</p>'+review+action('AI ustozga qaytish','mentor()','wide primary'))
 }
 const v=stat(),s=v.sim
 if(!s)return mentor()
 const result={at:Date.now(),hits:0,by:[0,0,0,0,0],mistakes:[],timeout:Date.now()>=s.end}
 v.recent??=[]
 s.ids.forEach((id,j)=>{
 const q=atlasBank(p.c,id),opt=s.picks[j],good=opt===q.a
 if(good){result.hits++;result.by[q.t]++}
 else result.mistakes.push([id,opt])
 v.recent.push({t:q.t,good})
 v.weak[q.t]=Math.max(0,Math.min(5,v.weak[q.t]+(good?-1:2)))
 schedule(v,id,good)
 v.due=v.due.filter(x=>x!==id)
 if(!good)v.due.push(id)
 })
 v.recent=v.recent.slice(-100);v.due=v.due.slice(-40)
 v.seen=[...v.seen,...s.ids].slice(-130)
 v.count+=30;v.ok+=result.hits
 v.exams=[result,...(v.exams||[])].slice(0,5)
 v.history=[{label:'Sinov imtihoni',at:result.at,hits:result.hits,total:30},...(v.history||[])].slice(0,10)
 if(!v.study)makePlan(v)
 logStudy(v,-1,Math.round(result.hits*100/30))
 delete v.sim
 persist(v)
 examReview()
}
function comparison(r,prev){
 if(!prev)return ''
 const diff=r.hits-prev.hits,change=x=>(x>0?'+':'')+x
 const rows=r.by.map((n,t)=>'<p>'+safe(atlasBank(p.c,t).topic)+' · '+prev.by[t]+' → '+n+' / 6 ('+change(n-prev.by[t])+')</p>').join('')
 return '<div class="axentry"><div><small>AVVALGI SINOV BILAN SOLISHTIRISH</small><b>'+prev.hits+' → '+r.hits+' / 30 · '+(diff?change(diff)+' ta to‘g‘ri javob':'Natija teng')+'</b><details><summary>Mavzular kesimida</summary>'+rows+'</details></div></div>'
}
function examReview(index=0){
 const r=stat().exams?.[index]
 if(!r)return mentor()
 const blank=r.mistakes.filter(x=>x[1]==null).length
 const html='<div class="axentry">'+face(buddy())+'<div><b>'+r.hits+' / 30 · '+Math.round(r.hits*100/30)+'%</b><small>'+(r.timeout?'Vaqt tugadi. ':'')+(30-r.hits-blank)+' xato · '+blank+' javobsiz</small></div></div>'+action('AI ustoz va 30 kunlik reja','mentor()','primary wide')+comparison(r,stat().exams[index+1])+r.by.map((n,t)=>'<p>'+safe(atlasBank(p.c,t).topic)+' · '+n+'/6</p>'+bar(n,6)).join('')+r.mistakes.map(([id,opt])=>{
 const q=atlasBank(p.c,id)
 return '<details><summary>'+safe(q.q)+'</summary><p>Tanlov: '+(opt==null?'Javobsiz':safe(opt))+'</p><b>Javob: '+safe(q.a)+'</b><p>'+safe(q.why)+'</p></details>'
 }).join('')
 page('Sinov natijasi',html+syncLabel())
 if(signedIn())syncAcademy(false)
}


// The Academy and the main hub use the same server-side Ziyo quota.
async function wolfChat(){
 cancel();window.foxSpeech?.stop();clearInterval(timer);quiz=null;room=null;epoch++
 const owner=key,i=buddy()
 view(`<section class="card ax" id="wdChat">
 <div class="wdTop">${btn('← Ortga','go(tab)','mini')}<b>Oq Bo‘ri akademiyasi</b>${foxControl().replace('<button','<button data-muted="'+(p.narrate===false)+'"')}</div>
 <div class="wdStage"><div><small>ZIYO AI</small><h1>Savol bering</h1><span id="wdQuota">Limit tekshirilmoqda…</span></div><i class="wdWolf" aria-hidden="true"></i></div>
 <div role="log" id="wdLog" aria-label="Ziyo bilan suhbat"></div>
 <div id="wdForm"></div><p id="wdStatus" role="status"></p><small data-voice-status></small></section>`)
 const root=$('#wdChat'),box=$('#wdForm'),quota=$('#wdQuota'),status=$('#wdStatus'),log=$('#wdLog')
 const active=()=>root.isConnected&&owner===key
 const turns=[]
 function bubble(text,student){
  const row=document.createElement('div')
  row.className='wdBubble'+(student?' wdMine':'')
  const content=document.createElement('p')
  content.textContent=text
  if(!student){
   row.innerHTML=face(i)
   const listen=document.createElement('button')
   listen.type='button';listen.className='mini';listen.innerHTML=gIcon('sound')
   listen.setAttribute('aria-label','Javobni tinglash')
   listen.onclick=()=>window.foxSpeech?.speak(text,i)
   row.append(content,listen)
  }else row.append(content)
  log.append(row);log.scrollTop=log.scrollHeight
  return row
 }
 async function request(data){
  const res=await fetch('/api/ziyo-chat',{cache:'no-store',signal:AbortSignal.timeout(55000),...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})})
  const state=await res.json()
  if(!res.ok)throw Object.assign(Error(state.error||'Suhbat vaqtincha mavjud emas.'),{status:res.status,state})
  return state
 }
 let state
 try{state=await request()}catch(e){
  if(!active())return
  const denied=e.status===401||e.status===403
  quota.textContent=denied?'Go · 10 yoki Premium · 30 savol / kun':'Ulanib bo‘lmadi'
  status.textContent=denied?e.message:'Suhbatni hozir ochib bo‘lmadi.'
  box.innerHTML=(denied?'<a class="btn wide" href="'+(e.status===401?'/?login=1':'/?plans=1')+'">'+(e.status===401?'Google orqali kirish':'Tariflarni ko‘rish')+'</a>':action('Qayta urinish','wolfChat()','wide'))+action('Kunlik mashq · 30 savol','daily()','primary wide')
  return
 }
 if(!active())return
 bubble('Salom! Qaysi mavzuni birga o‘rganamiz?',false)
 box.innerHTML=`<form><label for="wdText">Savolingiz</label><textarea id="wdText" rows="3" maxlength="900" required placeholder="Masalan, foizni misol bilan tushuntir."></textarea>
 <small>Shaxsiy ma’lumot yozmang. Har bir xabar 1 ta so‘rov sarflaydi. Limit Toshkent vaqti bilan 00:00 da yangilanadi.</small>
 <button class="wide primary" type="submit">Yuborish →</button></form>`
 const form=box.querySelector('form'),field=$('#wdText'),send=form.querySelector('button')
 function update(){
  quota.textContent=state.unlimited?'Cheksiz savollar':state.remaining+' / '+state.limit+' ta savol qoldi'
  send.disabled=state.remaining===0
  if(send.disabled)box.insertAdjacentHTML('beforeend',action('Limitni tekshirish','wolfChat()','wide'))
 }
 update()
 form.onsubmit=async event=>{
  event.preventDefault()
  const message=field.value.trim()
  if(!active()||!message||send.disabled)return
  const row=bubble(message,true)
  send.disabled=true;field.value='';status.textContent='Ziyo javob tayyorlamoqda…'
  window.foxSpeech?.stop()
  try{
   const result=await request({message,history:turns.slice(-3)})
   if(!active())return
   if(!result.reply)throw Error()
   state=result
   turns.push({question:message,reply:result.reply})
   bubble(result.reply,false)
   status.textContent=''
   if(p.narrate!==false&&!document.hidden)window.foxSpeech?.speak(result.reply,i)
  }catch(e){
   if(!active())return
   row.remove();if(!field.value)field.value=message
   if(e.status===429)state={...state,...e.state,remaining:0}
   status.textContent=e.status?e.message:'Javob olinmadi. Qayta urinib ko‘ring.'
  }finally{if(active())update()}
 }
}

const dailyTotal=30
const guides=[0,12,13,14,15,3]
function dayState(v){
 const d=studyDay(),run=v.runs?.daily
 const saved=run?.day===d?run:v.daily?.day===d?v.daily:null
 const answers=saved?.answers||[]
 return {d,answers,n:answers.length,queue:saved?.queue,done:v.daily?.day===d&&v.daily.answers.length===dailyTotal}
}
// Keep a daily run stable after it starts. Reserve 20 questions for breadth.
// Two places in each of the final five rounds can target recent errors.
function focusTopics(v){
 const rows=(v.recent||[]).slice(-40)
 return [0,1,2,3,4].map(t=>{
  const answers=rows.filter(r=>r.t===t)
  const misses=answers.filter(r=>!r.good).length
  const due=v.due.filter(i=>i%5===t).length
  const n=answers.length
  const priority=(misses+Math.min(due,3))/(n+3)+(answers.at(-1)?.good===false ? .2 : 0)
  return {t,n,misses,due,priority}
 }).sort((a,b)=>b.priority-a.priority||b.misses-a.misses||a.t-b.t)
}
function dailyQueue(c,d,answers,v=stat(c)){
 const queue=answers.map(a=>a[0]),seen=new Set(),words=new Set(),recent=new Set(v.seen)
 const word=q=>q.t+'|'+q.why.split(' — ')[0]
 const mark=q=>{seen.add(q.q);words.add(word(q))}
 queue.forEach(id=>mark(atlasBank(c,id)))
 const focus=focusTopics(v).filter(x=>x.priority>0).slice(0,2)
 const review=ready(v).filter(id=>Number.isInteger(id)&&id>=0&&id<atlasBank.size)
 const pool=Math.floor(atlasBank.size/5)
 for(let j=queue.length;j<dailyTotal;j++){
  const round=Math.floor(j/5),pos=j%5
  // Rotate the three mandatory topics so each topic appears at least four times.
  const t=!focus.length||!round?pos:pos<3?(round+pos)%5:focus[(pos-3)%focus.length].t
  const fits=q=>!seen.has(q.q)&&(c>=2||!words.has(word(q)))
  let id=review.find(i=>i%5===t&&fits(atlasBank(c,i)))
  let fallback
  for(let k=0;id==null&&k<pool;k++){
   const x=5*((d*137+t*73+c*31+round*101+j*13+k*47)%pool)+t
   const q=atlasBank(c,x)
   if(!fits(q))continue
   fallback??=x
   if(!recent.has(x))id=x
  }
  id??=fallback
  // A language topic can have only 12 different words. Use a different
  // topic if its vocabulary is exhausted, never a duplicate prompt.
  if(id==null)for(let x=0;x<atlasBank.size;x++){
   if(fits(atlasBank(c,x))){id=x;break}
  }
  queue.push(id);mark(atlasBank(c,id))
 }
 return queue
}
function focusPanel(v=stat()){
 const list=focusTopics(v),first=list[0],weak=first.priority>0
 const total=Math.min(40,v.recent?.length||0)
 const hint=weak?safe(atlasBank(p.c,first.t).topic):total?'Aralash mashq':'Darajangizni aniqlang'
 const detail=weak?(first.misses?first.n+' javobdan '+first.misses+' ta xato':'Takrorlash vaqti keldi'):
  total?'Oxirgi '+total+' javobda xato yo‘q':'10 savol · jon sarflanmaydi'
 return '<section class="focusCard"><div class="focusSummary">'+face(0)+'<div><small>'+safe(course.name)+' · Bugungi tavsiya</small><h2>'+hint+'</h2><span>'+detail+'</span></div></div>'+
 '<div class="focusActions">'+action(weak?'5 ta savol':total?'8 ta savol':'Daraja testi',weak?'begin(0,'+first.t+')':total?'begin(0)':'begin(1)','primary')+action('Tahlil va reja','focusPlan()')+'</div></section>'
}
function focusPlan(){
 const v=stat(),topics=focusTopics(v),current=planDay(v)
 const ordered=topics.map(x=>x.t)
 const proposed=[ordered[0],ordered[1],ordered[0],ordered[2],ordered[3],ordered[4],-1]
 const active=current>=0&&current<30
 const intro='<p>'+safe(course.name)+' · Oxirgi '+Math.min(40,v.recent?.length||0)+' ta javob va takrorlashga qolgan savollar.</p>'
 const breakdown=topics.map(x=>'<div class="focusLine"><div><b>'+safe(atlasBank(p.c,x.t).topic)+'</b><small>'+(x.n?x.misses+' ta xato / '+x.n+' ta javob':'Hali sinalmagan')+' · '+x.due+' ta takrorlashga</small></div>'+action('Mashq','begin(0,'+x.t+')','mini')+'</div>').join('')
 const days=active?v.study.tasks.slice(current,current+7):proposed
 const timetableHtml=days.map((t,i)=>{
  const date=new Date((studyDay()+i)*86400000).toISOString().slice(5,10).split('-').reverse().join('.')
  const completed=active?v.study.done[current+i]:null
  return '<div class="focusLine"><span>'+(i?date:'Bugun')+'</span><b>'+(t<0?'Sinov · 30 savol':safe(atlasBank(p.c,t).topic)+' · 5 savol')+'</b>'+(completed!=null?'<span>✓ '+completed+'%</span>':'')+'</div>'
 }).join('')
 const todayTask=days[0]
 page('Tahlil va reja',intro+breakdown+plan(v)+'<h2>'+(active?'Rejangiz · yaqin kunlar':'7 kunlik tavsiya')+'</h2><small>'+(active?'30 kunlik rejangizdan olindi.':'Javoblaringizga qarab yangilanadi. Birinchi mavzu haftada ikki marta takrorlanadi.')+'</small>'+timetableHtml+
 action(todayTask<0?'Sinov tafsilotlari':'Bugungi mashq',todayTask<0?'mentor()':'begin(0,'+todayTask+')','wide primary')+
 action(active?'30 kunlik rejam':'30 kunlik reja tuzish','startPlan()','wide')+action('Barcha natijalar','report()','wide'))
}
function dailyHero(){
 const {n}=dayState(stat())
 const subjects=courses.map((c,i)=>'<option value="'+i+'" '+(i===p.c?'selected':'')+'>'+safe(c.name)+'</option>').join('')
 return `<h1>Kunlik mashq<br><span>30 ta savol</span></h1>
 <div class="wdPick"><select aria-label="Kunlik mashq fani" onchange="p.c=+this.value;go(0)">${subjects}</select>
 <span>${n} / 30</span></div>
 <div class="wdTrack">${bar(n,dailyTotal)}</div>
 ${action((n===30?'Natija':n?'Davom etish':'Boshlash')+' '+gIcon('arrow'),'daily()','primary gStart wdLaunch')}`
}
function dailyCard(v=stat()){
 const {n}=dayState(v)
 return `<div class="wdCard"><div class="wdBuddies" aria-hidden="true">${[0,12,13].map(face).join('')}</div>
 <div><b>Kunlik mashq · ${n} / 30</b><small>${safe(course.name)} · 6 bosqich</small>${bar(n,dailyTotal)}</div>
 ${action(n===30?'Natija':n?'Davom etish':'Boshlash','daily()','primary wdLaunch')}</div>`
}
function dailyResult(){
 const v=stat(),result=v.daily
 if(result?.day!==studyDay()||result.answers.length!==dailyTotal)return hub()
 const review=result.answers.map(([id,opt],j)=>{
 const q=atlasBank(p.c,id)
 return '<details class="wdReview" data-ok="'+(q.a===opt)+'"><summary>'+ (j+1)+'. '+(q.a===opt?'✓ To‘g‘ri':'✗ Xato')+' · '+safe(q.topic)+'</summary><p>'+safe(q.q)+'</p><p>Sizning javobingiz: '+safe(opt)+'</p><b>To‘g‘ri javob: '+safe(q.a)+'</b><p>'+safe(q.why)+'</p></details>'
 }).join('')
 const wrong=dailyTotal-result.hits
 const summary=`<div class="wdStage wdFinish"><div><strong>${result.hits} / 30</strong><p>${Math.round(100*result.hits/30)}% to‘g‘ri · ${wrong} ta xato</p><small>Yangi savollar Toshkent vaqti bilan 00:00 da ochiladi.</small></div><i class="wdWolf" aria-hidden="true"></i></div>`
 page('Kunlik mashq yakunlandi',summary+focusPanel(v)+(wrong?'<button class="wide" aria-pressed="false" onclick="Atlas.onlyErrors(this)">Faqat xatolar · '+wrong+'</button>':'')+'<h2>Javoblar va izohlar</h2>'+review+plan(v)+action('Natijalar tahlili','report()','wide')+action('Shaxsiy mashq','begin(0)','wide primary'))
}
function onlyErrors(button){
 const only=button.getAttribute('aria-pressed')!=='true'
 button.setAttribute('aria-pressed',String(only))
 for(const el of main.querySelectorAll('.wdReview[data-ok=true]'))el.hidden=only
 button.textContent=only?'Barcha javoblar':'Faqat xatolar · '+main.querySelectorAll('.wdReview[data-ok=false]').length
}
function daily(){
 const v=stat(),{d,answers,n,queue:old,done}=dayState(v)
 if(done)return dailyResult()
 if(n<dailyTotal&&blocked())return
 const queue=old?.length===dailyTotal?old:dailyQueue(p.c,d,answers,v)
 const rows=answers.map(([id,opt])=>{const q=atlasBank(p.c,id);return {...q,opt,correct:q.a===opt}})
 sessionRun={test:0,topic:-1,slot:'daily',day:d,queue,v,rows,hits:rows.filter(x=>x.correct).length,total:dailyTotal,owner:key,c:p.c}
 ask()
}
function tutorIndex(j){
 const fixed=get().dailyGuide
 return Number.isInteger(fixed)&&fixed>=0&&fixed<chars.length?fixed:guides[Math.floor(j/5)%guides.length]
}
function dailySettings(){
 const pinned=get().dailyGuide
 return `<div class="wdPrefs">
 <label>Hamroh<select onchange="Atlas.tune(this)" aria-label="Hamroh"><option value="-1">Har bosqichda yangi</option>${chars.map((name,i)=>'<option value="'+i+'" '+(pinned===i?'selected':'')+'>'+name+' · '+animal[i]+'</option>').join('')}</select></label>
 <button type="button" aria-pressed="${p.narrate!==false}" onclick="Atlas.toggleDaily(this,1)">Ovoz${p.narrate!==false?' ✓':' ×'}</button>
 <button type="button" aria-pressed="${!!p.sound}" onclick="Atlas.toggleDaily(this,0)">Effekt${p.sound?' ✓':' ×'}</button></div>`
}
function toggleDaily(b,voice){
 const field=voice?'narrate':'sound'
 p[field]=p[field]===false;save()
 b.setAttribute('aria-pressed',String(p[field]))
 b.textContent=(voice?'Ovoz':'Effekt')+(p[field]?' ✓':' ×')
 if(voice){if(p.narrate)readDaily();else window.foxSpeech?.stop()}
 else if(p.sound)dailySound('round')
}
function tune(el){
 put({...get(),dailyGuide:Number(el.value)})
 const j=Number($('#wdDaily').dataset.index),i=tutorIndex(j)
 $('#wdGuide').innerHTML=face(i)+'<b>'+chars[i]+'</b>'
 if(p.narrate!==false)window.foxSpeech?.speak('Salom! Men '+chars[i]+'. Birga mashq qilamiz.',i)
}
function readDaily(){
 const root=$('#wdDaily')
 if(!root||!sessionRun||sessionRun.owner!==key||sessionRun.c!==p.c)return
 const j=Number(root.dataset.index),q=atlasBank(p.c,sessionRun.queue[j])
 const answered=sessionRun.rows.length>j
 const i=tutorIndex(j)
 if(answered)return window.foxSpeech?.speak('To‘g‘ri javob: '+q.a+'. '+q.why,i)
 if(p.c<2&&window.speechSynthesis){
  const first=q.q.split(' · ')[0].replace('___',' … ')
  return window.foxSpeech?.speak(first,i,p.c===0?'en-US':'de-DE')
 }
 window.foxSpeech?.speak(q.q,i)
}
// Short, non-musical feedback sounds with a soft attack and decay.
function dailySound(type){
 if(!p.sound)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const [from,to,time,echo]={
   good:[570,1020,.15,0],again:[340,196,.22,0],round:[450,1190,.24,1],finish:[510,1430,.35,2]
  }[type]
  for(let i=0;i<=echo;i++){
   const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+.135*i
   o.type=type==='again'?'triangle':'sine'
   o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+time)
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.065/(i+1),at+.012)
   g.gain.exponentialRampToValueAtTime(.0001,at+time)
   o.connect(g).connect(audio.destination);o.start(at);o.stop(at+time+.01)
  }
 }catch{}
}
function dailyQuestion(q,r,j){
 cancel();window.foxSpeech?.stop();clearInterval(timer);quiz=null;room=null;epoch++
 const step=Math.floor(j/5),i=tutorIndex(j)
 const stages=guides.map((id,k)=>`<span class="${k===step?'active':k<step?'passed':''}">${face(id)}${k<step?'<i>✓</i>':''}</span>`).join('')
 view(`<section class="card ax" id="wdDaily" data-index="${j}">
 <div class="wdTop">${btn('← Ortga','go(tab)','mini')}<b>${safe(course.name)}</b><details><summary>Sozlash</summary>${dailySettings()}</details></div>
 <div class="wdStage">
 <div class="wdInfo">
 <small>KUNLIK MASHQ · ${step+1}-BOSQICH</small>
 <h1>${j+1}-savol <span>/ 30</span></h1>
 <div class="wdSteps" aria-hidden="true">${stages}</div>
 </div><i class="wdWolf" aria-hidden="true"></i>
 </div>
 <div class="wdMeter">${bar(j,30)}<span id="wdCount">${r.hits} ta to‘g‘ri</span></div>
 <div class="wdTopic"><span id="wdGuide">${face(i)}<b>${chars[i]}</b></span><span>${safe(q.topic)}</span>
 ${action(gIcon('sound')+' <span>Tinglash</span>','readDaily()','mini wdRead')}</div>
 <h2 tabindex="-1" id="wdPrompt">${safe(q.q)}</h2>
 <div class="axgrid" id="axoptions"></div><div id="axfeedback" role="status"></div>
 <small data-voice-status aria-live="polite"></small>
 </section>`)
 $('#wdPrompt').focus({preventScroll:true})
 if(p.narrate!==false&&!document.hidden)readDaily()
}
function dailyFeedback(r,j,q,good){
 const n=j+1,i=tutorIndex(j),round=n%5===0
 const phrase=good?['Ajoyib!','Barakalla!','To‘ppa-to‘g‘ri!','Zo‘r!','Juda yaxshi!'][j%5]:['Birga tekshiramiz.','Izohni o‘qib ko‘ring.','Keyingi savolga tayyormisiz?'][j%3]
 const message=round?n===30?'Barcha savollarga javob berdingiz!':n/5+'-bosqich tugadi!':phrase
 $('#wdCount').textContent=r.hits+' ta to‘g‘ri'
 $('#wdDaily').classList.add(good?'wdRight':'wdWrong')
 $('#axfeedback .axpet').outerHTML=face(i)
 const title=$('#axfeedback b')
 title.textContent=good?message:phrase+' Javob: '+q.a
 const next=$('#axfeedback .primary')
 next.textContent=n===30?'Natijani ko‘rish →':round?'Keyingi bosqich →':'Keyingi savol →'
 if(round)main.querySelectorAll('.wdSteps span')[n/5-1].insertAdjacentHTML('beforeend','<i>✓</i>')
 $('#wdDaily .wdRead span').textContent='Izohni tinglash'
 dailySound(!good?'again':n===30?'finish':round?'round':'good')
 window.foxSpeech?.stop()
 if(p.narrate!==false&&!document.hidden)window.foxSpeech?.speak(good?message:phrase,i)
}
function shortcuts(v){
 let html=plan(v)+action('Darslar va natijalar →','report()','wide')+(v.earnedAt?action('Fan sertifikati','certificate()','wide primary'):'')
 for(const topic of [-2,-1,0,1,2,3,4]){
 const test=topic===-2,run=v.runs?.[mode(test,topic)]
 if(!run)continue
 const name=test?'Daraja testi':topic<0?'Shaxsiy mashq':atlasBank(p.c,topic).topic
 html+=action((run.answers.length===run.total?'Natija':'Davom etish')+' · '+safe(name)+' · '+run.answers.length+'/'+run.total,'begin('+Number(test)+','+topic+')','primary wide')
 }
 return html
}
function scores(v){return Array.from({length:5},(_,i)=>v.best?.[i]??null)}
function progressCard(v){
 const marks=scores(v),n=marks.filter(x=>x>=4).length
 const next=marks.findIndex(x=>x<4)
 return '<div class="axentry"><div><small>FAN SERTIFIKATI</small><b>'+n+' / 5 mavzu</b>'+bar(n,5)+'<small>Har bir mavzuning 5 savolli mashqida kamida 4 ta to‘g‘ri javob kerak. Eng yaxshi urinish hisoblanadi.</small></div></div>'+
 (n===5?action('Sertifikatni ochish','certificate()','wide primary'):action('Keyingi dars · '+safe(atlasBank(p.c,next).topic),'lesson('+next+')','wide'))
}
function awardPDF(recipient,subject,topics,marks,stamp){
 const canvas=document.createElement('canvas')
 canvas.width=1684;canvas.height=1190
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error()
 const navy='#122947',green='#006756',gold='#956523'
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function line(s,x,y,font,color=navy,align='center',limit=1400){
 ctx.textAlign=align;ctx.font=font;ctx.fillStyle=color;ctx.fillText(s,x,y,limit)
 }
 rect(0,0,1684,1190,'#fffcf5')
 rect(0,0,450,1190,navy)
 rect(450,0,8,1190,'#c89f56')
 for(const inset of [28,36]){
 ctx.strokeStyle='#c89f56';ctx.lineWidth=inset===28?3:1;ctx.strokeRect(inset,inset,1684-2*inset,1190-2*inset)
 }
 line('EXAM AI',225,150,'bold 54px sans-serif','#ffffff')
 line('OQ BO‘RI AKADEMIYASI',225,196,'bold 23px sans-serif','#f7cf87')
 for(let k=0;k<32;k++){
 ctx.save();ctx.translate(225,515);ctx.rotate(k*Math.PI/16)
 rect(-2,119,4,k%2?18:35,'#eabe73');ctx.restore()
 }
 line(String(marks.reduce((a,b)=>a+b,0)),225,529,'bold 96px Georgia, serif','#ffffff')
 line('25 dan',225,579,'31px sans-serif','#f7cf87')
 line('5 / 5 mavzu',225,779,'bold 36px sans-serif','#ffffff')
 line('Berilgan sana',225,991,'26px sans-serif','#f7cf87')
 line(stamp,225,1046,'bold 34px sans-serif','#ffffff')
 line('Yutuq sertifikati',1050,188,'bold 86px Georgia, serif',navy)
 line(subject,1050,269,'bold 42px sans-serif',green)
 line(recipient||'Exam AI o‘quvchisi',1050,406,'italic 64px Georgia, serif',navy,'center',990)
 rect(555,438,990,2,'#c89f56')
 line('Har bir mavzuda 5 savoldan kamida 4 tasiga to‘g‘ri javob berildi.',1050,506,'31px sans-serif',navy,'center',1010)
 line('MAVZU',570,613,'bold 24px sans-serif',gold,'left')
 line('ENG YAXSHI NATIJA',1530,613,'bold 24px sans-serif',gold,'right')
 topics.forEach((name,i)=>{
 const y=680+75*i
 line(name,570,y,'34px sans-serif',navy,'left',750)
 line(marks[i]+' / 5',1530,y,'bold 34px sans-serif',green,'right')
 rect(570,y+20,960,1,'#d8d3c6')
 })
 line('Exam AI ichki yutug‘i. Rasmiy malaka hujjati emas.',1050,1093,'26px sans-serif')
 const jpg=canvas.toDataURL('image/jpeg',.94)
 if(!jpg.startsWith('data:image/jpeg;base64,'))throw Error()
 const image=Uint8Array.from(atob(jpg.split(',')[1]),c=>c.charCodeAt(0))
 const pieces=[],offsets=[0],enc=new TextEncoder()
 let length=0
 function add(data){const bytes=typeof data==='string'?enc.encode(data):data;pieces.push(bytes);length+=bytes.length}
 function obj(n,body){offsets[n]=length;add(n+' 0 obj\n'+body+'\nendobj\n')}
 add('%PDF-1.4\n%âãÏÓ\n')
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>')
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Award 4 0 R >> >> /Contents 5 0 R >>')
 offsets[4]=length
 add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n')
 add(image);add('\nendstream\nendobj\n')
 const stream='q 842 0 0 595 0 0 cm /Award Do Q\n'
 obj(5,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
 const start=length
 add('xref\n0 6\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))add(String(n).padStart(10,'0')+' 00000 n \n')
 add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 return new Blob(pieces,{type:'application/pdf'})
}
function certificate(){
 const v=stat(),marks=scores(v)
 if(!marks.every(x=>x>=4))return report()
 const stamp=new Date(v.earnedAt).toLocaleDateString('en-GB',{timeZone:'Asia/Tashkent'})
 page('Fan sertifikati','<label>Ism yoki taxallus (ixtiyoriy)<input id="axname" maxlength="48" autocomplete="off" placeholder="Ismingiz" style="display:block;width:100%;margin:8px 0"></label><small>Ism faqat shu sahifada ishlatiladi.</small>'+
 '<article id="axpaper" style="margin:20px auto;padding:clamp(14px,4vw,42px);background:#fffdf6;color:#16284d;border:6px double #ad843b;border-radius:14px;text-align:center;overflow-wrap:anywhere">'+
 '<strong style="letter-spacing:.18em;color:#146453">EXAM AI · OQ BO‘RI</strong><h2 style="font: bold clamp(24px,5vw,42px) Georgia;color:#16284d;margin:16px 0">Yutuq sertifikati</h2>'+
 '<div id="axrecipient" dir="auto" style="font:bold 24px Georgia"></div><p style="color:#16284d">'+safe(course.name)+' fanidan 5 ta mavzu muvaffaqiyatli yakunlandi.</p>'+
 '<b style="font-size:30px;color:#146453">'+marks.reduce((a,b)=>a+b,0)+' / 25</b><div style="margin:16px auto;text-align:left;max-width:370px">'+
 marks.map((x,i)=>'<div style="display:flex;justify-content:space-between;border-bottom:1px solid #ded7be;padding:8px 0"><span>'+safe(atlasBank(p.c,i).topic)+'</span><strong>'+x+' / 5</strong></div>').join('')+
 '</div><div>'+stamp+' · Eng yaxshi natijalar</div><div style="font-size:12px;margin-top:12px">Exam AI ichki yutug‘i. Rasmiy malaka hujjati emas.</div></article>'+
 '<button id="axpdf" class="primary wide">PDF yuklab olish</button><small role="status" id="axpdfnote"></small><button id="axprint" class="wide">Chop etish</button>'+action('Natijalarga qaytish','report()','wide'))
 $('#axname').oninput=e=>{$('#axrecipient').textContent=e.target.value.trim()}
 $('#axpdf').onclick=()=>{
 const status=$('#axpdfnote')
 try{
 const pdf=awardPDF($('#axname').value.trim(),course.name,marks.map((_,i)=>atlasBank(p.c,i).topic),marks,stamp)
 const link=document.createElement('a'),url=URL.createObjectURL(pdf)
 link.href=url;link.download='Exam_AI_'+course.name.replaceAll(' ','_')+'.pdf'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
 status.textContent='PDF tayyor. Fayl ochilmasa, «Chop etish» orqali saqlang.'
 }catch{status.textContent='PDF yaratilmadi. «Chop etish» orqali saqlang.'}
 }
 $('#axprint').onclick=()=>{
 const sheet=document.createElement('style')
 sheet.textContent='@media print{@page{margin:16mm}body,html{display:block!important;background:white!important;padding:0!important;margin:0!important}body>*:not(#axcopy){display:none!important}#axcopy{display:block!important;break-inside:avoid;font:16px/1.4 Arial}}'
 const copy=$('#axpaper').cloneNode(true);copy.id='axcopy';copy.hidden=true
 copy.querySelector('[id]').removeAttribute('id')
 document.head.append(sheet);document.body.append(copy)
 function cleanup(){sheet.remove();copy.remove()}
 window.addEventListener('afterprint',cleanup,{once:true})
 try{window.print()}catch{cleanup()}
 }
}
function historyList(v){
 if(!v.history?.length)return ''
 return '<details><summary>Oxirgi mashqlar · '+v.history.length+'</summary>'+v.history.map(h=>'<div class="axentry"><div><b>'+safe(h.label)+'</b><small>'+new Date(h.at).toLocaleString('en-GB',{timeZone:'Asia/Tashkent',dateStyle:'short',timeStyle:'short'})+' · Toshkent</small></div><strong>'+Number(h.hits)+' / '+Number(h.total)+'</strong></div>').join('')+'</details>'
}
function report(){
 const v=stat(),recent=v.recent||[]
 const topics=Array.from({length:5},(_,t)=>{
 const answers=recent.filter(x=>x.t===t),n=answers.length,ok=answers.filter(x=>x.good).length
 return {t,n,ok,name:safe(atlasBank(p.c,t).topic),due:v.due.filter(id=>id%5===t).length}
 })
 const weak=topics.filter(x=>x.n>x.ok).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.due-a.due)[0]
 const right=recent.filter(x=>x.good).length
 let html='<div class="axentry">'+face(buddy())+'<div><b>'+v.ok+' / '+v.count+' to‘g‘ri</b><small>Jami · '+v.due.length+' ta xato takrorlash uchun</small></div></div>'
 if(recent.length){
 html+='<h2>Oxirgi '+recent.length+' javob · '+Math.round(100*right/recent.length)+'%</h2>'
 if(weak)html+='<p>Avval «'+weak.name+'» mavzusini takrorlang. '+weak.n+' ta javobdan '+(weak.n-weak.ok)+' tasida xato bor.</p>'+action(weak.name+' · darsni ko‘rish','lesson('+weak.t+')','primary wide')
 else html+='<p>Oxirgi javoblarda xato yo‘q.</p>'
 }else html+='<p>Mavzular bo‘yicha tahlil birinchi yangi javobdan boshlanadi.</p>'+action('Daraja testi','begin(1)','primary wide')
 html+=plan(v)+progressCard(v)+historyList(v)+'<h2>Mavzular</h2><small>Shu qurilmada berilgan oxirgi 100 tagacha javob hisobga olinadi.</small>'
 for(const x of topics){
 const run=v.runs?.[mode(false,x.t)]
 html+='<div class="axentry"><div><b>'+x.name+'</b><small>'+(v.best?.[x.t]!=null?'Eng yaxshi: '+v.best[x.t]+'/5 · ':'')+(x.n?x.ok+' / '+x.n+' to‘g‘ri · '+Math.round(x.ok*100/x.n)+'%':'Hali javob yo‘q')+'</small>'+(x.n?bar(x.ok,x.n):'')+'</div>'+action('Dars','lesson('+x.t+')','mini')+action(run?(run.answers.length===5?'Natija':'Davom etish'):'5 savol','begin(0,'+x.t+')','mini')+'</div>'
 }
 page('Natijalar tahlili',mentorCard(v)+html)
}
function begin(test,topic=-1){
 const v=stat(),slot=mode(test,topic),saved=v.runs?.[slot]
 if(!(saved&&saved.answers.length===saved.total)&&blocked())return
 const rows=(saved?.answers||[]).map(([id,opt])=>{
 const q=atlasBank(p.c,id)
 return {...q,opt,correct:opt===q.a}
 })
 sessionRun={test,topic,slot,v,rows,hits:rows.filter(x=>x.correct).length,total:test?10:topic>=0?5:8,owner:key,c:p.c}
 ask()
}
function checkpoint(r,id){
 r.v.runs??={}
 r.v.runs[r.slot]={day:r.day,queue:r.queue,answers:r.rows.map(x=>[x.i,x.opt]),total:r.total,id}
 persist(r.v)
}
function ask(){
 const r=sessionRun,v=r.v,j=r.rows.length
 if(r.owner!==key||r.c!==p.c||JSON.stringify(portable(stat()))!==JSON.stringify(portable(v)))return hub()
 if(r.slot==='daily'&&r.day!==studyDay())return hub()
 if(j===r.total){
 if(r.finished)return report()
 r.finished=true
 delete v.runs[r.slot]
 const label=r.slot==='daily'?'Kun mashqi':r.queue?'Takrorlash':r.test?'Daraja testi':r.topic<0?'Shaxsiy mashq':atlasBank(p.c,r.topic).topic
 v.history=[{label,at:Date.now(),hits:r.hits,total:j},...(v.history||[])].slice(0,10)
 if(!r.test&&!r.queue&&r.topic>=0&&j===5){
 logStudy(v,r.topic,Math.round(100*r.hits/j))
 v.best??={}
 v.best[r.topic]=Math.max(v.best[r.topic]||0,r.hits)
 if(scores(v).every(x=>x>=4))v.earnedAt??=Date.now()
 }
 const pct=Math.round(r.hits*100/j)
 if(r.test){v.level=pct>=80?'Yuqori':pct>=50?'O‘rta':'Boshlang‘ich';v.theta=(v.theta+(pct-60)/22)/2}
 if(r.slot==='daily'){
 if(v.study){
  const current=planDay(v)
  const order=focusTopics(v)
  if(current>=0&&current<30)for(let k=current+1;k<30;k++)v.study.tasks[k]=assignment(k+1,order)
 }
 v.daily={day:r.day,hits:r.hits,answers:r.rows.map(x=>[x.i,x.opt])}
 persist(v)
 dailyResult()
 if(pct>=80)party()
 return
 }
 persist(v)
 if(r.topic>=0&&v.study)syncAcademy(false)
 page('Natija · '+pct+'%','<div class="axscene">'+face(buddy())+'<b>'+r.hits+' / '+j+'</b></div><p>'+(r.test?'Mashq darajasi: '+v.level+'. Bu rasmiy imtihon bahosi emas.':'Keyingi mashqda xato qilingan mavzular tez-tez uchraydi.')+'</p>'+r.rows.filter(x=>!x.correct).map(x=>'<details><summary>'+safe(x.q)+'</summary><p>'+safe(x.a)+' · '+safe(x.why)+'</p><p>Sizning javobingiz: '+safe(x.opt)+'</p></details>').join('')+(r.topic>=0?progressCard(v):'')+plan(v)+action('AI ustoz va reja','mentor()','wide')+action('Natijalar tahlili','report()','primary wide')+action(r.topic>=0?'Yana 5 savol':'Shaxsiy mashq','begin(0,'+(r.topic>=0?r.topic:-1)+')','wide')+action('Yutuqlar','awards()','wide'))
 if(pct>=80)party()
 return
 }
 const used=new Set(r.rows.map(x=>x.i))
 const matches=x=>r.topic<0||x%5===r.topic
 let id=r.queue?.[j]??v.runs?.[r.slot]?.id??(!r.test&&j%3===0?v.due.find(x=>matches(x)&&!used.has(x)):null)
 if(id==null){
 const seen=new Set(v.seen),counts=[0,0,0,0,0]
 for(const row of r.rows)counts[row.t]++
 let best=Infinity
 for(let x=0;x<(atlasBank.size||1200);x++){
 if(!matches(x)||used.has(x)||(r.test&&x%5!==j%5))continue
 const cost=(r.test?Math.abs(band(x)-(j<5?2:9))*.15:Math.abs(chance(v,x)-.7)*4-v.weak[x%5]*.18+counts[x%5]*.32)+(seen.has(x)?3:0)+Math.random()*.4
 if(cost<best){best=cost;id=x}
 }
 }
 checkpoint(r,id)
 const q=atlasBank(p.c,id)
 if(r.slot==='daily')dailyQuestion(q,r,j)
 else page(r.queue?'Takrorlash':r.test?'Daraja testi':'Shaxsiy mashq',bar(j,r.total)+(r.test?'<small>Darajani aniqlashda jon sarflanmaydi.</small>':'')+'<p>'+(j+1)+' / '+r.total+' · '+safe(q.topic)+'</p><h2>'+safe(q.q)+'</h2><div class="axgrid" id="axoptions"></div><div id="axfeedback" role="status"></div>')
 const box=$('#axoptions')
 for(const opt of mix(q.choices)){
 const button=document.createElement('button');button.textContent=opt;box.append(button)
 if(r.slot==='daily')button.dataset.letter='ABCD'[box.children.length-1]
 button.onclick=()=>{
 if(sending||button.disabled||r!==sessionRun||r.owner!==key||r.c!==p.c||blocked())return
 const fresh=stat(),latest=fresh.runs?.[r.slot]
 if(JSON.stringify(portable(fresh))!==JSON.stringify(portable(v)))return hub()
 if((latest&&(latest.id!==id||latest.answers.length!==j))||fresh.count>v.count||(r.slot==='daily'&&r.day!==studyDay()))return hub()
 const good=opt===q.a
 for(const el of box.children){el.disabled=true;if(el.textContent===q.a)el.classList.add('axgood')}
 if(!good)button.classList.add('axbad')
 v.theta=Math.max(-2.5,Math.min(2.5,v.theta+.48*(Number(good)-chance(v,id))))
 v.weak[q.t]=Math.max(0,Math.min(5,v.weak[q.t]+(good?-1:2)))
 v.count++;v.ok+=+good;if(good){today().good++;save()};r.hits+=+good;r.rows.push({...q,opt,correct:good})
 v.recent=[...(v.recent||[]),{t:q.t,good}].slice(-100)
 schedule(v,id,good)
 v.seen=[...v.seen,id].slice(-130);v.due=v.due.filter(x=>x!==id)
 if(!good)v.due=[...v.due,id].slice(-40)
 checkpoint(r,null);if(r.slot!=='daily')beep(good)
 $('#axfeedback').innerHTML='<div class="axentry '+(good?'axwin':'axtry')+'">'+face(buddy())+'<div><b>'+(good?'Ajoyib!':'Javob: '+safe(q.a))+'</b><p>'+safe(q.why)+'</p></div></div>'+(good?'':'<button id="axcoach" class="wide" onclick="Atlas.coach()">Ziyo AI bilan tahlil · Go / Premium</button><small>1 ta AI so‘rovi ishlatiladi. Savol va tanlagan javobingiz yuboriladi.</small><p id="axnote" role="status"></p>')+action(j+1===r.total?'Natija':'Davom etish →','ask()','primary wide')
 if(r.slot==='daily')dailyFeedback(r,j,q,good)
 const meter=main.querySelector('progress')
 if(meter)meter.value=j+1
 $('#axfeedback .primary')?.focus({preventScroll:true})
 $('#axfeedback').scrollIntoView({block:'nearest'})
 if(!good&&!r.test)lose()
 }
 }
}
function band(id){return id<1200?Math.floor(id/100):Math.floor((id-1200)/150)}
async function coach(){
 const r=sessionRun,row=r?.rows.at(-1),el=$('#axcoach')
 if(!el||!row||row.correct||r.owner!==key||r.c!==p.c||el.disabled)return
 el.disabled=true
 const note=$('#axnote')
 note.textContent='Ziyo tushuntirish tayyorlamoqda…'
 try{
 const message='O‘zbek tilida qisqa tushuntiring. Mavzu: '+row.topic+'. Savol: '+row.q+' Tanlovim: '+row.opt+'. To‘g‘ri javob: '+row.a+'. Izoh: '+row.why+'. Xatoni tushuntiring va mustaqil yechish uchun bitta o‘xshash misol bering.'
 const response=await fetch('/api/ziyo-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:[]}),signal:AbortSignal.timeout(55000)})
 const data=await response.json()
 if(!response.ok||!data.reply)throw Error(data.error||'Ziyo hozir javob bera olmadi.')
 note.textContent=data.reply
 }catch(e){note.textContent=e.message+' Savol izohini yuqorida ko‘rishingiz mumkin.';el.disabled=false}
}
function chance(v,id){
 const diff=p.c===2||p.c===4?(id%5)*.42+band(id)*.09-1.4:(id%5)*.12-.45
 return 1/(1+Math.exp(diff-v.theta))
}
function awards(){
 const o=get(),v=stat()
 const badges=[['Ilk qadam',v.count,1],['Bilimdon',v.ok,20],['Usta',v.ok,100],['Izchil',p.streak,3],['Marafon',p.streak,7],['Hikoyachi',o.stories||0,1],['Notiq',o.spoken||0,3],['Sinovchi',v.level?1:0,1],...([2,5,8].map(i=>['Orol '+(i+1),done(i)?1:0,1]))]
 page('Yutuqlar','<div class="axgrid">'+badges.map(([label,n,max])=>'<div class="axmedal">'+(n>=max?'🏅':'○')+' '+label+bar(Math.min(n,max),max)+'<small>'+Math.min(n,max)+' / '+max+'</small></div>').join('')+'</div><h2>Ustoz tanlang</h2><p>Inglizcha suhbat va hikoyalarda ovoz sur’ati va ohangi o‘zgaradi.</p><div class="axgrid pets">'+chars.map((name,i)=>action(face(i)+name+(i===buddy()?' ✓':''),'choose('+i+')')).join('')+'</div>')
}
function choose(i){put({...get(),buddy:i});awards();speak('Hello! I am '+chars[i]+'.')}
function speak(text,speed){
 const el=$('.axscene')||$('.pets')
 const tts=window.Capacitor?.Plugins?.TextToSpeech
 if(tts&&window.Capacitor.isNativePlatform()){
 el?.classList.add('axspeaking')
 tts.speak({text,lang:'en-US',rate:speed||.85+buddy()%4*.05,pitch:.9+Math.floor(buddy()/4)*.1}).catch(()=>{const o=$('#axstatus');if(o)o.textContent='Ovoz sintezi ishlamadi.'}).finally(()=>el?.classList.remove('axspeaking'))
 return
 }
 if(!window.speechSynthesis){const box=$('#axstatus');if(box)box.textContent='Ovoz sintezi mavjud emas.';return}
 speechSynthesis.cancel()
 const u=utter=new SpeechSynthesisUtterance(text),i=buddy(),voices=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang))
 u.lang='en-US';if(voices.length)u.voice=voices[i%voices.length]
 u.rate=speed||.80+i%4*.065;u.pitch=.84+Math.floor(i/4)*.16
 u.onstart=()=>el?.classList.add('axspeaking')
 u.onend=u.onerror=()=>{if(u===utter)el?.classList.remove('axspeaking')}
 speechSynthesis.speak(u)
}
function listen(fn){
 const out=$('#axstatus'),R=window.SpeechRecognition||window.webkitSpeechRecognition
 const native=window.Capacitor?.Plugins?.SpeechRecognition
 if(native&&window.Capacitor.isNativePlatform()){
 if(rec)return
 const session=rec={abort:()=>native.stop().catch(()=>{})}
 ;(async()=>{
 try{
 await window.Capacitor.Plugins.TextToSpeech?.stop()
 if(!(await native.available()).available)throw Error()
 if((await native.requestPermissions()).speechRecognition!=='granted'){out.textContent='Mikrofonga ruxsat berilmadi.';return}
 if(rec!==session||!out.isConnected)return
 out.textContent='Tinglayapman…'
 const r=await native.start({language:'en-US',maxResults:1,popup:true,partialResults:false})
 if(rec===session&&out.isConnected){out.textContent='';if(!r.matches?.[0])throw Error();fn(r.matches[0])}
 }catch{out.textContent='Nutq tanilmadi. Qayta urining.'}finally{if(rec===session)rec=null}
 })()
 return
 }
 if(!R){out.textContent='Nutqni tanish mavjud emas. Chrome yoki Safari brauzerini sinang.';return}
 if(rec)return
 const mic=rec=new R();mic.lang='en-US';mic.interimResults=false
 mic.onresult=e=>{out.textContent='';fn(e.results[0][0].transcript)}
 mic.onend=()=>{if(rec===mic){rec=null;if(out.textContent==='Tinglayapman…')out.textContent='Ovoz eshitilmadi. Qayta urining.'}}
 mic.onerror=()=>{if(rec===mic)rec=null;out.textContent='Ovoz aniqlanmadi. Mikrofon ruxsatini tekshiring yoki qayta urining.'}
 try{window.speechSynthesis?.cancel();mic.start();out.textContent='Tinglayapman…'}catch{mic.onerror();rec=null}
}
function alignWords(target,heard){
 const tokenize=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']+/g,' ').trim().split(/ +/).filter(Boolean).slice(0,90)
 const a=tokenize(target),b=tokenize(heard)
 const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]))
 let i=a.length,j=b.length
 const parts=[]
 while(i||j){
 if(i&&j&&d[i][j]===d[i-1][j-1]+Number(a[i-1]!==b[j-1]))parts.push({word:a[--i],heard:b[--j]})
 else if(i&&d[i][j]===d[i-1][j]+1)parts.push({word:a[--i],heard:''})
 else parts.push({word:'',heard:b[--j]})
 }
 return {parts:parts.reverse(),errors:d[a.length][b.length],total:a.length}
}
const hints={
 morning:'morning · /ˈmɔːrnɪŋ/ · Urg‘u birinchi bo‘g‘inda.',
 water:'water · /ˈwɔːtər/ · Birinchi bo‘g‘inni urg‘u bilan ayting.',
 football:'football · /ˈfʊtbɔːl/ · Birinchi unli qisqa.',
 station:'station · /ˈsteɪʃən/ · “tion” qismini “shən” deb ayting.',
 weather:'weather · /ˈweðər/ · “th” tovushida ovoz ishtirok etadi.',
 abroad:'abroad · /əˈbrɔːd/ · Urg‘u ikkinchi bo‘g‘inda.'
}
let lastLine=''
function pronounce(){
 const lines=['I read a book every morning','Can I have a glass of water','My favorite sport is football','We arrived at the station early','The weather is beautiful today','I would like to study abroad']
 const line=lastLine=mix(lines.filter(s=>s!==lastLine))[0]
 const focus=Object.keys(hints).find(k=>line.includes(k))
 page('Talaffuz mashqi','<div class="axscene">'+face(buddy())+'<b>'+line+'</b></div><p>'+hints[focus]+'</p><p>Gapni takrorlang. So‘zlar mosligi tekshiriladi. Bu fonetik baho emas. Nutqni tanish uchun qurilma internetdan foydalanishi mumkin.</p><button id="axplay">▶ Tinglash</button> <button id="axslow">Sekin</button> <button class="primary" id="axmic">Mikrofon</button><p id="axstatus" role="status"></p><div id="axwords"></div>'+action('Boshqa gap','pronounce()','wide'))
 $('#axplay').onclick=()=>speak(line)
 $('#axslow').onclick=()=>speak(line,.66)
 $('#axmic').onclick=()=>listen(text=>{
 const {parts,total,errors}=alignWords(line,text)
 const feedback=parts.map(({word,heard})=>'<button class="'+(word===heard?'axgood':'axbad')+'">'+safe(word||heard)+'</button>').join(' ')
 const missed=parts.filter(x=>x.word!==x.heard).map(x=>!x.word?'Ortiqcha: '+x.heard:!x.heard?'Tushib qoldi: '+x.word:'Eshitildi: '+x.heard+' → kerakli so‘z: '+x.word)
 $('#axwords').innerHTML='<p>Eshitildi: '+safe(text)+'</p>'+feedback+'<p>'+parts.filter(x=>x.word===x.heard).length+' / '+total+' so‘z mos. So‘zni bosib qayta tinglang.</p>'+missed.map(x=>'<p>'+safe(x)+'</p>').join('')
 $('#axwords').querySelectorAll('button').forEach(b=>b.onclick=()=>speak(b.textContent,.7))
 if(!errors){let o=get();put({...o,spoken:(o.spoken||0)+1})}
 })
}
function dialog(){
 const prompts=['What do you like to do after school?','How often do you do that?','Who do you usually spend time with?','What would you like to try next?']
 page('English · Oq Bo‘ri Live','<div class="axscene">'+face(buddy())+'<div><small>'+chars[buddy()]+' · English</small><h2 id="axline">'+prompts[0]+'</h2></div></div><p>Video oynasi ixtiyoriy. Kamera tasviri faqat qurilmada ko‘rinadi, saqlanmaydi va AIga uzatilmaydi. Mikrofon nutqingizni brauzer orqali matnga aylantiradi. Shaxsiy ma’lumot yozmang.</p>'+(identity!=='guest'&&life.plan!=='free'?'<label><input type="checkbox" id="axai"> Ziyo AI bilan suhbat · javob matni AI xizmatiga yuboriladi, har navbat 1 so‘rov.</label>':'<p>Amaliy suhbat · Ziyo AI javoblari Go va Premium hisoblarida.</p>')+'<video autoplay playsinline muted hidden id="axself"></video><p><button id="axplay">▶ Tinglash</button> <button id="axmic">🎙 Gapirish</button> <button id="axcamera">Kamerani yoqish</button></p><form id="axform"><input maxlength="220" id="axreply" placeholder="I enjoy playing football…" aria-label="Inglizcha javob" required><button class="primary">Yuborish</button></form><p id="axstatus" role="status"></p><div id="axchat"></div>'+action('Suhbatni tugatish','hub()','wide'))
 const current=call={turn:0,history:[]},line=$('#axline'),box=$('#axreply'),status=$('#axstatus'),form=$('#axform')
 $('#axcamera').onclick=async()=>{
 if(current.stream){cameraOff();return}
 const b=$('#axcamera');b.disabled=true
 try{
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240}},audio:false})
 if(call!==current||document.hidden||!b.isConnected){stream.getTracks().forEach(t=>t.stop());return}
 current.stream=stream
 const v=$('#axself');v.srcObject=stream;v.hidden=false;b.textContent='Kamerani o‘chirish'
 }catch{status.textContent='Kamera mavjud emas yoki ruxsat berilmadi. Ovoz bilan davom eting.'}
 finally{b.disabled=false}
 }
 $('#axplay').onclick=()=>speak(line.textContent)
 $('#axmic').onclick=()=>listen(text=>{box.value=text.slice(0,220);status.textContent='Matnni tekshirib, yuboring.'})
 form.onsubmit=async e=>{
 e.preventDefault()
 const answer=box.value.trim(),before=line.textContent
 if(!answer||current.busy||form.hidden)return
 current.busy=true;box.disabled=true;$('#axmic').disabled=true;form.querySelector('button').disabled=true
 const turn=++current.turn
 const usingAI=!!$("#axai")?.checked
 if($("#axai"))$("#axai").disabled=true
 let reply=prompts[turn]||'Well done! Try the next conversation tomorrow.'
 status.textContent=''
 if(usingAI){
 status.textContent='Ziyo javob tayyorlamoqda…'
 try{
 const message='English practice. Respond in simple English only, gently correct one mistake and ask one related follow-up. Maximum 35 words. Teacher: '+before.slice(0,420)+' Student: '+answer
 const res=await fetch('/api/ziyo-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:current.history}),signal:AbortSignal.timeout(35000)})
 const data=await res.json()
 if(!res.ok||!data.reply){status.textContent=data.error||'Ziyo javob bermadi.';throw Error()}
 reply=data.reply.slice(0,600);current.history=[...current.history,{question:message,reply}].slice(-3)
 status.textContent='Ziyo AI'
 }catch{if(!line.isConnected)return;if(status.textContent.includes('tayyorlamoqda'))status.textContent='AI javobi mavjud emas.';status.textContent+=' Tayyor suhbatga qaytildi.';$('#axai').checked=false}
 }
 if(call!==current||!line.isConnected)return
 current.busy=false;box.value='';box.disabled=false;$('#axmic').disabled=false;form.querySelector('button').disabled=false
 $('#axchat').insertAdjacentHTML('afterbegin','<p>'+safe(before)+'<br><b>'+safe(answer)+'</b></p>')
 line.textContent=reply;if(p.narrate!==false)speak(reply)
 if($('#axai'))$('#axai').disabled=false
 if(turn>=4&&(!usingAI||status.textContent!=='Ziyo AI')){form.hidden=true;$('#axmic').hidden=true;cameraOff();if($('#axai'))$('#axai').disabled=true;$('#axchat').insertAdjacentHTML('afterbegin',action('Qayta boshlash','dialog()','wide'))}
 }
 if(p.narrate!==false)speak(prompts[0])
}
const tales=[
 ['So‘nggi avtobus','🚌','The last bus leaves at six. It is five fifty now.','How much time do we have?','Ten minutes','Fifty minutes','We catch the bus. A passenger drops a ticket.','What should we do?','Give it back','Hide it','We get home on time.'],
 ['Yo‘qolgan kalit','🗝️','My key is under the blue chair.','Where should we look?','Under the chair','On the table','The key opens a box with three letters.','We read one. How many are left?','Two','Four','The last letter is a party invitation!'],
 ['Final','⚽','It is the final. Our team needs one goal to win.','Which player protects the goal?','The goalkeeper','The referee','The score is two to two. We score once.','What is the score now?','Three to two','Two to three','The crowd cheers. We win the cup!']
]
function stories(){page('Hikoya tanlang',tales.map(([title,icon],i)=>action(icon+' '+title,'scene('+i+',0)','wide')).join(''))}
function scene(i,j){
 const t=tales[i],k=2+j*4
 page(t[0],'<div class="axscene">'+face(buddy())+'<strong class="axprop">'+t[1]+'</strong><b>'+t[k]+'</b></div>'+bar(j+1,3)+(j===2?'<h2>Hikoya yakunlandi!</h2>'+action('Yana bir hikoya','stories()','primary wide'):'<h2>'+t[k+1]+'</h2>'+mix([t[k+2],t[k+3]]).map(a=>'<button class="wide axpick">'+a+'</button>').join('')+'<p id="axstatus" role="status"></p>')+'<button id="axplay">▶ Qayta tinglash</button>')
 if(j===2){const o=get();put({...o,stories:(o.stories||0)+1});party()}
 main.querySelectorAll('.axpick').forEach(b=>b.onclick=()=>{if(b.textContent===t[k+2])scene(i,j+1);else{$('#axstatus').textContent='Yana tinglab ko‘ring.';b.disabled=true;beep(false)}})
 $('#axplay').onclick=()=>speak(t[k]);if(p.narrate!==false)speak(t[k])
}
async function api(action,params={}){
 const res=await fetch('/api/atlas',{method:'POST',headers:{'content-type':'application/json','x-fox-account':identity},body:JSON.stringify({action,slot:activeSlot,...params}),signal:AbortSignal.timeout(18000)})
 if(!res.ok)throw Error('Serverga ulanib bo‘lmadi. Hisobingizni tekshiring.')
 return res.json()
}
const tier=n=>['Bronza','Kumush','Oltin','Safir','Olmos'][[12,30,60,100].filter(x=>n>=x).length]
async function social(){
 const codes=get().codes||[]
 page('Haftalik liga','<p>Dushanba 00:00 dan boshlab · Toshkent vaqti. Har mavzuda eng yaxshi natija olinadi. Oxirgi ikki haftadagi 1 000 tagacha asosiy dars natijasi hisoblanadi.</p><div id="axliga" role="status">Hisoblanmoqda…</div>'+btn('🏆 Umumiy reyting','boardFox()')+btn('Do‘stlar bilan bellashuv','battle()'))
 const el=$('#axliga')
 const monday=day()-((day()+3)%7)
 let stats=[[0,0]],mine
 for(let j=0;j<14;j++)stats[0][Math.floor(j/7)]+=p.days[monday+6-j]?.good||0
 if(identity!=='guest'){
 try{({stats,mine}=await api('league',{codes}))}catch{el.textContent='Reytingni olish imkoni bo‘lmadi.';return}
 }
 if(!el.isConnected)return
 const [score,prior]=stats[0],team=stats.reduce((a,x)=>a+x[0],0)
 el.innerHTML='<div class="axscene">'+face(buddy())+'<div><small>O‘tgan hafta · '+tier(prior)+'</small><h2>'+tier(score)+' · '+score+'</h2><small>12 Kumush · 30 Oltin · 60 Safir · 100 Olmos</small></div></div>'+(mine?
 '<h2>Jamoa maqsadi · '+team+' / 50</h2>'+bar(Math.min(50,team),50)+'<p>'+(team>=50?'🏅 Maqsad bajarildi!':'Hafta oxirigacha birga 50 ta to‘g‘ri javob to‘plang.')+'</p><p>Kodingizni faqat tanishlarga bering. Kod orqali haftalik ballarni ko‘rish mumkin. Ro‘yxat shu qurilmada saqlanadi.</p><code>'+safe(mine)+'</code>'+codes.map((c,i)=>'<div class="row"><b>Do‘st · '+safe(c.slice(-4))+' · '+stats[i+1][0]+'</b>'+action('Olib tashlash','remove('+i+')','mini')+'</div>').join('')+'<form id="axadd"><input id="axcode" maxlength="16" placeholder="Do‘st kodi" aria-label="Do‘st kodi"><button>Qo‘shish</button></form><p id="axmsg"></p>':'<p>Mehmon ligasi qurilmadagi to‘g‘ri javoblarni hisoblaydi. Do‘stlar uchun <a href="/?login=1">hisobga kiring</a>.</p>')
 if(mine)$('#axadd').onsubmit=e=>{
 e.preventDefault();const code=$('#axcode').value.trim()
 if(!/^[-_a-zA-Z0-9]{16}$/.test(code)||code===mine||codes.includes(code)||codes.length>=12){$('#axmsg').textContent='16 belgili yangi kod kiriting. Eng ko‘pi 12 ta.';return}
 put({...get(),codes:[...codes,code]});social()
 }
}
function remove(i){put({...get(),codes:get().codes.filter((_,j)=>i!==j)});social()}
async function mobile(){
 page('Telefon va eslatma','<h2>Exam AI ilovasi</h2><p>Exam AI’ni bosh ekrandan oching va oflayn mashq qiling.</p><button id="axinstall">O‘rnatish</button><p id="axready"></p><a class="btn wide" href="/atlas-offline.html">Oflayn mashqlarga o‘tish</a><h2>Kunlik eslatma</h2><p>Toshkent vaqti. Bir hisobga bitta qurilma. iPhone’da bosh ekrandagi ilovadan foydalaning.</p>'+(identity==='guest'?'<a href="/?login=1">Bildirishnomalar uchun hisobga kiring</a>':'<input type="time" id="axtime" aria-label="Vaqt" value="18:00"><button id="axpush">Yoqish</button> <button id="axoff">O‘chirish</button>')+'<p id="axstatus" role="status"></p>')
 const out=$('#axstatus'),info=$('#axready')
 if(window.ExamInstall){
 $('#axinstall').onclick=window.ExamInstall.start
 window.ExamInstall.sync()
 }else{
 $('#axinstall').onclick=()=>{info.textContent='Safari: Ulashish → Bosh ekranga qo‘shish. Chrome yoki Edge: menyu → Ilovani o‘rnatish.'}
 }
 if($('#axpush')){
 const on=$('#axpush'),off=$('#axoff'),clock=$('#axtime')
 const busy=v=>{on.disabled=off.disabled=clock.disabled=v}
 busy(true)
 api('status').then(({time})=>{if(time){clock.value=time;out.textContent='Faol eslatma · '+time}else out.textContent='Eslatma o‘chirilgan.'}).catch(()=>{out.textContent='Eslatma holatini olib bo‘lmadi.'}).finally(()=>busy(false))
 on.onclick=async()=>{
 const time=$('#axtime').value
 if(!time||!('Notification'in window)||!('PushManager'in window)||!navigator.serviceWorker?.controller){out.textContent='Vaqtni tanlang. Xizmat tayyor bo‘lmasa ilovani qayta oching.';return}
 try{
 busy(true)
 if(await Notification.requestPermission()!=='granted'){out.textContent='Bildirishnomaga ruxsat berilmadi.';return}
 const {pub}=await api('key'),reg=await navigator.serviceWorker.ready
 const decoded=Uint8Array.from(atob(pub.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(pub.length/4)*4,'=')),x=>x.charCodeAt(0))
 let sub=await reg.pushManager.getSubscription()
 if(sub?.options?.applicationServerKey&&new Uint8Array(sub.options.applicationServerKey).some((x,k)=>decoded[k]!==x)){await sub.unsubscribe();sub=null}
 sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decoded})
 await api('remind',{time,endpoint:sub.endpoint})
 out.textContent='Kunlik eslatma saqlandi · '+time
 }catch{out.textContent='Eslatma saqlanmadi. Brauzer va tarmoqni tekshiring.'}finally{busy(false)}
 }
 off.onclick=async()=>{busy(true);try{await api('remind',{time:null});out.textContent='Eslatma o‘chirildi.'}catch{out.textContent='O‘chirilmadi. Qayta urinib ko‘ring.'}finally{busy(false)}}
 }
 try{info.textContent=(await caches.match('/atlas-offline.html'))?'✓ Oflayn mashqlar saqlandi':'Oflayn nusxa hali tayyor emas.'}catch{info.textContent='Oflayn xotira mavjud emas.'}
}
return {focusPanel,focusPlan,hub,wolfChat,dailyHero,dailyCard,toggleDaily,readDaily,tune,onlyErrors,syncAcademy,mentor,startPlan,simulation,renderSim,flagQuestion,findQuestion,jump,finishSim,examReview,advice,daily,dailyResult,certificate,lesson,revision,entry,map,report,coach,begin,ask,awards,choose,pronounce,dialog,stories,scene,social,remove,mobile,cancel,face,buddy}
})()


