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
 course=courses[p.c]
 if(p.last&&day()-p.last>1+p.freeze)p.streak=0
 document.body.classList.toggle('night',!!p.night)
 $('.stats').innerHTML='<span title="Ketma-ket kunlar">🔥 '+p.streak+'</span><span>⚡ '+p.xp+'</span><span>💎 '+p.gems+'</span>'
 try{localStorage.setItem(key,JSON.stringify(p))}catch{$('.stats').title='Saqlash imkonsiz'}
}
$('#theme').onclick=()=>{p.night=!p.night;save()}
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
function view(s){main.innerHTML=s;paint();scrollTo(0,0)}
function go(n){
 epoch++;clearInterval(timer);window.speechSynthesis?.cancel();quiz=null;room=null;tab=n;save()
 $('nav').innerHTML=['🏡 Yo‘l','🎧 Mashq','🏆 Bellashuv','🎯 Vazifalar','🦊 Profil'].map((s,i)=>btn('<b>'+s.split(' ')[0]+'</b>'+s.split(' ')[1],'go('+i+')',i===n?'on':'')).join('')
 ;[home,practice,battle,quests,profile][n]()
}
function tasks(){
 let d=today()
 return [[p.goal+' XP yig‘ing',d.xp,p.goal],['2 ta dars tugating',d.n,2],['10 ta to‘g‘ri javob',d.good,10]].map(([s,v,m])=>'<div class="row"><small>'+s+'</small><b>'+(v>=m?'✅':v+'/'+m)+'</b></div>'+bar(v,m)).join('<br>')
}
function home(){
 let n=next(),i=n<0?3:n
 view(`<div class="grid"><div><div class="hero">${fox}<small>EXAM FOX • ${course.icon}</small><h1>${n<0?'Kursni tugatdingiz!':p.xp?'Yana bir qadam!':'Salom, men Fox!'}</h1><p>${n<0?'Endi aralash sinovga tayyormisiz?':course.units[i].title+' · 6 savol'}</p>${btn(n<0?'Sinovni boshlash →':p.xp?'Davom etish →':'Boshlash →',n<0?'start(-1)':!p.xp?'onboarding()':'start('+i+')','')}</div>
 <section class="card"><div class="row">${select()}<small>${n<0?4:n} / 4 mavzu</small></div>${bar(n<0?4:n,4)}
 <div class="path"><svg viewBox="0 0 100 336" preserveAspectRatio="none"><path d="M12 0 C12 56 35 56 35 112 S12 168 12 224 S35 280 35 336" fill="none" stroke="var(--edge)" stroke-width="8" vector-effect="non-scaling-stroke" stroke-dasharray="4 10" stroke-linecap="round"/></svg>
 ${course.units.map((u,j)=>`<div class="station" style="--x:${j%2?35:12}%"><button aria-label="${u.title}" ${done(j)||j===n?'onclick="start('+j+')"':'disabled'} class="${done(j)?'done':j===n?'now':''}">${done(j)===6?'👑':done(j)?'✓':j===n?'▶':'🔒'}</button><span><small>0${j+1} · ${done(j)===-1?'SINOV':done(j)?done(j)+'/6':j===n?'BOSHLASH':'YOPIQ'}</small>${u.title}</span></div>`).join('')}</div>
 ${n<0?btn('🏅 Kurs guvohnomasi','certificate()','wide primary'):'<p>Keyingi mavzuni ochish uchun 6 tadan kamida 4 ta to‘g‘ri javob bering.</p>'}</section></div>
 <aside><div class="card"><h2>🦊 Exam Fox</h2><p>3 ta xatodan keyin jonlar 1 soatda tiklanadi. Go va Premiumda jonlar cheksiz.</p>${foxControl()}</div><div class="card"><h2>🎯 Bugungi vazifalar</h2>${tasks()}${btn('Mukofotlar →','go(3)')}</div><div class="card"><h2>⚔️ Do‘st bilan duel</h2><p>Bir xil 6 savol. Kim ko‘proq to‘g‘ri topadi?</p>${btn('Bellashuvga kirish','go(2)','wide primary')}</div><div class="card"><h2>🤖 Ziyo</h2><p>Qiyin mavzuni birga tahlil qiling.</p><a href="/?ziyo=1">AI ustozga savol berish ↗</a></div></aside></div>`)
}
function errors(){return course.units.flatMap(u=>u.rows).filter(r=>p.errors[unitKey(r.id)])}
function practice(){view(`<section class="center card"><h1>Mashq maydoni</h1>${select()}${btn('🧩 Juftini toping','matchPairs()')}${course.lang?btn('📖 Audio hikoya','story()'):''}${btn('🔄 Xatolarim · '+errors().length,'start(-2)')}${btn('⏱ Tezkor sinov · 60 soniya','start(-3)')}${btn('🏆 Aralash sinov · 12 savol','start(-1)')}${course.lang?btn('🎧 Tinglash','start(-4)')+btn('✍️ Yozish','start(-5)')+btn('🧩 Gap tuzish','start(-6)')+btn('🎙 Talaffuz','voice()'):''}<a class="btn wide" href="/?mock=1">Imtihon sinovlari ↗</a><a class="btn wide" href="/?ziyo=1">Ziyo AI bilan suhbat ↗</a></section>`)}
function say(q){if(!window.speechSynthesis)return; speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(q);a.lang=course.lang;a.rate=.85;speechSynthesis.speak(a)}
function voice(){if(blocked())return;let r=mix(course.units[2].rows)[0]
 view('<div class="card center">'+back()+fox+'<h2>'+r.q+'</h2><p>'+r.a+'</p><button id="play">🔊 Tinglash</button><button id="mic" class="primary wide">🎙 Gapirish</button><p id="heard" role="status"></p>'+btn('Keyingi ibora','voice()')+'</div>')
 $('#play').onclick=()=>say(r.q)
 let Rec=window.SpeechRecognition||window.webkitSpeechRecognition,out=$('#heard')
 $('#mic').onclick=()=>{if(!Rec){out.textContent='Brauzeringiz nutqni tanimaydi. Iborani tinglab, takrorlang.';return}
 let rec=new Rec();rec.lang=course.lang;rec.onresult=e=>{let t=e.results[0][0].transcript;out.textContent=(norm(t)===norm(r.q)?'✅ Mos keldi. ':'Qayta urinib ko‘ring. ')+t};rec.onerror=()=>out.textContent='Nutq aniqlanmadi. Mikrofon ruxsatini tekshiring.';out.textContent='Tinglayapman…';rec.start()}
}
const norm=t=>t.toLowerCase().trim().replace(/[‘’`ʻ]/g,"'").replace(/[.?!,]/g,'').replace(/\s+/g,' ')
function start(mode,list){
 if(blocked())return
 talk("Boshladik! Har bir savolni diqqat bilan o‘qing.")
 if(mode===-7)list=course.units.flatMap(u=>mix(u.rows).slice(0,3))
 let all=course.units.flatMap(u=>u.rows),rows=list||mix(mode>=0?course.units[mode].rows:mode===-2?errors():mode===-6?all.slice(12):all).slice(0,mode===-1?12:6)
 if(!rows.length){view('<div class="card center">'+fox+'<h2>Hozircha xato yo‘q!</h2>'+back()+'</div>');return}
 quiz={mode,rows,i:0,score:0,wrong:[],end:Date.now()+60000}
 if(mode===-3)timer=setInterval(()=>{if(sending)return;if(Date.now()>=quiz.end)finish();else if($('#clock'))$('#clock').textContent=Math.ceil((quiz.end-Date.now())/1000)+' s'},250)
 question()
}
function question(){
 if(blocked())return
 let {mode,rows,i}=quiz,r=rows[i],u=course.units[Math.floor(r.id/6)],listen=mode===-4&&window.speechSynthesis,build=mode===-6,write=mode===-5
 quiz.lock=false
 let opts=mix([r.a,...mix([...new Set(u.rows.map(x=>x.a))].filter(a=>a!==r.a)).slice(0,3)])
 view(`<section class="card center"><div class="row">${btn('✕','go(tab)','mini')}<b>${i+1} / ${rows.length}</b><b id="clock">${mode===-3?Math.ceil((quiz.end-Date.now())/1000)+' s':'✓ '+quiz.score}</b></div>${bar(i,rows.length)}<p>${write?'Tarjimani yozing':build?'So‘zlarni tartiblang':listen?'Tinglang va tarjimani toping':u.title}</p><h1>${listen?'🎧':build||write?r.a:r.q}</h1>${course.lang&&!build&&!write?'<button id="say" class="mini">🔊 Tinglash</button>':''}<div id="choices"></div><div id="feedback" role="status"></div></section>`)
 if($('#say')){$('#say').onclick=()=>say(r.q);if(listen){say(r.q);$('#say').insertAdjacentHTML('afterend','<details><summary>Matnni ko‘rish</summary>'+r.q+'</details>')}}
 let box=$('#choices')
 if(build||write){
 box.innerHTML='<input class="wide" aria-label="Javob" autocomplete="off" '+(build?'readonly':'')+'><div id="words"></div><button class="primary wide" id="check">Tekshirish</button>'
 let input=box.querySelector('input')
 if(build){mix(r.q.split(' ')).forEach(w=>{let b=document.createElement('button');b.textContent=w;b.onclick=()=>{input.value=(input.value+' '+w).trim();b.disabled=true};$('#words').append(b)});$('#words').insertAdjacentHTML('beforeend',btn('↺','question()','mini'))}
 $('#check').onclick=()=>{if(input.value.trim())answer(norm(input.value)===norm(r.q),r.q)}
 input.onkeydown=e=>{if(e.key==='Enter')$('#check').click()}
 }else opts.forEach((v,j)=>{let b=document.createElement('button');b.className='answer';b.textContent='ABCD'[j]+'   ·   '+v;b.onclick=()=>{box.querySelectorAll('button').forEach((x,k)=>{if(opts[k]===r.a)x.classList.add('yes')});if(v!==r.a)b.classList.add('no');answer(v===r.a,r.a,j)};box.append(b)})
}
function answer(ok,correct,index){
 if(!quiz||quiz.lock||sending)return
 quiz.lock=true
 let r=quiz.rows[quiz.i]
 document.querySelectorAll('#choices button,#choices input').forEach(x=>x.disabled=true)
 if(ok){quiz.score++;(quiz.passed??=[]).push(r.id);delete p.errors[unitKey(r.id)]}else{quiz.wrong.push(r);p.errors[unitKey(r.id)]=true}
 save();beep(ok);talk(ok?"Ajoyib! To‘g‘ri javob.":"Javobni ko‘rib chiqamiz. "+r.why);if(!ok)lose()
 $('#feedback').innerHTML='<div class="feedback '+(ok?'yes':'no')+'"><b>'+(ok?'Ajoyib!':'Javob: '+correct)+'</b><br>'+r.why+'</div>'+btn(quiz.i+1===quiz.rows.length?'Natija':'Davom etish →','advance()','primary wide')
 $('#feedback').scrollIntoView({block:'nearest'})
}
function advance(){if(sending||!quiz?.lock)return;if(++quiz.i===quiz.rows.length)finish();else question()}
function finish(){
 if(blocked())return
 clearInterval(timer)
 let {score,rows,mode,wrong,passed=[]}=quiz;quiz=null
 if(mode===-7)for(let j=0;j<4;j++){
 if(passed.filter(id=>Math.floor(id/6)===j).length<3)break
 if(!done(j))p.done[unitKey(j)]=-1
 }
 let d=today(),xp=score*(p.boost?20:10),perfect=score===rows.length
 if(score){if(p.last!==day()){if(p.streak&&day()-p.last===2)p.freeze=0;p.streak++;p.last=day()}
 p.boost=false;p.xp+=xp;d.xp+=xp;d.good+=score;d.n++;if(perfect){d.perfect++;p.gems+=5;party()}p.gems+=score}
 if(mode>=0&&score>=4)p.done[unitKey(mode)]=Math.max(done(mode)||0,score)
 save()
 view(`<div class="card center">${fox}<h1>${perfect?'Mukammal!':mode>=0&&score<4?'Yana bir urinib ko‘ramiz!':'Mashq tugadi!'}</h1><h2>${score} / ${rows.length} · ${Math.round(100*score/rows.length)}%</h2><p>⚡ +${xp} XP · 💎 +${score+(perfect?5:0)} · 🔥 ${p.streak} kun</p>${wrong.map(r=>'<p>'+r.q+' → <b>'+r.a+'</b></p>').join('')}${btn('Xaritaga qaytish','go(0)','primary wide')}${mode!==-2||errors().length?btn('Takrorlash','start('+mode+')'):''}${next()<0?btn('Guvohnoma','certificate()'):''}</div>`)
}
function quests(){
 let d=today(),ready=d.xp>=p.goal&&d.good>=10&&d.n>=2
 view(`<div class="center"><section class="card"><h2>🎯 Kunlik topshiriqlar</h2>${tasks()}${d.claim?'🎁 Mukofot olindi':ready?btn('🎁 20 olmos olish','claim()','primary wide'):'<p>Uchala vazifani bajaring va 20 olmos oling.</p>'}</section>
 <section class="card"><h2>Do‘kon · 💎 ${p.gems}</h2><p>Olmoslar faqat mashqlarda yig‘iladi.</p>${p.freeze?'❄️ Bir kunlik himoya faol':btn('❄️ Seriyani bir kun saqlash · 30 💎','buy(30)')}${p.boost?'<p>⚡ Keyingi darsda 2× XP faol</p>':btn('⚡ Keyingi darsda 2× XP · 15 💎','buy(15)')}<p id="note" role="status"></p></section></div>`)
}
function buy(cost){if(p.gems<cost){$('#note').textContent='Yana '+(cost-p.gems)+' ta olmos kerak.';return}p.gems-=cost;if(cost===30)p.freeze=1;else p.boost=true;go(3)}
function claim(){let d=today();if(!d.claim&&d.xp>=p.goal&&d.good>=10&&d.n>=2){d.claim=true;p.gems+=20;party();go(3)}}
function profile(){
 let week=Array.from({length:7},(_,i)=>day()-6+i)
 view(`<section class="card center"><h1>${p.avatar} Mening profilim</h1>${['🦊','🐼','🦁','🐣'].map((v,i)=>btn(v,'avatar('+i+')','mini')).join(' ')}
 <h2 style="margin-top:20px">${leagues[Math.min(9,Math.floor(p.xp/250))]} · ${p.xp} XP</h2>${bar(p.xp>=2250?250:p.xp%250,250)}<p>${p.xp>=2250?'Eng yuqori unvon':'Keyingi unvongacha '+(250-p.xp%250)+' XP'}</p>
 <h3>Oxirgi 7 kun</h3><div class="row">${week.map(i=>'<small>'+new Date(i*86400000).getUTCDate()+'<br>'+(p.days[i]?.xp?'🔥':'○')+'</small>').join('')}</div><p>${week.reduce((v,i)=>v+(p.days[i]?.xp||0),0)} XP · ${Object.keys(p.done).length} / 20 mavzu</p>
 ${courses.map((c,i)=>'<div class="row"><b>'+c.name+'</b><small>'+c.units.filter((_,j)=>p.done[i+'-'+j]).length+'/4</small></div>').join('')}
 <hr><label>Kunlik maqsad <select onchange="p.goal=+this.value;save()">${[10,30,50,100].map(v=>'<option '+(p.goal===v?'selected':'')+' value="'+v+'">'+v+' XP</option>').join('')}</select></label>
 ${btn('Ovoz effektlari: '+(p.sound?'yoqilgan':'o‘chiq'),'p.sound=!p.sound;go(4)')}<p>Natijalar faqat shu brauzerda saqlanadi. Umumiy qurilmada boshqa foydalanuvchilar ham ularni ko‘rishi mumkin.</p><a href="/">Exam AI bosh sahifasi</a></section>`)
}
function avatar(i){p.avatar=['🦊','🐼','🦁','🐣'][i];go(4)}
function certificate(){if(next()>=0)return
 view('<div class="card center" style="border:6px double var(--main)">'+fox+'<h1>Exam AI Learn</h1><h2>Kursni tugatish guvohnomasi</h2><input placeholder="Ismingiz" aria-label="Ismingiz"><h2>'+course.name+'</h2><p>4 ta mavzu yakunlandi. To‘liq ball olingan mavzular: '+course.units.filter((u,i)=>done(i)===6).length+' / 4</p><p>'+new Date().toLocaleDateString()+' · Shaxsiy mashq natijasi. Rasmiy hujjat emas.</p>'+btn('Chop etish / PDF','print()','primary wide')+back()+'</div>')}
function battle(){view(`<section class="center card">${fox}<h1>Do‘stlar bellashuvi</h1><p>2–8 ishtirokchi · 6 savol · 10 daqiqa. Xona oching va kodni do‘stlaringizga bering. Natija barcha qatnashchilarga ko‘rinadi.</p>${select()}${btn('Xona yaratish','enter(true)','primary wide')}<input id="code" maxlength="8" placeholder="Xona kodi" aria-label="Xona kodi">${btn('Kod bilan kirish','enter(false)')}<p id="status" role="status"></p><hr>${btn('Ikki kishi bir qurilmada','localGame()')}<p>Xona vaqtinchalik. Server yangilansa yoki sahifani yopsangiz, o‘yin uzilishi mumkin.</p></section>`)}
async function api(data){
 let r=await fetch(data.create!==undefined?'/api/fox-room/create':'/api/fox-room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
 if(r.status===423){applyLife(await r.json());blocked();throw Error()}
 if(!r.ok)throw Object.assign(Error(),{status:r.status})
 const payload=await r.json();applyLife(payload.life);if(payload.life?.left===0)blocked();return payload
}
async function enter(create){if(blocked())return;
 let e=++epoch,code=$('#code').value.trim().toUpperCase()
 $('#status').textContent='Ulanmoqda…'
 try{let result=await api(create?{create:Number(p.c)}:{code,join:true});if(e!==epoch)return;room=result;drawRoom();timer=setInterval(()=>sync(),2500)}
 catch(err){if(e===epoch)$('#status').textContent=({404:create?'Xona yaratish xizmati vaqtincha mavjud emas.':'Xona topilmadi. Kodni tekshiring.',409:'Xona to‘la.',429:'Xonalar band. Birozdan so‘ng urinib ko‘ring.'})[err.status]||'Ulanish xatosi ('+(err.status||err.name)+'). Qayta urining yoki bir qurilmada o‘ynang.'}
}
let busy=false
async function sync(choice){
 if(!room||busy||blocked())return
 busy=true;let e=epoch
 try{let result=await api({code:room.code,token:room.token,choice,step:room.step});if(e!==epoch)return
 let changed=result.step!==room.step;room={...room,...result}
 if(changed)drawRoom();else $('#rank').innerHTML=rank()
 $('#status').textContent=''
 }catch{if(e===epoch)$('#status').textContent='Aloqa uzildi yoki xona yopildi.'}finally{busy=false}
}
function rank(){return [...room.players].sort((a,b)=>b.score-a.score).map(x=>'<div class="row"><b>'+(x.id===room.me?'Siz':'O‘yinchi '+x.id)+'</b><span>'+x.score+' ball · '+x.step+'/6</span></div>').join('')}
function drawRoom(){view(`<div class="card center">${back()}<h2>Xona · ${room.code}</h2><p>${courses[room.c].name} · ${room.step} / 6</p>${room.q?'<h2>'+room.q+'</h2>'+room.options.map((a,i)=>btn(a,'sync('+i+')','answer')).join(''):'<h2>🏁 Siz yakunladingiz!</h2>'}<p id="status" role="status"></p><div id="rank">${rank()}</div></div>`)}
function onboarding(){
 view(`<section class="center card">${fox}<h1>Fox bilan boshlang</h1><p>Fanni va kunlik maqsadingizni tanlang. Har bir to‘g‘ri javob 10 XP.</p>${select().replace('go(tab)','onboarding()')}<h3 style="margin-top:20px">Kunlik maqsad</h3>${[10,30,50,100].map(x=>btn(x+' XP','p.goal='+x+';onboarding()',x===p.goal?'mini on':'mini')).join(' ')}<p style="margin-top:20px">Birinchi darsdan boshlang yoki mavzularni sinov bilan oching.</p>${btn('Birinchi dars','start(0)','primary wide')}${btn('Darajani tekshirish','start(-7)')}${back()}</section>`)
}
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
 if(!manual&&!p.narrate)return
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
 p.narrate=!p.narrate;save()
 if(p.narrate)talk('Salom! Men Exam Fox. Bugun '+course.name+' fanidan '+p.goal+' ball yig‘amiz.',true)
 else window.speechSynthesis?.cancel()
 goAfterSpeech()
}
function goAfterSpeech(){document.querySelectorAll('.fox-voice').forEach(b=>b.textContent=p.narrate?'🔊 Fox ovozi: faol':'🔈 Foxni tinglash')}
const foxControl=()=>btn(p.narrate?'🔊 Fox ovozi: faol':'🔈 Foxni tinglash','toggleFox()','mini fox-voice')
function paint(){
 if(!life)return
 $('#lives').textContent='❤️ '+(life.left===null?'∞':life.left+'/3')
 $('#lives').title=life.plan.toUpperCase()+' · 3 xatodan keyin 1 soat tanaffus'
 const ad=$('#sponsor')
 ad.hidden=life.plan!=='free'||tab!==0||!!quiz||!$('.hero')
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
 const res=await fetch('/api/fox-status',{cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(identity&&identity!==data.profileId){location.reload();return}
 identity=data.profileId
 applyLife(data)
 if(!started){
 key='examFox.v1'+(identity==='guest'?'':':'+identity)
 try{Object.assign(p,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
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
 started=true;go(0)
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
 const res=await fetch('/api/fox-miss',{method:'POST',signal:AbortSignal.timeout(12000)})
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
setInterval(()=>{paint();if(life?.left===0&&until<=Date.now()&&started)refreshLife()},1000)
setInterval(()=>{if(started&&!document.hidden)refreshLife()},60000)
window.addEventListener('pageshow',event=>{if(event.persisted)refreshLife()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started)refreshLife()})
refreshLife(true)
