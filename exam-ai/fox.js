'use strict'
const $=s=>document.querySelector(s),main=$('main'),fox=$('#mascot').innerHTML
let key='examFox.v1',day=()=>Math.floor((Date.now()+18000000)/86400000)
let p={c:0,xp:0,gems:0,done:{},errors:{},days:{},sound:true,goal:30,freeze:0,streak:0,avatar:'🦊'}
let course,tab=0,quiz,timer,room,epoch=0,audio
const leagues='Bronza Kumush Oltin Safir Yoqut Zumrad Ametist Marvarid Obsidian Olmos'.split(' ')
const today=()=>p.days[day()]||={xp:0,n:0,good:0,perfect:0}
const unitKey=i=>p.c+'-'+i,done=i=>p.done[unitKey(i)],next=()=>course.units.findIndex((_,i)=>!done(i))
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function save(){
 scheduleCloud()
 course=courses[p.c]
 if(p.last&&day()-p.last>1+p.freeze)p.streak=0
 $('#theme')?.setAttribute('aria-pressed',String(p.night!==false))
 document.body.classList.toggle('night',p.night!==false)
 $('.stats').innerHTML='<span title="Ketma-ket kunlar"><i class="statFire" aria-hidden="true"></i> '+p.streak+'</span><span title="Tajriba ballari"><i class="statXP" aria-hidden="true"></i> '+p.xp+'</span><span title="Yulduzlar">★ '+p.gems+'</span>'
 try{localStorage.setItem(key,JSON.stringify(p))}catch{$('.stats').title='Saqlash imkonsiz'}
}
$('#theme').onclick=()=>{p.night=p.night===false;try{localStorage.setItem('exam-theme',p.night?'dark':'light')}catch{}save()}
function beep(good){
 if(!p.sound||!window.AudioContext)return
 try{audio??=new AudioContext()
 ;(good?[523,659,784]:[290,230]).forEach((f,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.085;o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.21)})}catch{}
}
function party(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<35;i++){let b=document.createElement('i');b.className='spark';b.style.cssText='width:8px;height:15px;background:'+['#ffbc19','#27d3ae','#a68aff','#ff7494'][i%4]+';left:'+Math.random()*98+'%;animation-delay:'+Math.random()*.45+'s';document.body.append(b);setTimeout(()=>b.remove(),2200)}}
const btn=(label,action,cls='wide')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>'
const bar=(v,m)=>'<progress value="'+v+'" max="'+m+'"></progress>'
const back=()=>btn('← Ortga','go(tab)','mini')
const select=()=>'<select aria-label="Fan" onchange="p.c=+this.value;save();go(tab)">'+courses.map((c,i)=>'<option value="'+i+'" '+(i===p.c?'selected':'')+'>'+c.icon+' · '+c.name+'</option>').join('')+'</select>'
function view(s){atTabRoot=false;swipeStart=null;main.querySelector(".fxspot")?.cleanup?.();main.innerHTML=s;paint();if(typeof Olmos!=='undefined')Olmos.decorate();$('.studyViewport')?.scrollTo?.(0,0);scrollTo(0,0)}
let islandLesson=false
function leaveLesson(){
 if(islandLesson){islandLesson=false;Atlas.map();return}
 go(tab)
}
function go(n){
 islandLesson=false
 Atlas.cancel()
 epoch++;clearInterval(timer);window.foxSpeech?.stop();window.speechSynthesis?.cancel();quiz=null;room=null;tab=n;save()
 $('nav').innerHTML=['Bosh sahifa','Mashq','Bellashuv','Vazifalar','Profil'].map((title,i)=>btn(gIcon(['home','book','cup','target','user'][i])+'<span>'+(i===0?'Bosh<span class="navLong"> sahifa</span>':title)+'</span>','go('+i+')',i===n?'on':'')).join('')
 $('nav .on').setAttribute('aria-current','page')
 ;[welcome,practice,battle,quests,profile][n]()
 atTabRoot=true
}
function tasks(){
 let d=today()
 return [[p.goal+' XP yig‘ing',d.xp,p.goal],['2 ta dars tugating',d.n,2],['10 ta to‘g‘ri javob',d.good,10]].map(([s,v,m])=>'<div class="row"><small>'+s+'</small><b>'+(v>=m?'✅':v+'/'+m)+'</b></div>'+bar(v,m)).join('<br>')
}
function home(){
 islandLesson=false
 tab=0;
 let n=next(),i=n<0?course.units.length-1:n
 view(`<div class="grid"><div><div class="hero">${fox}<small>OQ BO‘RI • ${course.icon}</small><h1>${n<0?'Kursni tugatdingiz!':p.xp?'Yana bir qadam!':'Salom, men Oq Bo‘riman!'}</h1><p>${n<0?'Endi aralash sinovga tayyormisiz?':course.units[i].title+' · 6 savol'}</p>${btn(n<0?'Sinovni boshlash →':p.xp?'Davom etish →':'Boshlash →',n<0?'start(-1)':!p.xp?'onboarding()':'start('+i+')','')}</div>
 <section class="card"><div class="row">${select()}<small>${n<0?course.units.length:n} / ${course.units.length} mavzu</small></div>${bar(n<0?course.units.length:n,course.units.length)}
 <div class="path"><svg viewBox="0 0 100 1008" preserveAspectRatio="none"><path d="M12 0 C12 56 35 56 35 112 S12 168 12 224 S35 280 35 336 S12 392 12 448 S35 504 35 560 S12 616 12 672 S35 728 35 784 S12 840 12 896 S35 952 35 1008" fill="none" stroke="var(--edge)" stroke-width="8" vector-effect="non-scaling-stroke" stroke-dasharray="4 10" stroke-linecap="round"/></svg>
 ${course.units.map((u,j)=>`<div class="station" style="--x:${j%2?35:12}%"><button aria-label="${u.title}" ${done(j)||j===n?'onclick="start('+j+')"':'disabled'} class="${done(j)?'done':j===n?'now':''}">${done(j)===6?'👑':done(j)?'✓':j===n?'▶':'🔒'}</button><span><small>${String(j+1).padStart(2,'0')} · ${done(j)===-1?'SINOV':done(j)?done(j)+'/6':j===n?'BOSHLASH':'YOPIQ'}</small>${u.title}</span></div>`).join('')}</div>
 ${n<0?btn('🏅 Kurs guvohnomasi','certificate()','wide primary'):'<p>Keyingi mavzuni ochish uchun 6 tadan kamida 4 ta to‘g‘ri javob bering.</p>'}</section></div>
 <aside><div class="card"><h2>🐺 Oq Bo‘ri</h2><p>3 ta xatodan keyin jonlar 1 soatda tiklanadi. Go va Premiumda jonlar cheksiz.</p>${foxControl()}</div><div class="card"><h2>🎯 Bugungi vazifalar</h2>${tasks()}${btn('Mukofotlar →','go(3)')}</div><div class="card"><h2>⚔️ Do‘st bilan duel</h2><p>Bir xil 6 savol. Kim ko‘proq to‘g‘ri topadi?</p>${btn('Bellashuvga kirish','go(2)','wide primary')}</div><div class="card"><h2>🤖 Ziyo</h2><p>Qiyin mavzuni birga tahlil qiling.</p><a href="/?ziyo=1">AI ustozga savol berish ↗</a></div></aside></div>`)
}
function errors(){return course.units.flatMap(u=>u.rows).filter(r=>p.errors[unitKey(r.id)])}
// Section art shares the same four frames across the learning center.
function scene(kind,title,subtitle,extra=''){
 const name={work:'Mashq',play:'Bellashuv',gift:'Vazifalar',me:'Profil'}[kind]
 const icon={work:'book',play:'cup',gift:'target',me:'user'}[kind]
 return `<section class="card panorama ${kind}"><div class="sceneCopy"><span class="sceneLabel">${gIcon(icon)}${name}</span><h1>${title}</h1><p>${subtitle}</p>${extra}</div><div class="orbitArt" aria-hidden="true"><i></i><i></i><i></i></div><div aria-hidden="true" class="sceneWolf"></div></section>`
}
function modeGrid(items){
 return '<div class="modeGrid">'+items.map(([icon,title,description,action])=>{
 const inside='<span class="modeSymbol">'+gIcon(icon)+'</span><span><b>'+title+'</b><small>'+description+'</small></span>'+gIcon(action.startsWith('/')?'up':'arrow')
 return action.startsWith('/')?'<a class="mode" href="'+action+'">'+inside+'</a>':btn(inside,action,'mode')
 }).join('')+'</div>'
}
function practice(){
 const dueNow=courses.reduce((sum,_,i)=>sum+due(i).length,0)
 const modes=[
 ['pairs','Juftini toping','Mos javoblarni ulang','matchPairs()'],
 ['clock','Tezkor sinov','60 soniya','start(-3)'],
 ['cup','Aralash sinov','12 ta savol','start(-1)'],
 ['retry','Xatolarim',errors().length+' ta savol','start(-2)']]
 const skills=[
 ['sound','Tinglash','To‘g‘ri tarjimani toping','start(-4)'],
 ['pen','Yozish','Tarjimani yozing','start(-5)'],
 ['pairs','Gap tuzish','So‘zlarni tartiblang','start(-6)'],
 ['mic','Talaffuz','Ovoz bilan mashq','voice()'],
 ['book','Audio hikoya','Tinglang va tushuning','story()']]
 view(`<div class="scene work">
 ${scene('work','Mashq maydoni',dueNow?'Bugun '+dueNow+' ta savolni takrorlash vaqti.':'Fanni tanlang va mashqni boshlang.',select())}
 <div class="gTitle"><h2>${course.name}</h2>${btn(gIcon('retry')+' Takrorlash rejasi','reviewCenter()','mini')}</div>
 ${Atlas.dailyCard()}
 ${modeGrid(modes)}
 ${course.lang?'<h2>Til ko‘nikmalari</h2>'+modeGrid(skills):''}
 <h2>Imtihonga tayyorgarlik</h2>${modeGrid([['cap','Imtihon sinovlari','Vaqt bilan ishlash','/?mock=1'],['bulb','Ziyo AI','Savol berish','Atlas.wolfChat()']])}
 ${Atlas.entry()}</div>`)
}
function battle(){
 view(`<div class="scene play">
 ${scene('play','Do‘stlar bellashuvi','2–8 ishtirokchi<br>6 savol · 10 daqiqa')}
 <div class="sceneCols">
 <section class="card partyBox"><h2>${gIcon('group')} Yangi xona</h2><p>Fanni tanlang va xona kodini do‘stlaringizga ulashing.</p>${select()}${btn('Xona yaratish '+gIcon('arrow'),'enter(true)','primary wide')}</section>
 <section class="card partyBox"><h2>${gIcon('key')} Xonaga kirish</h2><p>Do‘stingiz yuborgan kodni kiriting.</p><input id="code" maxlength="8" placeholder="Xona kodi" aria-label="Xona kodi" autocapitalize="characters" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter')enter(false)">${btn('Kod bilan kirish '+gIcon('arrow'),'enter(false)','wide')}</section>
 </div><p class="roomStatus" id="status" role="status"></p>
 ${modeGrid([['game','Ikki kishi bir qurilmada','Navbat bilan javob bering','localGame()']])}
 <p class="sceneNote">Natijalar xona ishtirokchilariga ko‘rinadi. Sahifani yopsangiz yoki server yangilansa, bellashuv uzilishi mumkin.</p></div>`)
}
function quests(){
 const d=today(),count=Number(d.xp>=p.goal)+Number(d.good>=10)+Number(d.n>=2),ready=count===3
 view(`<div class="scene gift">
 ${scene('gift','Kunlik vazifalar',d.claim?'Bugungi mukofotni oldingiz!':ready?'20 ta yulduz sizni kutmoqda!':'Uchala vazifani bajaring va 20 ta yulduz oling.', '<span class="sceneBadge">'+gIcon('target')+count+' / 3 bajarildi</span>')}
 <div class="sceneCols"><section class="card mission"><h2>${gIcon('target')} Bugungi reja</h2>${tasks()}${d.claim?'<p class="sceneNote">Mukofot olindi ✓</p>':ready?btn('★ 20 yulduz olish','claim()','primary wide'):btn('Mashqni boshlash '+gIcon('arrow'),'go(1)','primary wide')}</section>
 <section class="card shop"><a class="gemEntry" href="/#olmos">◆ Olmos do‘koni <span>Go · 1 500 ◆</span></a><div class="row"><h2>Yulduzlar</h2><b class="balance">★ ${p.gems}</b></div>
 ${p.freeze?'<p>Bir kunlik himoya faol ✓</p>':btn(gIcon('shield')+' Seriyani saqlash · 30 ★','buy(30)')}
 ${p.boost?'<p>Keyingi darsda 2× XP faol ✓</p>':btn(gIcon('bolt')+' Keyingi darsda 2× XP · 15 ★','buy(15)')}<p id="note" role="status"></p>
 <small>Eski olmoslaringiz yulduz sifatida saqlandi. Ularni himoya, 2× XP va avatarlar uchun sarflang.</small></section></div>
 <section class="card closet">${wardrobe()}</section></div>`)
}
function profile(){
 const rank=leagues[Math.min(9,Math.floor(p.xp/250))]
 view(`<div class="scene me">
 ${scene('me',label(),rank+' · '+p.xp+' XP · '+p.streak+' kun ketma-ket',btn(safe(currentFace())+' Profilni tanlash','profiles()','switchProfile'))}
 <a class="gemEntry" href="/#olmos">◆ Olmos do‘koni <span data-gem-balance>Go · 1 500 ◆</span></a>
 <div class="sceneCols"><section class="card levels"><h2>${gIcon('cup')} ${rank}</h2>${bar(p.xp>=2250?250:p.xp%250,250)}<p>${p.xp>=2250?'Eng yuqori unvon':'Keyingi unvongacha '+(250-p.xp%250)+' XP'}</p>
 ${courses.map((c,i)=>'<div class="row"><b>'+c.name+'</b><small>'+c.units.filter((_,j)=>p.done[i+'-'+j]).length+' / '+c.units.length+'</small></div>').join('')}
 ${btn('Dars natijalari '+gIcon('arrow'),'reportFox()','primary wide')}</section>
 <section class="card insights">${trend()}</section></div>
 ${modeGrid([['user',identity==='guest'?'Google orqali kirish':'Hisobni boshqarish',identity==='guest'?'Natijalarni saqlash':'Hisob sozlamalari','/?login=1'],['gem','Go va Premium',life.plan==='free'?'Tariflarni ko‘rish':life.plan.toUpperCase()+' · Faol','/?plans=1']])}
 <section class="card preferences"><h2>Sozlamalar</h2>
 <div class="row"><label>Kunlik maqsad <select onchange="p.goal=+this.value;save()">${[10,30,50,70,100,150].map(v=>'<option '+(p.goal===v?'selected':'')+' value="'+v+'">'+v+' XP</option>').join('')}</select></label>
 <div class="faces" role="group" aria-label="Avatar">${['🐺','🐼','🦁','🐣'].map((v,i)=>btn(v,'avatar('+i+')','mini'+(currentFace()===v?' on':''))).join('')}</div></div>
 <div class="sceneCols">${btn('Ovoz effektlari: '+(p.sound?'yoqilgan':'o‘chiq'),'p.sound=!p.sound;go(4)')}${foxControl()}</div><small data-voice-status></small>
 <p>${identity==='guest'?'Mehmon natijalari shu brauzerda saqlanadi.':'Google hisobidagi profillar qurilmalar orasida sinxronlanadi.'} Umumiy qurilmada mashqdan so‘ng hisobdan chiqing.</p>
 <details><summary>Ovoz haqida</summary>Ovoz TTS v1 · Birinchi tinglashda 21 MB va ijro moduli yuklanadi. <a href="https://huggingface.co/ali10x/ovoz-tts-v1">OvozAI</a> · <a href="/voice/LICENSE">Apache 2.0</a></details></section>
 ${foxTools()}<a class="btn wide" href="/?hub=1">Exam AI bosh sahifasi</a></div>`)
}
function say(q){window.foxSpeech?.stop();if(!window.speechSynthesis)return; speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(q);a.lang=course.lang;a.rate=.85;speechSynthesis.speak(a)}
function voice(){if(blocked())return;let r=mix(course.units[2].rows)[0]
 view('<div class="card center">'+back()+fox+'<h2>'+r.q+'</h2><p>'+r.a+'</p><button id="play">🔊 Tinglash</button><button id="mic" class="primary wide">🎙 Gapirish</button><p id="heard" role="status"></p>'+btn('Keyingi ibora','voice()')+'</div>')
 $('#play').onclick=()=>say(r.q)
 let Rec=window.SpeechRecognition||window.webkitSpeechRecognition,out=$('#heard')
 $('#mic').onclick=()=>{if(!Rec){out.textContent='Brauzeringiz nutqni tanimaydi. Iborani tinglab, takrorlang.';return}
 let rec=new Rec();rec.lang=course.lang;rec.onresult=e=>{let t=e.results[0][0].transcript;out.textContent=(norm(t)===norm(r.q)?'✅ Mos keldi. ':'Qayta urinib ko‘ring. ')+t};rec.onerror=()=>out.textContent='Nutq aniqlanmadi. Mikrofon ruxsatini tekshiring.';out.textContent='Tinglayapman…';rec.start()}
}
const norm=t=>t.toLowerCase().trim().replace(/[‘’`ʻ]/g,"'").replace(/[.?!,]/g,'').replace(/\s+/g,' ')
function start(mode,list,groupToken){
 if(main.querySelector('.axsea'))islandLesson=true
 if(blocked())return
 if(mode>=0&&paused(p.c,mode)){resumeFox(p.c,mode,groupToken);return}
 talk("Boshladik! Har bir savolni diqqat bilan o‘qing.")
 if(mode===-7)list=course.units.slice(0,4).flatMap(u=>mix(u.rows).slice(0,3))
 let all=course.units.flatMap(u=>u.rows),rows=list||mix(mode>=0?course.units[mode].rows:mode===-2?errors():mode===-6?all.filter(r=>r.q.includes(" ")):all).slice(0,mode===-1?12:6)
 if(!rows.length){view('<div class="card center">'+fox+'<h2>Hozircha xato yo‘q!</h2>'+back()+'</div>');return}
 activity=Date.now();quiz={answers:[],classToken:groupToken,mode,rows,i:0,score:0,wrong:[],end:Date.now()+60000}
 if(mode===-3)timer=setInterval(()=>{if(sending)return;if(Date.now()>=quiz.end)finish();else if($('#clock'))$('#clock').textContent=Math.ceil((quiz.end-Date.now())/1000)+' s'},250)
 question()
}
function question(){
 if(blocked())return
 let {mode,rows,i}=quiz,r=rows[i],u=course.units[Math.floor(r.id/6)],listen=mode===-4&&window.speechSynthesis,build=mode===-6,write=mode===-5
 quiz.lock=false
 let opts=mix([r.a,...mix([...new Set(u.rows.map(x=>x.a))].filter(a=>a!==r.a)).slice(0,3)])
 view(`<section class="card center exercise"><div class="row"><button class="mini closeLesson" aria-label="Mashqdan chiqish" onclick="leaveLesson()">✕</button><b>${i+1} / ${rows.length}</b><b id="clock">${mode===-3?Math.ceil((quiz.end-Date.now())/1000)+' s':'✓ '+quiz.score}</b></div>${bar(i,rows.length)}<p>${write?'Tarjimani yozing':build?'So‘zlarni tartiblang':listen?'Tinglang va tarjimani toping':u.title}</p><h1>${listen?'🎧':build||write?r.a:r.q}</h1>${course.lang&&!build&&!write?'<button id="say" class="mini">🔊 Tinglash</button>':''}<div id="choices"></div><div id="feedback" role="status"></div></section>`)
 if($('#say')){$('#say').onclick=()=>say(r.q);if(listen){say(r.q);$('#say').insertAdjacentHTML('afterend','<details><summary>Matnni ko‘rish</summary>'+r.q+'</details>')}}
 let box=$('#choices')
 if(build||write){
 box.innerHTML='<input class="wide" aria-label="Javob" autocomplete="off" '+(build?'readonly':'')+'><div id="words"></div><button class="primary wide" id="check">Tekshirish</button>'
 let input=box.querySelector('input')
 if(build){mix(r.q.split(' ')).forEach(w=>{let b=document.createElement('button');b.textContent=w;b.onclick=()=>{input.value=(input.value+' '+w).trim();b.disabled=true};$('#words').append(b)});$('#words').insertAdjacentHTML('beforeend',btn('↺','question()','mini'))}
 $('#check').onclick=()=>{if(input.value.trim())answer(norm(input.value)===norm(r.q),r.q,input.value.trim())}
 input.onkeydown=e=>{if(e.key==='Enter')$('#check').click()}
 }else opts.forEach((v,j)=>{let b=document.createElement('button');b.className='answer';const letter=document.createElement('span');letter.className='choiceKey';letter.textContent='ABCD'[j];b.append(letter,document.createTextNode(v));b.onclick=()=>{box.querySelectorAll('button').forEach((x,k)=>{if(opts[k]===r.a)x.classList.add('yes')});if(v!==r.a)b.classList.add('no');answer(v===r.a,r.a,v)};box.append(b)})
}
function answer(ok,correct,attemptText){
 if(!quiz||quiz.lock||sending)return
 quiz.lock=true
 let r=quiz.rows[quiz.i]
 quiz.answers[r.id%6]=ok?r.a:null
 document.querySelectorAll('#choices button,#choices input').forEach(x=>x.disabled=true)
 if(ok){quiz.score++;(quiz.passed??=[]).push(r.id);delete p.errors[unitKey(r.id)]}else{quiz.wrong.push({...r,attemptText});p.errors[unitKey(r.id)]=true}
 rememberAttempt(r,ok);checkpoint();save();beep(ok);talk(ok?"Ajoyib! To‘g‘ri javob.":"Javobni ko‘rib chiqamiz. "+r.why);if(!ok)lose()
 $('#feedback').innerHTML='<div class="feedback '+(ok?'yes':'no')+'"><b>'+(ok?'Ajoyib!':'Javob: '+correct)+'</b><br>'+r.why+'</div>'+btn(quiz.i+1===quiz.rows.length?'Natija':'Davom etish →','advance()','primary wide')
 $('#feedback').append?.(coachPanel(r,ok))
 $('#feedback').insertAdjacentHTML('afterbegin','<div class="axentry '+(ok?'axwin':'axtry')+'">'+responseFace(ok)+'<b>'+(ok?'Barakalla!':'Birga tahlil qilamiz')+'</b></div>')
 $('#feedback').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function advance(){if(sending||!quiz?.lock)return;if(++quiz.i===quiz.rows.length)finish();else question()}
function mistakeReview(wrong,mode){
 if(!wrong.length)return ''
 const reverse=mode===-5||mode===-6
 return '<section style="text-align:left;overflow-wrap:anywhere"><h2>Xatolar tahlili · '+wrong.length+'</h2><p>Avval o‘zingiz javob berib ko‘ring. Keyin javobni ochib, solishtiring.</p>'+wrong.map((r,i)=>
 '<article style="border-top:1px solid currentColor;padding:14px 0"><b>'+(i+1)+'. '+safe(reverse?r.a:r.q)+'</b>'+
 (r.attemptText!=null?'<p>Sizning javobingiz: <s>'+safe(r.attemptText)+'</s></p>':'')+
 '<details><summary style="cursor:pointer;padding:12px 0;font-weight:700">Javob va izoh</summary><div class="feedback yes">To‘g‘ri javob: <b>'+safe(reverse?r.q:r.a)+'</b></div>'+
 (r.why?'<p>'+safe(r.why)+'</p>':'')+'</details></article>').join('')+'</section>'
}
function finish(){
 if(blocked())return
 clearInterval(timer)
 let {score,rows,mode,wrong,answers,classToken,passed=[]}=quiz;quiz=null
 if(mode>=0){try{localStorage.removeItem(key+'.pause.'+p.c+'.'+mode)}catch{}}
 if(mode===-7)for(let j=0;j<4;j++){
 if(passed.filter(id=>Math.floor(id/6)===j).length<3)break
 if(!done(j))p.done[unitKey(j)]=-1
 }
 let d=today(),xp=score*(p.boost?20:10),perfect=score===rows.length
 if(score){if(p.last!==day()){if(p.streak&&day()-p.last===2)p.freeze=0;p.streak++;p.last=day()}
 p.boost=false;p.xp+=xp;d.xp+=xp;d.good+=score;d.n++;if(perfect){d.perfect++;p.gems+=5;party()}p.gems+=score}
 if(mode>=0&&score>=4)p.done[unitKey(mode)]=Math.max(done(mode)||0,score)
 const record={slot:activeSlot,c:p.c,u:mode,score,date:new Date().toISOString()}
 if(mode>=0)p.logs=[record,...(p.logs||[])].slice(0,50)
 const percent=Math.round(score/rows.length*100)
 const summary=(p.alias?p.alias+', ':'')+rows.length+' ta savoldan '+score+' tasi to‘g‘ri. Natija '+percent+' foiz. '+xp+' ball oldingiz.'
 save()
 view(`<div class="card center">${fox}<h1>${perfect?'Mukammal!':mode>=0&&score<4?'Yana bir urinib ko‘ramiz!':'Mashq tugadi!'}</h1>${scoreDial(score,rows.length)}<p>⚡ +${xp} XP · ★ +${score+(perfect?5:0)} · 🔥 ${p.streak} kun</p>${mistakeReview(wrong,mode)}${btn('🔊 Natijani tinglash','repeatScore()')}<p id="saved"></p><p>${safe(nextReview())}</p><div class="tag">Bugun · ${Math.floor((d.seconds||0)/60)} / ${p.minutes||10} daqiqa ${bar(d.seconds||0,(p.minutes||10)*60)}</div>${mode>=0&&score>=4&&next()>=0?btn('Keyingi dars →','start(next())','primary wide'):''}${btn('Xaritaga qaytish',islandLesson?'leaveLesson()':'home()','wide')}${mode===-8?btn('Takrorlash rejasi','reviewCenter()'):mode!==-2||errors().length?btn('Takrorlash','start('+mode+')'):''}${next()<0?btn('Guvohnoma','certificate()'):''}</div>`)
 if(classToken)offerSubmission(classToken,p.c,mode,answers)
 lastSummary=summary;talk(summary)
 const mascot=main.querySelector?.('.fox')
 if(mascot){
  mascot.classList.add(perfect?'champion':score*2<rows.length?'thinking':'proud')
  if(!perfect&&score*2<rows.length)mascot.querySelector('.mouth').innerHTML='<path d="M46 80 Q56 72 66 80" fill="none" stroke="#243052" stroke-width="3" stroke-linecap="round"/>'
  if(perfect)mascot.insertAdjacentHTML('beforeend','<path d="M79 32L74 9L90 20L100 2L110 20L126 9L121 32Z" fill="#ffdd55" stroke="#e88d21" stroke-width="3"/>')
 }
 if(mode>=0){
  $('#saved').textContent=identity==='guest'?'Shu qurilmada saqlandi':'Saqlanmoqda…'
  if(identity!=='guest')uploadResult({...record,answers})
 }
}
let lastSummary=''
function repeatScore(){talk(lastSummary,true)}
function buy(cost){if(p.gems<cost){$('#note').textContent='Yana '+(cost-p.gems)+' ta yulduz kerak.';return}p.gems-=cost;if(cost===30)p.freeze=1;else p.boost=true;go(3)}
function claim(){let d=today();if(!d.claim&&d.xp>=p.goal&&d.good>=10&&d.n>=2){d.claim=true;p.gems+=20;party();go(3)}}
function avatar(i){const a=looks();delete a.active;try{localStorage.setItem(skinKey(),JSON.stringify(a))}catch{}p.avatar=['🦊','🐼','🦁','🐣'][i];go(4)}
function certificate(){if(next()>=0)return
 view('<div class="card center" style="border:6px double var(--main)">'+fox+'<h1>Exam AI Learn</h1><h2>Kursni tugatish guvohnomasi</h2><input placeholder="Ismingiz" aria-label="Ismingiz"><h2>'+course.name+'</h2><p>10 ta mavzu yakunlandi. To‘liq ball olingan mavzular: '+course.units.filter((u,i)=>done(i)===6).length+' / 10</p><p>'+new Date().toLocaleDateString()+' · Shaxsiy mashq natijasi. Rasmiy hujjat emas.</p>'+btn('Chop etish / PDF','print()','primary wide')+back()+'</div>')}
async function api(data){
 let r=await fetch(data.create!==undefined?'/api/fox-room/create':'/api/fox-room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
 if(r.status===423){applyLife(await r.json());blocked();throw Error()}
 if(!r.ok)throw Object.assign(Error(),{status:r.status})
 const payload=await r.json();applyLife(payload.life);if(payload.life?.left===0)blocked();return payload
}
async function enter(create){if(blocked())return;
 let e=++epoch,code=$('#code').value.trim().toUpperCase()
 $('#status').textContent='Ulanmoqda…'
 try{let result=await api(create?{create:Number(p.c)}:{code,join:true});if(e!==epoch)return;room=result;drawRoom();timer=setInterval(()=>{if(!document.hidden)sync()},2500)}
 catch(err){if(e===epoch)$('#status').textContent=({404:create?'Xona yaratish xizmati vaqtincha mavjud emas.':'Xona topilmadi. Kodni tekshiring.',409:'Xona to‘la.',429:'Xonalar band. Birozdan so‘ng urinib ko‘ring.'})[err.status]||'Ulanish xatosi ('+(err.status||err.name)+'). Qayta urining yoki bir qurilmada o‘ynang.'}
}
let busy=false
async function sync(choice){
 if(!room||blocked())return
 if(busy){if(Number.isInteger(choice))$('#status').textContent='Yangilanmoqda. Javobni yana bosing.';return}
 busy=true;let e=epoch
 try{let result=await api({code:room.code,token:room.token,choice,step:room.step});if(e!==epoch)return
 let changed=result.step!==room.step;room={...room,...result}
 if(changed)drawRoom();else $('#rank').innerHTML=rank()
 $('#status').textContent=''
 }catch(err){if(e===epoch){
 if(err.status===404){clearInterval(timer);room=null;return view('<section class="card center"><h2>Xona yopildi</h2>'+btn('Yangi bellashuv','battle()')+'</section>')}
 $('#status').textContent='Aloqa uzildi. Qayta ulanmoqda…'
 }}finally{busy=false}
}
function rank(){
 const list=[...room.players].sort((a,b)=>b.score-a.score||a.id-b.id)
 const finished=list.length>1&&list.every(x=>x.step===6)
 const winners=list.filter(x=>x.score===list[0].score)
 return '<h3>'+(finished?(winners.length>1?'Durang':'G‘olib: '+(winners[0].id===room.me?'Siz':'O‘yinchi '+winners[0].id)):'Jonli reyting · '+list.length+'/8')+'</h3>'+list.map(x=>'<div class="row"><b>'+(list.findIndex(y=>y.score===x.score)+1)+'. '+(x.id===room.me?'Siz':'O‘yinchi '+x.id)+'</b><span>'+x.score+' ball · '+x.step+'/6</span></div>').join('')
}
async function copyRoomCode(){
 const el=$('#status'),code=room.code
 try{await navigator.clipboard.writeText(code);el.textContent='Xona kodi nusxalandi.'}catch{el.textContent='Xona kodi: '+code}
}
function drawRoom(){view(`<div class="card center">${back()}<h2>Xona · ${safe(room.code)}</h2>${btn('Kodni nusxalash','copyRoomCode()','mini')}<p>${safe(courses[room.c].name)} · ${room.step} / 6</p>${bar(room.step,6)}${room.q?'<h2>'+safe(room.q)+'</h2>'+room.options.map((a,i)=>btn(safe(a),'sync('+i+')','answer')).join(''):'<h2>🏁 Siz yakunladingiz!</h2>'+btn('Yangi bellashuv','go(0);battle()')}<p id="status" role="status"></p><div id="rank">${rank()}</div></div>`)}
function onboarding(){pickCourse(p.c)}
function story(){if(blocked())return;
 const en=p.c===0
 const [title,text,questions]=en?['A late train','It is Saturday morning. Sara is at the station with her brother. Their train is late. Sara buys two sandwiches. Her brother reads a book. At eleven, their train arrives.',[['Who is with Sara?','Her brother','Her teacher','Her friend'],['What does Sara buy?','Two sandwiches','A book','Tickets'],['When does the train arrive?','At eleven','At nine','At noon']]]:['Im Park','Es ist Sonntag. Leo geht mit seiner Schwester in den Park. Sie spielen Fußball. Dann trinken sie Wasser. Um vier Uhr gehen sie nach Hause.',[['Wann gehen sie in den Park?','Am Sonntag','Am Montag','Am Freitag'],['Was spielen sie?','Fußball','Tennis','Schach'],['Was trinken sie?','Wasser','Tee','Milch']]]
 let i=0,score=0
 function render(){
 const q=questions[i]
 view('<section class="center card">'+back()+'<h1>'+title+'</h1><button id="audio">🔊 Audio</button><p style="margin-top:16px">'+text+'</p><h2>'+q[0]+'</h2><div id="opts"></div><div id="msg" role="status"></div></section>')
 $('#audio').onclick=()=>say(text)
 mix(q.slice(1)).forEach(a=>{let b=document.createElement('button');b.className='answer';b.textContent=a;$('#opts').append(b);b.onclick=()=>{let ok=a===q[1];if(ok)score++;beep(ok);if(!ok)lose();$('#opts').innerHTML='';$('#msg').textContent=(ok?'✅ ':'Javob: ')+q[1];let next=document.createElement('button');next.className='primary wide';next.textContent='Davom etish';next.onclick=()=>{if(++i<questions.length)render();else view('<div class="center card">'+fox+'<h1>'+score+' / 3</h1>'+back()+'</div>')};$('#msg').append(next)}})
 }
 render()
}
function matchPairs(){if(blocked())return;
 let rows=mix(course.units[0].rows).slice(0,4),chosen,got=0,moves=0
 view('<section class="center card">'+back()+'<h2>Juftini toping</h2><p>Chapdan savolni, o‘ngdan javobni tanlang.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div id="left"></div><div id="right"></div></div><p id="msg" role="status"></p></section>')
 for(let side of ['left','right'])mix(rows).forEach(r=>{
 let b=document.createElement('button');b.className='wide';b.textContent=side==='left'?r.q:r.a;$('#'+side).append(b)
 b.onclick=()=>{if(side==='left'){chosen?.b.classList.remove('on');chosen={b,r};b.classList.add('on');return}
 if(!chosen)return
 moves++;let ok=chosen.r===r;beep(ok);if(!ok)lose()
 if(ok){got++;chosen.b.disabled=b.disabled=true;b.classList.add('yes');chosen.b.classList.add('yes')}
 chosen.b.classList.remove('on');chosen=null;$('#msg').textContent=ok?'✅ '+got+' / 4':'Yana urinib ko‘ring!'
 if(got===4){party();$('#msg').innerHTML='4 juft · '+moves+' urinish'+btn('Yana o‘ynash','matchPairs()')+back()}
 }
 })
}

let round
function localGame(){if(blocked())return;
 round={rows:mix(course.units.flatMap(x=>x.rows)).slice(0,6),scores:[0,0],who:0,i:0}
 localQuestion()
}
function localQuestion(){
 let {rows,who,i,scores}=round
 if(i===6){
 if(!who){round.who=1;round.i=0;view('<section class="center card">'+fox+'<h2>Qurilmani ikkinchi o‘yinchiga bering</h2>'+btn('Tayyorman','localQuestion()','primary wide')+'</section>');return}
 party();view('<div class="center card">'+fox+'<h1>'+scores.join(' : ')+'</h1><h2>'+(scores[0]===scores[1]?'Durrang!':(scores[0]>scores[1]?1:2)+'-o‘yinchi g‘olib!')+'</h2>'+btn('Yana o‘ynash','battle()')+'</div>');return
 }
 let r=rows[i]
 view('<section class="card center"><p>'+(who+1)+'-o‘yinchi · '+(i+1)+'/6</p>'+bar(i,6)+'<h2>'+r.q+'</h2><div id="opts"></div></section>')
 mix([r.a,...mix([...new Set(course.units[Math.floor(r.id/6)].rows.map(x=>x.a))].filter(x=>x!==r.a)).slice(0,3)]).forEach(a=>{let b=document.createElement('button');b.className='answer';b.textContent=a;$('#opts').append(b);b.onclick=()=>{if(a===r.a)scores[who]++;else lose();round.i++;localQuestion()}})
}

let life=null,until=0,sending=false,started=false,refreshing=false,identity
function talk(text,manual=false){
 if(!manual&&p.narrate===false)return
 if(window.foxSpeech)return window.foxSpeech.speak(text)
 if(!window.speechSynthesis){if(manual)alert('Bu brauzerda ovoz mavjud emas.');return}
 speechSynthesis.cancel()
 const line=new SpeechSynthesisUtterance(text)
 line.lang='uz-UZ';line.rate=.95
 const v=speechSynthesis.getVoices().find(x=>/^uz/i.test(x.lang))
 if(v)line.voice=v
 const mascot=document.querySelector('main .fox')
 line.onstart=()=>mascot?.classList.add('talking')
 line.onend=line.onerror=()=>mascot?.classList.remove('talking')
 speechSynthesis.speak(line)
}
function toggleFox(){
 p.narrate=p.narrate===false;save()
 if(p.narrate)talk($('#wdChat')?'Savolingizni yozing. Javobni ovoz chiqarib o‘qiyman.':'Salom! Men Oq Bo‘riman. Bugun '+course.name+' fanidan '+p.goal+' ball yig‘amiz.',true)
 else {window.foxSpeech?.stop();window.speechSynthesis?.cancel()}
 goAfterSpeech()
}
function goAfterSpeech(){document.querySelectorAll('.fox-voice').forEach(b=>{b.dataset.muted=String(p.narrate===false);b.textContent=p.narrate!==false?'🔊 Ovozni o‘chirish':'🔇 Ovozni yoqish'})}
const foxControl=()=>btn(p.narrate!==false?'🔊 Ovozni o‘chirish':'🔇 Ovozni yoqish','toggleFox()','mini fox-voice')
function paint(){
 if(!life)return
 $('#lives').textContent=(life.left===null?'∞':life.left+'/3')
 $('#lives').title=life.plan.toUpperCase()+' · 3 xatodan keyin 1 soat tanaffus'
 showPromo()
 if($('#countdown')){
 const secs=Math.max(0,Math.ceil((until-Date.now())/1000))
 $('#countdown').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
 }
}
function applyLife(data){
 if(!data)return
 life=data;until=Date.now()+data.wait;paint()
}
function blocked(){
 if(life?.left!==0)return false
 clearInterval(timer);quiz=null;room=null;epoch++
 view('<section class="card center">'+fox+'<h1>Uchala jon tugadi</h1><p>Uchinchi xatodan bir soat o‘tgach 3 ta jon birga tiklanadi.</p><h1 id="countdown"></h1><a class="btn wide" href="/?plans=1">Go va Premium · cheksiz jonlar</a>'+btn('Qayta tekshirish','refreshLife(true)')+btn('Xaritaga qaytish','go(0)')+'</section>')
 paint();talk('Jonlar tugadi. Bir soatdan keyin yana uchta jon bilan davom etamiz.')
 return true
}
async function refreshLife(force=false){
 if(refreshing||sending)return
 refreshing=true
 try{
 const first=window.examInitialStatus
 delete window.examInitialStatus
 const res=(first&&await first)||await fetch('/api/fox-status',{cache:'no-store',signal:AbortSignal.timeout?.(12000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(identity&&identity!==data.profileId){location.reload();return}
 identity=data.profileId
 applyLife(data)
 if(typeof Olmos!=='undefined'&&identity!=='guest')void Olmos.sync()
 if(started&&profileLimit!==data.limit){profileLimit=data.limit;if(activeSlot>profileLimit)restoreSlot(1);if(!$('#gemStore'))go(0);loadCloud()}
 if(!started){
 baseKey='examFox.v1'+(identity==='guest'?'':':'+identity)
 profileLimit=data.limit
 restoreSlot(Math.min(profileLimit,Number(readJSON(baseKey+'.selected',1))||1))
 if(!p.planApplied&&identity!=='guest'){
  try{
   const prefs=JSON.parse(localStorage.getItem('exam-ai-learning-profile:'+identity))
   if(prefs?.subject){
    const idx=[/English|IELTS/,/German|Goethe/,/Math|Matematika/,/Ona tili/,/Mantiq/].findIndex(r=>r.test(prefs.subject))
    if(idx>=0)p.c=idx
    p.goal=({5:10,10:30,15:50,20:100})[prefs.minutes]||30
    p.planApplied=true
   }
  }catch{}
 }
 started=true
 const startTab=['','#mashq','#bellashuv','#vazifalar','#profil'].indexOf(location.hash)
 if(startTab>0)window.history.replaceState(null,'',location.pathname+location.search)
 go(Math.max(0,startTab));loadCloud();syncProfiles();queueMicrotask(mobileShortcut)
 if(new URLSearchParams(location.search).get('academy')==='1')Atlas.hub()
 }else if(data.left===0&&(quiz||room||$('#opts')||$('#left')))blocked()
 else if(data.left!==0&&$('#countdown'))go(0)
 }catch{
 if(!started||force){started=false;clearInterval(timer);quiz=null;room=null;view('<div class="card center">Obunani tekshirib bo‘lmadi.'+btn('Qayta urinish','refreshLife(true)')+'</div>')}
 }finally{refreshing=false}
}
async function lose(){
 if(sending||!life)return
 sending=true
 if(life.left!==null){life.left=Math.max(0,life.left-1);paint()}
 try{
 const res=await fetch('/api/fox-miss',{method:'POST',signal:AbortSignal.timeout?.(12000)})
 if(!res.ok)throw Error()
 applyLife(await res.json())
 blocked()
 }catch{
 started=false;clearInterval(timer);quiz=null;room=null
 view('<section class="card center">Natija tasdiqlanmadi.'+btn('Qayta tekshirish','refreshLife(true)')+'</section>')
 }finally{sending=false}
}
document.addEventListener('click',e=>{
 if(!e.target.closest('main button,nav button'))return
 if(sending||(!started&&e.target.closest('nav'))){e.preventDefault();e.stopImmediatePropagation()}
},true)
setInterval(()=>{
 if(!started||document.hidden||life?.left!==0)return
 if($('#countdown'))paint()
 if(until<=Date.now())refreshLife()
},1000)
setInterval(()=>{if(started&&!document.hidden)refreshLife()},60000)
window.addEventListener('pageshow',event=>{if(event.persisted)refreshLife()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started)refreshLife()})
let activeSlot=1,baseKey='',profileLimit=2,cloudRows=[],cloudState='',cloudVersion=0
const fresh=()=>({c:0,xp:0,gems:0,done:{},errors:{},days:{},sound:true,goal:30,freeze:0,streak:0,avatar:'🦊'})
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function readJSON(k,def){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
const slotKey=n=>baseKey+(n===1?'':'.profile'+n)
function label(n=activeSlot){return safe((n===activeSlot?p:readJSON(slotKey(n),{})).alias||n+'-profil')}
function restoreSlot(n){
 if(!Number.isInteger(n)||n<1||n>profileLimit)return
 key=slotKey(n);activeSlot=n;p=Object.assign(fresh(),readJSON(key,{}))
 try{const theme=localStorage.getItem('exam-theme');if(theme==='light'||theme==='dark')p.night=theme==='dark';localStorage.setItem(baseKey+'.selected',String(n))}catch{}
 mergeCloud()
}
function mergeCloud(){
 let earned=0
 for(const r of cloudRows.filter(x=>x.slot===activeSlot)){
  earned+=r.score*10;const k=r.c+'-'+r.u
  if(r.score>=4)p.done[k]=Math.max(p.done[k]||0,r.score)
 }
 p.xp=Math.max(p.xp,earned)
}
async function loadCloud(){
 if(identity==='guest')return
 const v=++cloudVersion
 try{
 const res=await fetch('/api/fox-results',{headers:{'X-Fox-Account':identity},cache:'no-store',signal:AbortSignal.timeout?.(12000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(v!==cloudVersion)return
 cloudRows=data.rows;mergeCloud();save()
 cloudState='☁ Hisobdagi darslar yuklandi'
 if($('#welcome')&&!quiz)welcome()
 }catch{if(v===cloudVersion)cloudState='Bulutga ulanilmadi. Natijalar shu brauzerda.'}
}
async function uploadResult(data){
 const msg=$('#saved')
 try{
 const res=await fetch('/api/fox-results',{method:'POST',headers:{'X-Fox-Account':identity,'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true})
 if(!res.ok)throw Error()
 const row=await res.json()
 if(!row.saved)throw Error()
 if(msg)msg.textContent='☁ Natija hisobga saqlandi'
 if(typeof Olmos!=='undefined')void Olmos.sync(msg)
 await loadCloud()
 }catch{if(msg)msg.textContent='Faqat shu qurilmada saqlandi. Hisobingizni tekshiring.'}
}
function chooseSlot(n){
 restoreSlot(n);save();go(0)
}
function profiles(){
 view(`<section class="card center">${back()}<h1>Kim o‘rganadi?</h1><p>${life.plan.toUpperCase()} · ${profileLimit} tagacha o‘quvchi profili. Har birining darslari va ballari alohida. Jonlar va obuna umumiy.</p>
 <div class="slots">${Array.from({length:profileLimit},(_,i)=>{
 const n=i+1,info=n===activeSlot?p:readJSON(slotKey(n),null),count=cloudRows.filter(x=>x.slot===n).length
 return btn('<i>'+safe(avatarIcon(info?.avatar)||'＋')+'</i><span>'+(info||count?label(n):n+'-profilni ochish')+'<small>'+(n===activeSlot?'Faol · ':'')+(info?.xp||0)+' XP · '+count+' ta saqlangan natija</small></span>','chooseSlot('+n+')',n===activeSlot?'on':'')
 }).join('')}</div><h3 style="margin-top:24px">${label()} · Taxallus</h3><input id="alias" maxlength="20" value="${safe(p.alias)}" placeholder="Masalan, Bilimdon" aria-label="Taxallus">${btn('Saqlash','renameFox()','wide primary')}<small>Taxallus faqat shu qurilmada. Profil raqami boshqa qurilmada ham bir xil.</small></section>`)
}
function renameFox(){p.alias=$('#alias').value.trim().slice(0,20);save();go(0)}
function shortcuts(){
 return `<div class="card"><h2>Exam AI bo‘limlari</h2><div class="tools">${[['/?hub=1','🏠 Barcha bo‘limlar'],['/?page=quiz','📝 Testlar'],['/?page=skills','🎙 Speaking / Writing'],['/?mock=1','⏱ Imtihon'],['/?ziyo=1','🤖 Ziyo AI'],['/?page=history','📊 Natijalar'],['/?challenge=1','⚡ Challenge'],['/?plans=1','⭐ Obunalar'],['/?benchmark=1','📋 IELTS'],['/?hub=1#fox-plan','📆 Haftalik reja']].map(([url,title],i)=>'<a href="'+url+'">'+gIcon(['home','book','user','target','bulb','chart','cup','gem','cap','compass'][i])+title.slice(title.indexOf(' ')+1)+'</a>').join('')}</div><a href="/?login=1" class="btn wide">${identity==='guest'?'Google orqali kirish →':'Hisobni boshqarish →'}</a></div>`
}
let greeted=false
// Small independent eye movement on the vector tutor. Never track during a quiz.
main.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||quiz||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const art=main.querySelector('svg.wolf .wolfArt')
 if(!art)return
 const b=art.getBoundingClientRect()
 const x=Math.tanh((e.clientX-b.x-b.width/2)/120),y=Math.tanh((e.clientY-b.y-b.height/2)/150)
 art.style.setProperty('--lookX',(x*2.2).toFixed(2)+'px')
 art.style.setProperty('--lookY',(y*1.5).toFixed(2)+'px')
},{passive:true})
main.addEventListener('pointerleave',()=>{
 const art=main.querySelector('svg.wolf .wolfArt')
 if(art){art.style.removeProperty('--lookX');art.style.removeProperty('--lookY')}
})
// Consistent outlines at small sizes, with visible text on each control.
function gIcon(key){
 const paths={
  pairs:'M4 4h6v6H4zM14 14h6v6h-6zM15 4l6 6m0-6-6 6M4 15l6 6m0-6-6 6',
  clock:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 2h6m-3 0v3m6 2 2-2m-8 9 4-4',
  retry:'M3 5v6h6M3.5 11a8.5 8.5 0 1 1 2 7',
  sound:'M4 14V9m4 9V6m4 15V3m4 14V7m4 8V9',
  pen:'m4 16-1 5 5-1L20 8q3-3 0-5t-5 1Zm10-10 4 4',
  mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0ZM5 11a7 7 0 1 0 14 0m-7 7v4m-4 0h8',
  group:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20a7 5 0 0 1 14 0M16 4q7 4 0 8m2 3q4 1 4 5',
  key:'M21 8a5.5 5.5 0 0 1-7 5L6 21H3v-4l7-7a5.5 5.5 0 1 1 11-2ZM16 7h1',
  game:'M7 6h10q4 0 5 11c0 4-3 4-7-1H9c-4 5-7 5-7 1Q3 6 7 6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1',
  bolt:'m14 2-11 12h8l-1 8 11-13h-8z',
  shield:'M12 2q4 3 9 3 0 13-9 17Q3 18 3 5q5 0 9-3ZM8 12l3 3 5-6',
  home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
  cup:'M6 3h12v5c0 9-12 9-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m0 0 3-1-2-1-1-2-1 4Z',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 6 0 0 1 16 0Z',
  arrow:'M5 12h14m-6-6 6 6-6 6',
  up:'M6 18 18 6M6 6h12v12',
  cap:'M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5m4-3v7',
  gem:'M2 9l5-6h10l5 6-10 12ZM2 9h20m-14 0 4 12 4-12-4-6Z',
  compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5-4-3 5-5 3 3-5Z',
  chart:'M4 20V9h3v11ZM11 20V4h3v16ZM18 20v-7h3v7Z',
  bulb:'M9 18v-2a7 7 0 1 1 6 0v2ZM10 21h4M12 18v-6m-2-2 2 2 2-2',
  calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8M8 12h.1m4 0h.1m4 0h.1M8 16h.1m4 0h.1m4 0v2'
 }
 return '<svg class="gicon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[key]+'"/></svg>'
}
function subjectTile(x,i){
 const best=x.units.filter((_,j)=>p.done[i+'-'+j]).length
 const symbol=['EN','DE',gIcon('calc'),'Aa',gIcon('bulb')][i]||safe(x.icon)
 return btn('<i aria-hidden="true">'+symbol+'</i>'+gIcon('up')+'<span>'+safe(x.name)+'</span><small>'+best+' / '+x.units.length+' mavzu</small>'+bar(best,x.units.length),'pickCourse('+i+')','courseTile')
}

function welcome(){
 if(!greeted){
  greeted=true
  queueMicrotask(()=>{
   if(!$('#welcome')||document.hidden||p.narrate===false)return
   const greeting='Salom! Men Oq Bo‘riman. Bugun birga o‘ttizta savol ishlaymiz.'
   if(window.foxSpeech?.greet)window.foxSpeech.greet(greeting)
   else talk(greeting)
  })
 }
 const nick=safe(p.alias)
 const d=today()
 const resume=p.minutes&&!paused(p.c,next())
 const secondary=resume?btn('Darsga qaytish','beginDaily('+p.minutes+')','gStart wdSecondary'):btn('Akademiya','Atlas.hub()','gStart wdSecondary')
 view(`<div id="welcome">
 <section class="glassHero wdHero">
   <div class="gCopy">
    <div class="gHello"><b aria-hidden="true">✦</b> ${nick?'Salom, '+nick+'!':'Salom, men Oq Bo‘riman!'}</div>
    ${Atlas.dailyHero()}
    ${btn('Ziyo AI','Atlas.wolfChat()','gStart wdSecondary wdChatBtn')}
    ${secondary}
   </div>
   <div class="skyStars" aria-hidden="true"><i></i><i></i><i></i></div>
   <div class="gOrbit" aria-hidden="true"></div>
   <div class="gFox">
    <img class="fox reader" width="960" height="640" src="${matchMedia('(max-width: 600px)').matches?'/wolf-mobile.webp':'/wolf-study.webp'}" alt="Oq ona bo‘ri bolasi bilan kitob o‘qiyapti" fetchpriority="high">
    <svg class="readerDetails" viewBox="0 0 540 360" aria-hidden="true">
     <defs>
      <linearGradient id="lidL" x2="1" y2=".4"><stop stop-color="#ac8acf"/><stop offset="1" stop-color="#cec5e1"/></linearGradient>
      <linearGradient id="lidR" x2="1" y2=".2"><stop stop-color="#c4b9d3"/><stop offset="1" stop-color="#ebedff"/></linearGradient>
     </defs>
     <g class="readerBlink">
      <path fill="url(#lidL)" d="M209 121Q243 119 252 144Q222 151 209 121Z"/>
      <path fill="url(#lidR)" d="M273 136Q267 105 320 98Q303 135 273 136Z"/>
      <path d="M211 125Q222 144 247 141M278 132Q306 128 315 102" stroke="#392743" stroke-width="2.9" fill="none" stroke-linecap="round"/>
     </g>
     <g class="cubBlink">
       <path fill="#e7dff3" d="M156 198Q166 178 178 181Q188 182 187 197Q168 202 156 198M185 176Q193 168 204 188L197 190Q186 187 185 176"/>
       <path stroke="#352646" stroke-width="2" stroke-linecap="round" fill="none" d="M159 196Q173 189 184 194M188 182Q194 179 201 185"/>
     </g>
     <g class="voiceRipples" fill="none" stroke="#acfaff" stroke-linecap="round" stroke-width="2.1">
      <path d="M388 77q11 20 3 37"/><path d="M398 70q15 26 3 51"/><path d="M407 64q20 33 3 64"/>
     </g>
     <path class="bookSpark" d="M295 291 Q296 306 311 309 Q296 310 295 326 Q293 310 279 309 Q293 306 295 291Z" fill="#fffbcf"/>
    </svg>
   </div>
   <div class="gSpeaker">${foxControl().replace('<button','<button data-muted="'+(p.narrate===false)+'"')}<small data-voice-status aria-live="polite"></small></div>
 </section>
 ${foxAssignment()}${resumePanel()}
 <div class="quickStudy">${Atlas.focusPanel()}<div class="studyLinks">
 ${btn(gIcon('cup')+' Reyting','boardFox()','mini')}
 <a href="/?plans=1&tarif=premium">${gIcon('target')} Premium</a>
 </div></div>
 <a class="gemEntry" href="/#olmos">${gIcon('gem')} Olmos do‘koni <span data-gem-balance>Go · 1 500 ◆</span>${gIcon('arrow')}</a>
 <div class="gTitle"><h2>Fanlar</h2><a href="/darslar">${gIcon('book')} Barcha darslar ${gIcon('arrow')}</a></div>
 <div class="pick">${courses.map(subjectTile).join('')}</div>
 <div class="glassDashboard">
  <section class="card goals"><div class="row"><h2>${gIcon('target')} Bugungi maqsad</h2><b>${Math.floor((d.seconds||0)/60)} / ${p.minutes||10} daq.</b></div>${bar(d.seconds||0,(p.minutes||10)*60)}<p>${d.good} ta to‘g‘ri javob · ${d.xp} XP</p><div class="row">${btn(gIcon('compass')+'3D xarita','Atlas.map()','mini')}${btn(gIcon('chart')+'Hisobot','reportFox()','mini')}${btn(gIcon('cup')+'Reyting','boardFox()','mini')}</div></section>
  <section class="card gTasks"><div class="row"><h2>${gIcon('cup')} Kunlik vazifalar</h2>${btn('Mukofotlar '+gIcon('arrow'),'go(3)','mini')}</div>${tasks()}</section>
 </div>
 <div class="grid gExtras"><div>
 <div class="card"><div class="row">${btn(safe(currentFace())+' '+label()+' ▾','profiles()','mini')}<small>${life.plan.toUpperCase()} · ${profileLimit} profil</small>${identity==='guest'?'<a class="mini" href="/?login=1">Kirish ↗</a>':''}</div>
 <small>${identity==='guest'?'Mehmon · Natijalar shu brauzerda':cloudState||'Hisob yuklanmoqda…'}</small>
 ${identity!=='guest'?btn(syncText||'☁ Profilni sinxronlash','syncProfiles()','wide mini sync-badge'):''}
 ${life.plan==='free'?'<div class="fxUpgrade"><a href="/?plans=1">✦ Go va Premium · Tariflar →</a></div>':''}
 </div>
 ${learningCard()}${Atlas.entry()}${btn('Telefonga o‘rnatish va oflayn mashqlar','Atlas.mobile()','wide mini')}
 </div><aside>${shortcuts()}${foxTools()}</aside></div></div>`)

}
function pickCourse(i){
 p.c=i;save()
 const n=next()
 view(`<div class="center card" id="dailyGoal"><div class="row">${back()}<small>${course.name} · 2 / 2</small></div>${fox}<h1>Kuniga qancha vaqt ajratasiz?</h1><p>${n<0?'Aralash sinov':course.units[n].title} · ${n<0?12:6} savol</p>${Atlas.dailyCard()}<div class="pick">${[5,10,15,20,30,45].map((m,j)=>btn('<i>'+m+'</i><span>daqiqa<small>'+['Yengil','Qisqa','Odatiy','Faol','Intensiv','Chuqur'][j]+'</small></span>','beginDaily('+m+')',p.minutes===m?'on':'')).join('')}</div><small>Vaqtni tanlashingiz bilan mashq boshlanadi. Har bir darsdan keyin natijani ko‘rasiz.</small>${btn('3D xarita','Atlas.map()')+btn('Daraja testi','Atlas.begin(1)')+btn('Mavzularni ko‘rish','home()')}</div>`)
 talk(course.name+'. Kuniga qancha vaqt ajratasiz?')
}
function beginDaily(minutes){
 p.minutes=minutes;p.goal=({5:10,10:30,15:50,20:70,30:100,45:150})[minutes];save()
 start(next())
}
function reportFox(){
 const rows=identity==='guest'?(p.logs||[]):cloudRows.filter(x=>x.slot===activeSlot)
 view(`<section class="card center">${back()}<h1>${label()} · Natijalar</h1>${trend()}<p>${identity==='guest'?'Shu qurilmada':cloudState} · Asosiy darslar</p>${rows.slice(0,30).map(r=>'<div class="tag"><div class="row"><b>'+courses[r.c].name+'</b><b>'+r.score+'/6</b></div><small>'+courses[r.c].units[r.u].title+' · '+new Date(r.date).toLocaleDateString('uz-UZ')+'</small>'+bar(r.score,6)+'</div>').join('')||'<p>Hozircha yakunlangan dars yo‘q.</p>'}${btn('Mashqni tanlash','go(0)','wide primary')}</section>`)
}
async function boardFox(period='week'){
 const daily=period==='day'
 const tab=(id,text)=>'<button aria-pressed="'+(id===period)+'" onclick="boardFox(\''+id+'\')">'+text+'</button>'
 view('<section class="card scoreBoard">'+back()+'<h1>Reyting</h1><div class="focusActions" role="group" aria-label="Davr">'+tab('day','Bugun')+tab('week','Shu hafta')+'</div><p>'+(daily?'Bugun':'Dushanba kuni')+' 00:00 dan boshlab · Toshkent vaqti</p><div id="leaders" role="status">Yuklanmoqda…</div><small>Hisobga saqlangan oxirgi 1 000 tagacha asosiy dars natijasi. Har bir darsning eng yaxshi bali qo‘shiladi. Ismlar ko‘rsatilmaydi.</small></section>')
 const box=$('#leaders')
 try{
  const response=await fetch('/api/fox-board?period='+period,{cache:'no-store',signal:AbortSignal.timeout?.(10000)})
  if(!response.ok)throw Error()
  const {list,mine,positions}=await response.json()
  if(!box.isConnected)return
  const me=mine[activeSlot-1],own=positions?.[activeSlot-1]
  const summary=own?'<p class="myPlace">Siz · '+own.rank+'-o‘rin · '+own.score+' ball</p>':identity==='guest'?'<p>Natijangiz reytingga kirishi uchun <a href="/?login=1">hisobga kiring</a> va asosiy darsni yakunlang.</p>':'<p>Bu davrda saqlangan natijangiz hali yo‘q.</p>'
  box.innerHTML=summary+(list.map(r=>'<div class="focusLine"><span>'+r.rank+'.</span><b>'+(r.id===me?'Siz':'O‘quvchi · '+safe(r.id))+'</b><strong>'+r.score+' ball</strong></div>').join('')||'<p>Bu davrda hali natija yo‘q.</p>')
 }catch{box.innerHTML='<p>Reytingni yuklab bo‘lmadi.</p>'+btn('Qayta urinish',"boardFox('"+period+"')",'mini')}
}
let activity=Date.now()
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>activity=Date.now())
setInterval(()=>{if(((quiz&&!quiz.lock)||document.querySelector("#wdDaily #axoptions button:enabled"))&&!document.hidden&&Date.now()-activity<60000){const d=today();d.seconds=(d.seconds||0)+1}},1000)

function coachPanel(r,ok){
 const box=document.createElement('section')
 box.className='coach'
 const memo=course.lang?'Tarjimani yoping. Iborani avval eshitib, keyin o‘z gapingizda ishlating.':course.name==='Matematika'?'Oraliq amalni yozing, so‘ng javobni teskari amal bilan tekshiring.':'Javobni qaysi belgi yoki qoida asosida tanlaganingizni ayting.'
 box.innerHTML='<div class="row">'+fox+'<p>'+safe(ok?'To‘g‘ri! Endi shu usulni boshqa misolda sinang.':memo)+'</p></div>'
 if(!ok)box.querySelector('.fox').classList.add('thinking')
 if(life.plan==='free'){
 const note=document.createElement('small')
 note.textContent='Ziyo AI bilan batafsil tahlil Go va Premiumda mavjud.'
 box.append(note)
 }else{
 const text=document.createElement('p'),controls=document.createElement('div'),status=document.createElement('small')
 status.textContent='Har bir so‘rov Ziyo kunlik limitidan 1 ta savol ishlatadi.'
 box.append(controls,status,text)
 let history=[]
 for(const [title,request] of [['Nega?','Javob sababini sodda tushuntir. Bitta keng tarqalgan xatoni ko‘rsat.'],['O‘xshash savol','Xuddi shu bilimni sinovchi bitta yangi mashq ber. Javobini hozir aytma.'],['Yechim','Oxirgi yangi mashq bo‘lsa uni, bo‘lmasa asosiy savolni bosqichma-bosqich yech.']]){
 const btn=document.createElement('button');btn.className='mini';btn.textContent=title
 controls.append(btn)
 btn.onclick=async()=>{
 const message='Fan: '+course.name+'. Mavzu: '+course.units[Math.floor(r.id/6)].title+'. Savol: '+r.q+'. To‘g‘ri javob: '+r.a+'. Izoh: '+r.why+'. '+request+' O‘zbek tilida, 80 so‘zgacha.'
 controls.querySelectorAll('button').forEach(b=>b.disabled=true);text.textContent='Ziyo tahlil qilmoqda…'
 try{
 const res=await fetch('/api/ziyo-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history}),signal:AbortSignal.timeout(45000)})
 const data=await res.json()
 if(!res.ok||!data.reply)throw Error(data.error||'Ziyo bilan aloqa yo‘q.')
 history=[...history,{question:message,reply:data.reply.slice(0,1600)}].slice(-3)
 text.textContent=data.reply
 if(box.isConnected&&p.narrate!==false)talk(data.reply)
 if(Number.isFinite(data.remaining))status.textContent='Bugun yana '+data.remaining+' ta so‘rov qoldi.'
 }catch(e){text.textContent=e.name==='Error'?e.message:'Keyinroq qayta urinib ko‘ring.'}
 finally{controls.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 }
 }
 return box
}
function nextReview(){
 const topics=course.units.map((u,i)=>({i,n:u.rows.filter(r=>p.errors[unitKey(r.id)]).length})).sort((a,b)=>b.n-a.n)
 const first=topics[0]
 return first.n?'Avval «'+course.units[first.i].title+'» mavzusidagi '+first.n+' ta xatoni takrorlang.':next()<0?'Barcha mavzular ochildi. Aralash sinovga tayyorsiz.':'Navbatdagi mavzu — '+course.units[next()].title+'.'
}
let syncBusy=false,syncAgain=false,syncTimer,syncText='',syncReady=false
function showSync(text){
 syncText=text
 const box=$('.sync-badge')
 if(box)box.textContent=text
}
function scheduleCloud(){
 if(!started||identity==='guest'||!syncReady)return
 clearTimeout(syncTimer)
 syncTimer=setTimeout(syncProfiles,1300)
}
function defaultSettings(local){
 return !local?.alias&&!local?.minutes&&!local?.streak&&(!local?.avatar||local.avatar==='🦊')&&!local?.night&&!local?.narrate&&!Object.keys(local?.errors||{}).length
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function combine(local,remote,base){
 if(!remote)return local
 if(base&&same(base,remote))return local||remote
 if(!local||same(local,base)||(!base&&defaultSettings(local)))return remote
 const out={...remote}
 for(const [k,v] of Object.entries(local)){
 if(['logs','errors','days','done','gems','xp','review'].includes(k)||same(v,base?.[k]))continue
 out[k]=v
 }
 for(const k of ['gems','xp'])out[k]=Math.max(0,base?(remote[k]||0)+(local[k]||0)-(base[k]||0):Math.max(remote[k]||0,local[k]||0))
 out.done={...remote.done}
 for(const [k,v] of Object.entries(local.done||{}))out.done[k]=Math.max(v,out.done[k]??-1)
 out.errors={...remote.errors}
 for(const k of Object.keys(base?.errors||{}))if(!local.errors?.[k])delete out.errors[k]
 for(const k of Object.keys(local.errors||{}))if(!base?.errors?.[k])out.errors[k]=true
 out.review={...remote.review}
 for(const [id,item] of Object.entries(local.review||{}))if(!out.review[id]||item.t>out.review[id].t)out.review[id]=item
 for(const [id,item] of Object.entries(out.review)){if(item.s===0)out.errors[id]=true;else delete out.errors[id]}
 out.days={...remote.days}
 for(const [k,v] of Object.entries(local.days||{})){
 if(!remote.days?.[k]){out.days[k]=v;continue}
 const x=remote.days[k],b=base?.days?.[k],d={claim:!!(x.claim||v.claim)}
 for(const f of ['xp','n','good','perfect','seconds'])d[f]=b?Math.max(0,(x[f]||0)+(v[f]||0)-(b[f]||0)):Math.max(v[f]||0,x[f]||0)
 out.days[k]=d
 }
 out.last=Math.max(remote.last||0,local.last||0)
 if((remote.last||0)>=(local.last||0))out.streak=Math.max(local.streak||0,remote.streak||0)
 return out
}
function compactProfile(raw){
 if(!raw)return null
 const {logs,...data}=raw
 data.days=Object.fromEntries(Object.entries(data.days||{}).filter(([k])=>+k>=day()-365))
 return data
}
async function syncProfiles(){
 if(!started||identity==='guest')return
 if(syncBusy){syncAgain=true;return}
 if(quiz||room||$('#opts')||$('#left')){syncAgain=true;return}
 clearTimeout(syncTimer);syncBusy=true;syncAgain=false
 const currentId=identity
 try{
 const res=await fetch('/api/fox-cloud',{headers:{'X-Fox-Account':currentId},cache:'no-store',signal:AbortSignal.timeout(23000)})
 if(!res.ok)throw Error()
 const cloud=await res.json()
 if(currentId!==identity||!started||quiz||room){syncAgain=true;return}
 const updates={},incoming={},before={}
 for(let n=1;n<=profileLimit;n++){
 const k=slotKey(n),base=readJSON(k+'.base',null)
 const local=compactProfile(readJSON(k,null)),remote=cloud.slots[n]
 if(!local&&!remote)continue
 before[n]=local
 const merged=combine(local,remote,base)
 incoming[n]=merged
 if(!same(merged,remote)&&(!remote||!same(local,base)))updates[n]=merged
 }
 if(Object.keys(updates).length){
 const result=await fetch('/api/fox-cloud',{method:'POST',headers:{'X-Fox-Account':currentId,'Content-Type':'application/json'},body:JSON.stringify({slots:updates,version:cloud.version}),signal:AbortSignal.timeout(29000)})
 if(result.status===409){syncAgain=true;return}
 if(!result.ok)throw Error()
 }
 let changed=false
 for(const [n,value] of Object.entries(incoming)){
 const k=slotKey(+n),local=readJSON(k,null)
 if(!same(before[n],compactProfile(local))||quiz||room){
 if(updates[n])localStorage.setItem(k+'.base',JSON.stringify(before[n]))
 syncAgain=true;continue
 }
 localStorage.setItem(k+'.base',JSON.stringify(value))
 if(!same(value,compactProfile(local))){
 localStorage.setItem(k,JSON.stringify({...value,logs:local?.logs||[]}))
 if(+n===activeSlot){restoreSlot(activeSlot);changed=true}
 }
 }
 showSync('☁ Profillar sinxronlandi')
 if(changed&&$('#welcome')){save();welcome()}
 }catch{showSync('☁ Qurilmada saqlandi · qayta urinish')}
 finally{syncReady=true;syncBusy=false;if(syncAgain)scheduleCloud()}
}
window.addEventListener('online',syncProfiles)
window.addEventListener('focus',()=>{if(syncReady)syncProfiles()})
setInterval(()=>{if(!document.hidden&&started&&identity!=='guest')syncProfiles()},90000)

function checkpoint(){
 if(quiz.mode<0)return
 const data={c:p.c,u:quiz.mode,classToken:quiz.classToken,order:quiz.rows.map(r=>r.id),attempts:quiz.rows.slice(0,quiz.i+1).map(r=>quiz.wrong.find(w=>w.id===r.id)?.attemptText??null),marks:quiz.rows.slice(0,quiz.i+1).map(r=>quiz.passed?.includes(r.id)?1:0),time:Date.now()}
 try{localStorage.setItem(key+'.pause.'+p.c+'.'+quiz.mode,JSON.stringify(data))}catch{}
}
function paused(c,u){
 const x=readJSON(key+'.pause.'+c+'.'+u,null)
 if(!x||x.c!==c||x.u!==u||!Array.isArray(x.order)||x.order.length!==6||new Set(x.order).size!==6||!x.order.every(id=>Number.isInteger(id)&&Math.floor(id/6)===u)||!Array.isArray(x.marks)||!x.marks.length||x.marks.length>6||!x.marks.every(m=>m===0||m===1))return null
 return x
}
function resumeFox(c,u,groupToken){
 if(blocked())return
 const x=paused(c,u)
 if(!x){go(0);return}
 p.c=c;save()
 const rows=x.order.map(id=>course.units[u].rows[id%6])
 const passed=[],wrong=[],answers=[]
 x.marks.forEach((ok,i)=>{let r=rows[i];if(ok)passed.push(r.id);else{const v=x.attempts?.[i];wrong.push(typeof v==='string'||typeof v==='number'?{...r,attemptText:v}:r)}answers[r.id%6]=ok?r.a:null})
 quiz={mode:u,rows,passed,wrong,answers,classToken:/^[a-f0-9]{64}\.[a-f0-9]{32}$/.test(x.classToken)?x.classToken:undefined,i:x.marks.length,score:passed.length,lock:false}
 activity=Date.now()
 if(groupToken)quiz.classToken=groupToken
 if(quiz.i===6)finish();else question()
}
function resumePanel(){
 const items=courses.flatMap((c,i)=>c.units.map((_,j)=>paused(i,j))).filter(Boolean).sort((a,b)=>b.time-a.time)
 if(!items.length)return ''
 return '<section class="resume"><small>SAQLANGAN DARS · SHU QURILMADA</small>'+items.map(x=>btn('<span>'+courses[x.c].name+' · '+courses[x.c].units[x.u].title+'<small>'+x.marks.length+' / 6 javob</small></span><b>'+(x.marks.length===6?'Natija':'Davom etish')+' →</b>','resumeFox('+x.c+','+x.u+')','wide')).join('')+'</section>'
}
function rememberAttempt(r,ok){
 const id=unitKey(r.id),queue=p.review??={},prev=queue[id]
 if(!prev&&ok)return
 if(prev&&ok&&prev.s>0&&prev.d>day())return
 const s=ok?Math.min(4,(prev?.s||0)+1):0
 queue[id]={s,d:day()+[0,1,3,7,0][s],t:Date.now()}
}
function reviewRows(c){
 return courses[c].units.flatMap(u=>u.rows).map(r=>{
 const id=c+'-'+r.id,info=p.review?.[id]||(p.errors[id]?{s:0,d:day(),t:0}:null)
 return info&&info.s<4?{...info,r}:null
 }).filter(Boolean).sort((a,b)=>a.d-b.d||a.t-b.t)
}
function due(c){return reviewRows(c).filter(item=>item.d<=day()).map(item=>item.r)}
function repeatNow(c){
 if(blocked())return
 p.c=c;save()
 const list=due(c).slice(0,6)
 if(!list.length){reviewCenter();return}
 start(-8,list)
}
function reviewCenter(){
 const all=courses.map((_,i)=>reviewRows(i))
 const mastered=Object.values(p.review||{}).filter(x=>x.s===4).length
 view(`<section class="card center">${back()}<h1>Takrorlash rejasi</h1><p>Xato javobni bugun qayta ishlang. To‘g‘ri topsangiz, keyingi takrorlash 1, 3 va 7 kunlik oraliqlarda keladi. Yana xato qilsangiz, shu savol bugungi ro‘yxatga qaytadi.</p><div class="tag">✓ Mustahkamlangan savollar · ${mastered}</div>
 ${all.map((rows,c)=>{
 if(!rows.length)return ''
 const count=due(c).length
 const topics=[...new Set(rows.map(item=>courses[c].units[Math.floor(item.r.id/6)].title))]
 return '<div class="studyRow"><b>'+courses[c].name+'</b><p>'+topics.join(' · ')+'</p>'+(count?btn('Bugun · '+count+' savol →','repeatNow('+c+')','primary wide'):'<small>Keyingi mashq · '+(rows[0].d-day())+' kundan keyin</small>')+'</div>'
 }).join('')||'<p>Hozir takrorlanadigan savol yo‘q.</p>'}
 ${btn('Fan tanlash','go(0)')}</section>`)
}
// Allow a horizontal gesture on a free part of the page only on the five tab roots.
let atTabRoot=false,swipeStart=null
function installStudyGestures(){
 main.addEventListener('touchstart',e=>{
  swipeStart=null
  if(!atTabRoot||e.touches.length!==1||!matchMedia('(max-width:900px)').matches)return
  if(e.target.closest('a,button,input,textarea,select,label,video,audio,canvas,[contenteditable],.fxspot,details'))return
  const {clientX:x,clientY:y}=e.touches[0]
  if(x>32&&x<innerWidth-32)swipeStart={x,y}
 },{passive:true})
 main.addEventListener('touchcancel',()=>{swipeStart=null},{passive:true})
 main.addEventListener('touchend',e=>{
  const start=swipeStart;swipeStart=null
  if(!atTabRoot||!start||e.touches.length||!e.changedTouches.length||window.getSelection()?.toString())return
  const {clientX:x,clientY:y}=e.changedTouches[0],dx=x-start.x,dy=y-start.y
  if(Math.abs(dx)<Math.max(68,innerWidth*.19)||Math.abs(dy)>Math.abs(dx)*.42)return
  const dest=tab+(dx<0?1:-1)
  if(dest>=0&&dest<5)go(dest)
 },{passive:true})
}
function scoreDial(value,total){
 const percent=Math.round(value*100/Math.max(1,total))
 return '<div class="xpDial" style="--pct:'+percent+'%"><b>'+percent+'%</b><small>'+value+' / '+total+'</small></div>'
}
function weekChart(days,kind){
 const title=kind==='good'?'To‘g‘ri javoblar':'XP'
 const amount=k=>Math.max(0,Number(p.days[k]?.[kind])||0)
 const sum=offset=>days.reduce((a,k)=>a+amount(k-offset),0)
 const now=sum(0),prev=sum(7),diff=now-prev,peak=Math.max(1,...days.map(amount))
 const delta=prev===0?(now?'Avvalgi haftada 0':'Hali natija yo‘q'):diff===0?'O‘zgarishsiz':(diff>0?'+':'−')+Math.abs(diff)+' · avvalgi 7 kunga nisbatan'
 return `<div class="chartValue"><strong>${now} ${kind==='good'?'ta':'XP'}</strong><small class="${diff>0?'upward':''}">${delta}</small></div>
 <div class="weekBars" aria-label="${title}">${days.map((k,i)=>{
  const date=new Date(k*86400000),n=amount(k)
  const label=i===6?'Bugun':date.getUTCDate()+'.'+String(date.getUTCMonth()+1).padStart(2,'0')
  return '<div style="--delay:'+i*45+'ms"><small>'+n+'</small><i style="height:'+Math.max(3,Math.round(n/peak*86))+'px;opacity:'+(n?1:.22)+'"></i><small>'+label+'</small></div>'
 }).join('')}</div>`
}
function switchStats(button,kind){
 const card=button.closest('.trend')
 card.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 card.querySelector('.chartLive').innerHTML=weekChart(Array.from({length:7},(_,i)=>day()-6+i),kind)
}
function trend(){
 const days=Array.from({length:7},(_,i)=>day()-6+i)
 const active=days.filter(k=>p.days[k]?.xp||p.days[k]?.good||p.days[k]?.seconds).length
 const topics=courses.reduce((n,c,i)=>n+c.units.filter((_,j)=>p.done[i+'-'+j]).length,0)
 const total=courses.reduce((n,c)=>n+c.units.length,0)
 return `<section class="trend"><div class="chartTitle"><h2>Oxirgi 7 kun</h2><div class="metricSwitch" role="group" aria-label="Ko‘rsatkich">
 <button type="button" aria-pressed="true" onclick="switchStats(this,'xp')">XP</button>
 <button type="button" aria-pressed="false" onclick="switchStats(this,'good')">To‘g‘ri javoblar</button></div></div>
 <div class="chartLive" aria-live="polite">${weekChart(days,'xp')}</div>
 <div class="chartSummary"><span>Faol kunlar <b>${active} / 7</b></span><span>Jami mavzular <b>${topics} / ${total}</b></span></div></section>`
}
function responseFace(ok){
 const id=Atlas.buddy(),face=Atlas.face(id)
 if(id!==0)return face
 const eyes=ok?'<path d="M27 57 Q36 42 45 57 M67 57 Q76 42 85 57" fill="none" stroke="#193452" stroke-linecap="round" stroke-width="4.5"/>':'<path d="M28 42L41 39M70 39L83 42" stroke="#444174" stroke-width="3" stroke-linecap="round"/>'
 const smile=ok?'<path fill="#21234e" d="M40 73Q56 80 72 73Q56 102 40 73"/><path fill="#ff88b4" d="M47 82Q56 77 65 82Q56 92 47 82"/>':'<path d="M46 78Q56 83 66 78" stroke="#283454" stroke-width="3" stroke-linecap="round" fill="none"/>'
 return face.replace('</svg>',eyes+smile+'</svg>')
}
function learningCard(){
 const count=courses.reduce((sum,_,i)=>sum+due(i).length,0)
 return '<div class="card">'+btn('↻ Takrorlash rejasi · '+count+' ta bugun','reviewCenter()','wide '+(count?'primary':'on'))+trend()+'</div>'
}

const promoStyle=document.createElement('style')
promoStyle.textContent=`
.fxspot{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:36% 1fr;align-items:center;margin:18px auto;width:100%;max-width:760px;min-height:206px;background:radial-gradient(ellipse at 20% 90%,#127eaa,transparent 55%),linear-gradient(125deg,#191853,#4624a6);color:white;border-radius:26px;text-align:left;box-shadow:0 6px 0 #21165a}
.fxspot .stage{height:185px;position:relative;display:grid;place-items:center;background:radial-gradient(circle,#46ddfb45 35%,transparent 36% 41%,#8ceeff49 41% 42%,transparent 43%)}
.fxspot .actor{width:132px;max-width:85%;filter:drop-shadow(0 10px 4px #08235c66);transform-origin:50% 92%}
.fxspot .actor svg{display:block;width:100%;height:auto}
.fxspot .token{position:absolute;right:6%;top:8%;font:bold 42px/1 system-ui;color:#fff199;text-shadow:0 3px #dc5b26;transform:rotate(12deg)}
.fxspot .copy{padding:18px 12px 18px 0}
.fxspot .badge{color:#9ff8fe;font:bold 10px/1.4 system-ui;letter-spacing:1.5px}
.fxspot .cuts{display:grid;margin:9px 0 14px;color:white;font:900 clamp(20px,3vw,30px)/1.12 system-ui;letter-spacing:-.6px}
.fxspot .cuts span{grid-area:1/1;align-self:center;opacity:0}
.fxspot .cuts span:last-child{opacity:1}
.fxspot a{display:inline-block;background:#9affdb;color:#112c48;padding:10px 16px;border-radius:13px;box-shadow:0 4px #32bbab;font:bold 14px system-ui;text-decoration:none}
.fxspot button{padding:0;width:32px;min-height:32px;border:0;border-radius:50%;background:#ffffff22;color:white;font:20px system-ui;box-shadow:none;vertical-align:middle}
.fxspot .closeSpot{position:absolute;right:8px;top:8px;z-index:2}
.fxspot .again{margin-left:9px}
.fxspot .starDot{position:absolute;color:#aafaff;font-style:normal;pointer-events:none}
.fxspot .track{position:absolute;bottom:0;left:0;width:100%;height:4px;background:#89f6df;transform-origin:left}
@keyframes spotHop{0%,32%,66%,100%{transform:translateY(0)}6%,39%,72%{transform:scale(1.07,.91)}13%,46%,79%{transform:translateY(-19px) rotate(-8deg)}20%,53%,86%{transform:scale(1.05,.95)}24%,57%,90%{transform:scale(1)}}
@keyframes spotCut{0%{opacity:0;transform:translateY(12px)}12%,86%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px)}}
@keyframes spotEnd{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
@keyframes spotPop{0%{opacity:0;transform:scale(.1)}30%{opacity:1;transform:scale(1.2) rotate(15deg)}100%{opacity:1;transform:scale(1)}}
@keyframes spotFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(prefers-reduced-motion:no-preference){
.fxspot.run .actor{animation:spotHop 7.5s ease-in-out}
.fxspot.run .cuts span{animation:spotCut 2.5s both}
.fxspot.run .cuts span:nth-child(2){animation-delay:2.5s}
.fxspot.run .cuts span:last-child{animation:spotEnd .4s 5s both}
.fxspot.run .token{animation:spotPop 1s .25s both}
.fxspot.run .starDot{animation:spotPop .9s var(--delay) 3 alternate both}
.fxspot.run .track{animation:spotFill 7.5s linear both}
}
@media(max-width:530px){.fxspot .copy{padding-top:35px}.fxspot .actor{width:95px}.fxspot .token{font-size:32px;top:14%}.fxspot a{font-size:12px;padding:9px}.fxspot .badge{letter-spacing:.7px}.fxspot .again{margin-left:5px}}
`
document.head.append(promoStyle)
let promoClosed=false
function showPromo(){
 const end=main.querySelector('#saved'),target=end||main.querySelector('#welcome .glassDashboard')
 const old=main.querySelector('.fxspot')
 if(!target||life.plan!=='free'||promoClosed){old?.remove();return}
 if(old)return
 const spot=document.createElement('aside')
 spot.className='fxspot'
 spot.setAttribute('aria-label','Reklama · Exam AI Go va Premium')
 spot.innerHTML=`<button type="button" class="closeSpot" aria-label="Reklamani yopish">×</button>
 <div class="stage" aria-hidden="true"><div class="actor">${fox}</div><b class="token">∞</b>
 ${[[11,19],[17,68],[85,71],[29,6],[76,81]].map(([x,y],i)=>'<i class="starDot" style="left:'+x+'%;top:'+y+'%;--delay:'+(.2+i*.3)+'s">✦</i>').join('')}</div>
 <div class="copy"><div class="badge">REKLAMA · EXAM AI</div>
 <div class="cuts"><span>Ko‘proq mashq qilasizmi?</span><span>Cheksiz jonlar.<br>Reklamasiz mashqlar.</span><span>Go yoki Premium<br>bilan davom eting</span></div>
 <a href="/?plans=1">Tariflarni ko‘rish ↗</a><button type="button" class="again" aria-label="Reklamani qayta ko‘rish">↻</button></div><div class="track"></div>`
 spot.querySelector('.closeSpot').onclick=()=>{promoClosed=true;spot.cleanup?.();spot.remove()}
 spot.querySelector('.again').onclick=()=>{spot.classList.remove('run');void spot.offsetWidth;spot.classList.add('run')}
 target.after(spot)
 if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.35)){spot.classList.add('run');io.disconnect()}},{threshold:.35})
 io.observe(spot);spot.cleanup=()=>io.disconnect()
 }else spot.classList.add('run')
}


// Local study tools. Assignment URLs contain only a course and a lesson number.
function foxTools(){
 return '<div class="fxTools">'+btn(gIcon('target')+' Shaxsiy reja','weekPlan()')+btn(gIcon('chart')+' Ota-ona hisoboti','familyWeek()')+btn(gIcon('book')+' O‘qituvchi','teacherLink()')+btn(gIcon('up')+' Do‘stni taklif qilish','inviteFox()')+'</div>'
}
async function classCall(action,data){
 const res=await fetch('/api/atlas',{method:'POST',headers:{'Content-Type':'application/json','X-Fox-Account':identity},body:JSON.stringify({action:'class-'+action,slot:activeSlot,...data}),signal:AbortSignal.timeout(20000)})
 const out=await res.json()
 if(!res.ok)throw Error(out.error||(res.status===401?'Hisobga qayta kiring.':'Bog‘lanib bo‘lmadi. Qayta urinib ko‘ring.'))
 return out
}
async function classPanel(c,u,action='list',token){
 const el=$('#classDesk')
 if(!el||identity==='guest'||el.getAttribute('aria-busy')==='true')return
 el.setAttribute('aria-busy','true')
 el.textContent='Yuklanmoqda…'
 try{
 const {jobs}=await classCall(action,{c,u,token})
 if(!el.isConnected)return
 el.innerHTML='<h2>Onlayn topshiriqlar · '+jobs.length+'/10</h2><p>7 kun · 100 ta profilgacha. Faqat ixtiyoriy yuborilgan eng yaxshi natijalar hisoblanadi.</p>'+btn('Tanlangan mavzudan topshiriq yaratish','classPanel('+c+','+u+',&quot;new&quot;)','wide primary')+btn('Yangilash','classPanel('+c+','+u+')')
 for(const j of jobs){
 const section=document.createElement('article')
 section.className='card'
 const url=location.origin+'/#lesson-'+j.c+'-'+j.u+'~'+j.token
 section.innerHTML='<h3>'+safe(courses[j.c].name)+' · '+safe(courses[j.c].units[j.u].title)+'</h3><small>Muddat: '+new Date(j.until).toLocaleString('uz-UZ')+'</small><p>'+j.n+' profil · O‘rtacha '+(j.n?Math.round(100*j.total/(6*j.n))+'%':'—')+' · Xatosiz '+j.perfect+'</p><label>Guruh havolasi<input readonly class="wide" style="width:100%;min-width:0"></label><button class="wide">Nusxalash</button><details><summary>Topshiriqni yopish</summary><p>Havola va hisobot o‘chadi.</p><button class="wide">Yopishni tasdiqlash</button></details>'
 const input=section.querySelector('input'),[copy,close]=section.querySelectorAll('button')
 input.value=url
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(url);copy.textContent='Nusxalandi'}catch{input.select();copy.textContent='Tanlangan havolani nusxalang'}}
 close.onclick=()=>classPanel(c,u,'close',j.token)
 el.append(section)
 }
 }catch(e){el.innerHTML='<p>'+safe(e.message)+'</p>'+btn('Ro‘yxatni yangilash','classPanel('+c+','+u+')')}
 finally{el.removeAttribute('aria-busy')}
}
function offerSubmission(token,c,u,answers){
 const el=document.createElement('section')
 el.className='card'
 el.innerHTML='<h3>Guruh topshirig‘i</h3><p>Yuborsangiz, ushbu dars javoblari serverda tekshiriladi. O‘qituvchi umumiy natijani ko‘radi. Ism va email ko‘rsatilmaydi.</p>'
 if(identity==='guest')el.insertAdjacentHTML('beforeend','<p>Yuborish uchun hisobga kiring va topshiriq havolasini qayta oching.</p><a href="/?login=1">Kirish</a>')
 else{
 const b=document.createElement('button')
 b.className='primary wide';b.textContent='Natijamni yuborish'
 b.onclick=async()=>{b.disabled=true;try{await classCall('send',{token,c,u,answers});el.textContent='✓ Natija yuborildi.'}catch(e){b.disabled=false;b.textContent=e.message}}
 el.append(b)
 }
 $('#saved').after(el)
}
function foxAssignment(){
 const m=/^#lesson-(\d{1,2})-(\d{1,2})(?:~([a-f0-9]{64}\.[a-f0-9]{32}))?$/.exec(location.hash)
 if(!m)return ''
 const c=+m[1],u=+m[2],lesson=courses[c]?.units[u]
 if(!lesson)return ''
 return '<section class="card"><small>TOPSHIRIQ · '+safe(courses[c].name)+'</small><h2>'+safe(lesson.title)+'</h2>'+(m[3]?'<p>Guruh topshirig‘i · Natijani yuborish ixtiyoriy. Yuborish uchun avval hisobga kiring.</p>':'')+btn('Darsni ochish →','openAssignment('+c+','+u+')','primary wide')+btn('Yopish','dismissLesson()','mini')+'</section>'
}
function dismissLesson(){history.replaceState(null,'',location.pathname+location.search);go(0)}
function openAssignment(c,u){
 if(blocked())return
 p.c=c;save()
 const token=location.hash.startsWith('#lesson-'+c+'-'+u+'~')&&foxAssignment()?location.hash.split('~')[1]:undefined
 start(u,undefined,token)
}
function shareLink(url){
 return '<label>Havola<input class="wide" id="fxLink" readonly value="'+safe(url)+'"></label>'+btn('Havolani nusxalash','copyFoxLink()','primary wide')+'<p role="status" id="fxCopied"></p>'
}
async function copyFoxLink(){
 const input=$('#fxLink'),out=$('#fxCopied')
 try{await navigator.clipboard.writeText(input.value);out.textContent='Havola nusxalandi.'}
 catch{input.focus();input.select();out.textContent='Havolani tanlab, nusxalang.'}
}
function inviteFox(){
 view('<section class="card center">'+back()+'<h1>Do‘stni taklif qilish</h1><p>Do‘stingizga Exam AI havolasini yuboring. Birga o‘ynash uchun bellashuv xonasini oching va kodni ulashing.</p>'+shareLink(location.origin+'/')+btn('Bellashuv ochish','go(2)')+btn('Liga va do‘stlar','Atlas.social()')+'</section>')
}
function teacherLink(c=p.c,u=0){
 const item=courses[c].units[u]
 view('<section class="center card">'+back()+'<h1>O‘qituvchi uchun topshiriq</h1><label>Fan<select class="wide" onchange="teacherLink(+this.value,0)">'+courses.map((x,i)=>'<option value="'+i+'" '+(i===c?'selected':'')+'>'+safe(x.name)+'</option>').join('')+'</select></label><label>Mavzu<select class="wide" onchange="teacherLink('+c+',+this.value)">'+courses[c].units.map((x,i)=>'<option value="'+i+'" '+(i===u?'selected':'')+'>'+safe(x.title)+'</option>').join('')+'</select></label><p>'+item.rows.length+' savol · Oddiy havola natijalarni yig‘maydi.</p>'+shareLink(location.origin+'/#lesson-'+c+'-'+u)+'<details><summary>Savollarni ko‘rish</summary><ol>'+item.rows.map(r=>'<li>'+safe(r.q)+'</li>').join('')+'</ol></details><section id="classDesk" aria-live="polite">'+(identity==='guest'?'<h2>Onlayn topshiriqlar</h2><p>Guruh natijalarini ko‘rish uchun hisobga kiring.</p><a href="/?login=1">Google orqali kirish</a>':'')+'</section></section>')
 classPanel(c,u)
}
function familyNumbers(){
 return Array.from({length:7},(_,i)=>{
 const v=p.days[day()-6+i]||{}
 return [v.seconds||0,v.good||0,v.xp||0,v.perfect||0]
 })
}
function familyControls(){
 if(identity==='guest')return '<p>Ota-onangizga hisobot havolasini berish uchun hisobga kiring.</p><a class="btn wide" href="/?login=1">Google orqali kirish</a>'
 return '<section class="card"><h2>Ota-onaga ulashish</h2><p>Faqat so‘nggi 7 kunning daqiqalari, to‘g‘ri javoblari, XP va xatosiz mashqlari ulashiladi. Keyingi mashqlar avtomatik qo‘shilmaydi.</p><p>Havola 24 soat amal qiladi. Birinchi ochgan boshqa hisobga bog‘lanadi. Faqat ota-onangizga bering.</p><div id="familyStatus" aria-live="polite"></div></section>'
}
async function familyManage(action='status'){
 if(identity==='guest')return
 const el=$('#familyStatus')
 if(!el||el.getAttribute('aria-busy')==='true')return
 el.setAttribute('aria-busy','true')
 el.textContent='Tekshirilmoqda…'
 try{
 const data=await classCall('family-'+action,action==='publish'?{week:familyNumbers()}:{})
 if(!el.isConnected)return
 el.innerHTML=data.token?'<p>'+(data.opened?'Hisobot ochilgan':'Hali ochilmagan')+' · '+new Date(data.until).toLocaleString('uz-UZ')+' gacha</p>'+shareLink(location.origin+'/#family-'+data.token)+btn('Ulashishni to‘xtatish','familyManage(&quot;stop&quot;)'):(action==='stop'?'<p>Havola yopildi.</p>':'')+btn('24 soatlik havola yaratish','familyManage(&quot;publish&quot;)','primary wide')
 }catch(e){el.innerHTML='<p>'+safe(e.message)+'</p>'+btn('Qayta tekshirish','familyManage()')}
 finally{el.removeAttribute('aria-busy')}
}
function familyInbox(){
 const m=/^#family-([a-f0-9]{64}\.[a-f0-9]{32})$/.exec(location.hash)
 if(!m)return false
 view('<section class="card center">'+btn('Bosh sahifa','dismissLesson()','mini')+'<h1>Ota-ona hisoboti</h1><div id="familyInbox" aria-live="polite">'+(identity==='guest'?'<p>O‘z Google hisobingizga kiring, so‘ng sizga kelgan havolani qayta oching.</p><a href="/?login=1">Kirish</a>':'<p>Ochilgach hisobot faqat joriy Google hisobiga bog‘lanadi. Havolani boshqalarga bermang.</p>'+btn('Hisobotni ochish','familyRead()','primary wide'))+'</div></section>')
 return true
}
async function familyRead(){
 const el=$('#familyInbox')
 const token=location.hash.slice(8)
 el.textContent='Yuklanmoqda…'
 try{
 const {week,day:last,until}=await classCall('family-read',{token})
 if(!el.isConnected)return
 const sum=i=>week.reduce((s,row)=>s+row[i],0)
 el.innerHTML='<small>7 KUN · '+new Date(until).toLocaleString('uz-UZ')+' gacha</small><h2>'+Math.floor(sum(0)/60)+' daqiqa · '+sum(1)+' ta to‘g‘ri javob</h2><p>'+sum(2)+' XP · '+sum(3)+' ta xatosiz mashq</p><table style="width:100%;font-size:14px"><thead><tr><th>Sana</th><th>Daq.</th><th>To‘g‘ri</th><th>XP</th><th>Xatosiz</th></tr></thead><tbody>'+week.map((r,i)=>'<tr><th style="padding:9px 0">'+new Date((last-6+i)*86400000).toISOString().slice(5,10).split('-').reverse().join('.')+'</th>'+r.map((n,k)=>'<td>'+safe(k===0?Math.floor(n/60):n)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }catch(e){el.innerHTML='<p>'+safe(e.message)+'</p>'+btn('Qayta tekshirish','familyRead()')}
}
function familyWeek(){
 const days=Array.from({length:7},(_,i)=>day()-6+i),values=days.map(n=>p.days[n]||{})
 const sum=k=>values.reduce((s,v)=>s+(Number(v[k])||0),0)
 const max=Math.max(1,...values.map(v=>v.xp||0))
 view('<section class="center card">'+back()+'<small> OXIRGI 7 KUN · '+label()+'</small><h1>Ota-ona hisoboti</h1><p>Tanlangan profil · barcha fanlar</p><h2>'+Math.floor(sum('seconds')/60)+' daqiqa · '+sum('good')+' ta to‘g‘ri javob</h2><p>'+sum('xp')+' XP · '+sum('perfect')+' ta xatosiz mashq</p>'+days.map((n,i)=>'<div class="fxDay"><span>'+new Date(n*86400000).toISOString().slice(5,10).split('-').reverse().join('.')+'</span>'+bar(values[i].xp||0,max)+'<b>'+(values[i].xp||0)+' XP</b></div>').join('')+'<p>Takrorlash kerak: '+courses.reduce((s,_,i)=>s+due(i).length,0)+' ta savol.</p>'+btn('Profil tanlash','profiles()')+btn('Dars natijalari','reportFox()')+familyControls()+'</section>')
 familyManage()
}
function weekPlan(){
 const pending=due(p.c).length,n=next(),minutes=p.minutes||10
 const topics=course.units.filter((_,i)=>!done(i)).map(x=>x.title)
 const plan=Array.from({length:7},(_,i)=>i===6?'Aralash sinov':i===3?'Xatolarni takrorlash':i===0&&pending?pending+' ta savolni takrorlash':topics.shift()||'Aralash mashq')
 view('<section class="center card">'+back()+'<h1>Shaxsiy reja</h1>'+select().replace('go(tab)','weekPlan()')+'<p>'+minutes+' daqiqa / kun · Natijaga qarab yangilanadi</p>'+plan.map((x,i)=>'<p><b>'+(i?i+1+'-kun':'Bugun')+'</b> · '+safe(x)+'</p>').join('')+btn('Bugungi mashq →',pending?'repeatNow('+p.c+')':'start('+n+')','primary wide')+(life.plan==='free'?'<a href="/?plans=1">Ziyo AI tavsiyasi · Go va Premium</a>':btn('Ziyo AI bilan rejani aniqlashtirish','planAdvice(this)'))+'<p id="fxAdvice" role="status" style="white-space:pre-line"></p></section>')
}
async function planAdvice(button){
 const out=$('#fxAdvice');button.disabled=true;out.textContent='Ziyo reja tayyorlayapti…'
 try{
 const message='O‘zbek tilida 7 kunlik qisqa o‘quv rejasi tuz. Fan: '+course.name+'. Kuniga '+(p.minutes||10)+' daqiqa. Tugallangan mavzular: '+course.units.filter((_,i)=>done(i)).length+'. Takrorlash uchun '+due(p.c).length+' savol. Keyingi mavzu: '+(course.units[next()]?.title||'umumiy takrorlash')+'. Har kun uchun aniq mashq yoz.'
 const r=await fetch('/api/ziyo-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:[]}),signal:AbortSignal.timeout(35000)})
 const data=await r.json()
 out.textContent=r.ok&&data.reply?data.reply:data.error||'Tavsiya olinmadi.'
 }catch{out.textContent='Aloqani tekshirib, qayta urinib ko‘ring.'}finally{button.disabled=false}
}
const foxSkins=['🐯','🐬','🦉','🐲']
function skinKey(){return key+'.looks'}
function looks(){return readJSON(skinKey(),{})||{}}
// Keep the original avatar ID compatible with previously saved cloud profiles.
function avatarIcon(value){return value==='🦊'?'🐺':value}
function currentFace(){return (typeof Olmos!=='undefined'&&Olmos.icon())||foxSkins[looks().active]||avatarIcon(p.avatar)}
function wardrobe(){
 const own=looks()
 return '<h3>Avatarlar · shu qurilmada</h3><div class="fxTools">'+foxSkins.map((icon,i)=>btn(icon+' '+(own.active===i?'Tanlangan':own[i]?'Tanlash':(i+1)*10+' ★'),'wearFox('+i+')')).join('')+'</div><p id="skinStatus" role="status"></p>'
}
function wearFox(i){
 const own=looks(),cost=own[i]?0:(i+1)*10
 if(!foxSkins[i]||p.gems<cost){$('#skinStatus').textContent='Yana '+(cost-p.gems)+' yulduz kerak.';return}
 own[i]=true;own.active=i
 try{localStorage.setItem(skinKey(),JSON.stringify(own))}catch{$('#skinStatus').textContent='Saqlab bo‘lmadi.';return}
 p.gems-=cost;go(3)
}
const fxStyle=document.createElement('style')
fxStyle.textContent='.fxTools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px auto}.fxTools button{min-width:0;white-space:normal;overflow-wrap:anywhere;margin:0;padding:12px 6px;font-size:clamp(13px,2vw,16px)}.fxDay{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:12px;align-items:center;margin:15px 0}.fxDay progress{width:100%;min-width:0;margin:0}.fxUpgrade{display:flex;justify-content:center;margin:10px auto 18px}.fxUpgrade a{display:inline-flex;align-items:center;justify-content:center;text-align:center;border-radius:999px;padding:13px 24px;color:#fff;background:linear-gradient(110deg,#4937b3,#7430a3);font-weight:800;text-decoration:none;box-shadow:0 4px 0 #321d70}.fxUpgrade a:active{transform:translateY(2px)}@media(max-width:520px){.fxUpgrade a{font-size:15px}.card select,#fxLink{min-width:0;max-width:100%;box-sizing:border-box}.fxDay{font-size:13px}}'
document.head.append(fxStyle)
function mobileShortcut(){
 if(!started||quiz||familyInbox())return
 const open=new Map([['#olmos',()=>Olmos.open()],['#savol',()=>Atlas.wolfChat()],['#kunlik',()=>Atlas.daily()],['#mashq',()=>go(1)],['#bellashuv',()=>go(2)],['#vazifalar',()=>go(3)],['#profil',()=>go(4)],['#family',familyWeek],['#week',weekPlan],['#review',reviewCenter],['#teacher',teacherLink]]).get(location.hash)
 if(!open)return
 window.history.replaceState(null,'',location.pathname+location.search)
 open()
}
window.addEventListener('hashchange',()=>{if(started&&!quiz&&foxAssignment())go(0);else mobileShortcut()})
function networkBanner(){
 const el=document.getElementById('fxNetwork')
 if(navigator.onLine){el?.remove();return}
 if(el)return
 const note=document.createElement('div')
 note.id='fxNetwork';note.className='card center';note.setAttribute('role','status')
 note.innerHTML='Internet uzildi. <a href="/atlas-offline.html">Oflayn mashqlarga o‘tish →</a>'
 main.before(note)
}
window.addEventListener('online',networkBanner)
window.addEventListener('offline',networkBanner)
networkBanner()

installStudyGestures()
refreshLife(true)
