import {recorderMarkup, speakingRecorder} from './speaking-recorder.js';
import {practiceDay,readWeeklyPlans,writeWeeklyPlans,weeklySession,completeWeeklySession} from './weekly-practice.js';
import {freePacks,dailyQuestions} from './free-practice.js';
import {nextReview,recordReview,reviewCount,practiceSeconds} from './learning-review.js';
import {learningProfile,learningRecommendation,openOnboarding} from './onboarding.js';
import {helperMarkup,helperReact} from './mascot.js';
import {showPlans,showOrders} from './manual-orders.js';
import {authStatus} from './auth-client.js';
import {examTask} from './exam-tasks.js';
import {call,showResults} from './features.js';
let catalog={languages:[],total:0,bankCount:0},banks,pageVersion=0;
const catalogRequest=call('/api/catalog').then(data=>{catalog=data;return data});
const accountRequest=authStatus().then(data=>{
 document.querySelector('#admin-entry').hidden=data.role!=='superadmin';
 if(data.name&&!data.unlimited){
  const status=document.querySelector('#access-status');
  const paid=Date.parse(data.premiumUntil)>Date.now();
  const date=paid?data.premiumUntil:data.trialEnds;
  const label=paid?(data.plan==='go'?'Go':'Premium'):'Sinov';
  status.textContent=data.allowed&&date?label+' · '+new Date(date).toLocaleDateString('uz-UZ',{timeZone:'Asia/Tashkent'})+' gacha':'Faol obuna yo‘q.';
 }
 return data;
}).catch(()=>null);
const app=document.querySelector('#app');let quiz=null,timer=null,closeEvaluation;
const speakingDrafts=new Map();
window.addEventListener('beforeunload',event=>{
 if(![...speakingDrafts.values()].some(saved=>saved.audio))return;
 event.preventDefault();
 event.returnValue='';
});
const $=s=>document.querySelector(s);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=()=>{try{return JSON.parse(localStorage.getItem('cefr-local-results')||'[]')}catch{return[]}};

const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pctOf=r=>r.total?Math.round(r.score/r.total*100):0;
function stats(){const history=read(),r=history.filter(row=>!row.review),pct=r.map(pctOf),days=new Set(history.map(x=>x.day).filter(Boolean));let streak=0;const d=new Date();
 if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);while(days.has(dayKey(d))){streak++;d.setDate(d.getDate()-1)}
 return {r,n:r.length,avg:pct.length?Math.round(pct.reduce((a,b)=>a+b,0)/pct.length):0,best:pct.length?Math.max(...pct):0,xp:r.reduce((a,x)=>a+x.score*10,0),streak}}
const chart=r=>r.length?'<div class="bars" role="img" aria-label="Oxirgi natijalar grafigi">'+r.slice(0,8).reverse().map((x,i)=>'<div style="height:'+Math.max(pctOf(x),4)+'%;animation-delay:'+i*60+'ms"><em>'+pctOf(x)+'%</em></div>').join('')+'</div>':'<p class="empty">Hali natijalar yo‘q. Birinchi testni ishlang.</p>';
const packPath=packId=>'/?demo='+encodeURIComponent(packId);
const enter=()=>{app.classList.remove('in');void app.offsetWidth;app.classList.add('in')};
async function page(p,recommendation=null){if(closeEvaluation?.()===false)return;const version=++pageVersion;closeEvaluation=undefined;clearInterval(timer);quiz=null;
document.querySelectorAll('nav [data-page]').forEach(button=>{
 const selected=button.dataset.page===p;
 button.classList.toggle('on',selected);
 if(selected)button.setAttribute('aria-current','page');
 else button.removeAttribute('aria-current');
});
// A Google sign-in reload must return to the same offer, even from a demo.
if(p==='plans'){
 const url=new URL(location.href);
 const current=url.searchParams.get('plans')==='1';
 const plan=current?url.searchParams.get('tarif'):null;
 url.search='?plans=1';
 url.hash='';
 if(['go','premium','gem100','gem400','gem900','gem1500'].includes(plan))url.searchParams.set('tarif',plan);
 if(url.href!==location.href)history.replaceState(history.state,'',url);
}else if(new URLSearchParams(location.search).has('plans')){
 const url=new URL(location.href);
 url.searchParams.delete('plans');
 url.searchParams.delete('tarif');
 if(['quiz','skills','history'].includes(p))url.searchParams.set('page',p);
 if(!url.search)url.searchParams.set('hub','1');
 history.replaceState(history.state,'',url);
}
if(['quiz','skills','admin','review'].includes(p)){
 app.innerHTML='<section><p role="status">Yuklanmoqda…</p></section>';
 try{
  const user=await accountRequest;
  if(version!==pageVersion)return;
  if(p==='admin'){
   if(user?.role!=='superadmin'){void page('home');return;}
   await adminPage(version);
   return;
  }
  if(!user?.name)throw Error(user?'Mashqlarni ochish uchun Google hisobiga kiring.':'Hisobga ulanish vaqtincha mavjud emas.');
  if(!user.allowed||(!user.unlimited&&Math.max(Date.parse(user.trialEnds)||0,Date.parse(user.premiumUntil)||0)<=Date.now())){
   app.innerHTML='<section><h2>Mashqlarga kirish</h2><p>Mashqlarni ochish uchun faol Go yoki Premium obunasi kerak.</p><button data-page="demo">Bepul test</button> <button class="secondary" data-page="plans">Obunalar</button></section>';enter();return;
  }
  if(p==='quiz'||p==='review')banks=await call('/api/banks');
  if(p==='skills')await catalogRequest;
  if(version!==pageVersion)return;
 }catch(error){
  if(version===pageVersion)app.innerHTML='<section><h2>Mashqlar</h2><p role="status">'+esc(error.message)+'</p><button data-page="demo">Bepul test</button></section>';
  return;
 }
}
const {languages}=catalog;
if(p==='ziyo'){
 app.innerHTML='<section><p role="status">Ziyo suhbati yuklanmoqda…</p></section>';
 try{
  const state=await ziyoRequest();
  if(version===pageVersion)showZiyoChat(state);
 }catch(error){
  if(version!==pageVersion)return;
  const access=error.status===401||error.status===403;
  app.innerHTML='<section><h1>Ziyo bilan suhbat</h1><p>'+esc(error.message)+'</p>'+
   (access?'<p>Go tarifida kuniga 10 ta, Premium tarifida 30 ta savol yuborish mumkin.</p><button data-page="plans">Tariflarni ko‘rish</button>':'<button data-page="ziyo">Qayta urinish</button>')+'</section>';
 }
 if(version===pageVersion){enter();jumpToApp();}
 return;
}
if(p==='weekly'){
 app.innerHTML='<section><p role="status">Mashq rejasi yuklanmoqda…</p></section>';
 const user=await accountRequest;
 if(version!==pageVersion)return;
 try{
  const plans=user?.name?(await weeklyRequest()).plans:readWeeklyPlans();
  if(version===pageVersion)showWeekly(recommendation?.packId,plans,Boolean(user?.name));
 }catch(error){
  if(version!==pageVersion)return;
  app.innerHTML='<section><p role="status">'+esc(error.message)+'</p><button data-page="weekly" data-pack-id="'+esc(recommendation?.packId||'')+'">Qayta urinish</button></section>';
 }
 return;
}
if(p==='challenge'){
 app.innerHTML='<section><h1>1000 savol · 50 paket</h1><p>Har paketda 20 ta savol va javob izohlari bor. Matematika, fizika, IELTS Reading va nemis Multilevel topshiriqlari aralash beriladi.</p><div class="demo-plan-grid"><div><h2>Oddiy</h2><p>10 paket · 200 savol · bepul</p></div><div><h2>Go</h2><p>30 paket · 600 savol</p></div><div><h2>Premium</h2><p>50 paket · 1000 savol</p></div></div><button class="secondary" id="challenge-paid">Go yoki Premium paketlarini ochish</button></section><section><h2>Oddiy paketlar</h2><div id="challenge-free" role="status">Yuklanmoqda…</div></section>';
 $('#challenge-paid').onclick=()=>{void page('quiz',{bank:'1000 savol · Aralash mashq'});jumpToApp();};
 const panel=$('#challenge-free');
 try{
  const collection=await call('/api/challenge/free');
  if(pageVersion!==version)return;
  const [bank,packs]=Object.entries(collection)[0];
  panel.removeAttribute('role');
  panel.className='grid';
  panel.innerHTML=packs.map((pack,index)=>'<button type="button" class="secondary" data-challenge-pack="'+index+'">'+esc(pack.title)+'</button>').join('');
  for(const button of panel.querySelectorAll('[data-challenge-pack]'))button.onclick=()=>{
   const pack=packs[Number(button.dataset.challengePack)];
   startQuiz({bank,title:pack.title,qs:pack.questions,demo:true,challenge:true});
  };
 }catch(error){if(pageVersion===version)panel.textContent=error.message||'Paketlarni ochib bo‘lmadi.';}
 return;
}
if(p==='mock'){showMock();return;}
if(p==='benchmark'){showIeltsBenchmark();return;}
if(p==='demo'){
 const pack=freePacks.find(pack=>pack.packId===recommendation?.packId);
 if(pack)startQuiz(pack);
 else showDemoPacks();
 return;
}
if(p==='home'){
const profile=learningProfile();
const recommendation=learningRecommendation(profile);
const s=stats();
const due=reviewCount();
const seconds=practiceSeconds(read(),dayKey(new Date()));
const target=Number(profile?.minutes)||0;
const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
const day=Object.fromEntries(date.map(part=>[part.type,part.value]));
const dayIndex=Math.floor(Date.UTC(Number(day.year),Number(day.month)-1,Number(day.day))/86400000);
const question=dailyQuestions[dayIndex%dailyQuestions.length];
const pack=freePacks.find(pack=>pack.packId===question.packId);
app.innerHTML=`<section class="hero practice-hero">
 <div class="practice-hero-copy">
  <h1>Imtihon uchun <span>bepul testlar.</span></h1>
  <p>5 yo‘nalishda 25 ta savol. Har bir javobning izohini ko‘ring va xato qilgan mavzularingizni takrorlang.</p>
  <div class="actions"><button data-page="demo">Bepul testni tanlash <span aria-hidden="true">↗</span></button><button type="button" class="secondary" data-page="mock">IELTS va Multilevel sinovlari</button><button type="button" class="secondary" data-page="challenge">1000 savol · 50 paket</button></div>
  <p class="practice-meta">Hisob ochmasdan mashq qiling</p>
 </div>
 <div class="daily-practice">
  <p class="daily-label">Kun savoli <span>· ${esc(pack.title)}</span></p>
  <h2>${esc(question.q)}</h2>
  <div class="daily-choices">${question.o.map((option,index)=>`<button class="daily-choice" type="button" data-daily-answer="${index}">${esc(option)}</button>`).join('')}</div>
  <p class="daily-feedback" role="status" tabindex="-1" hidden></p>
  <a class="daily-next" href="${packPath(pack.packId)}" hidden>${esc(pack.title)} testini ishlash <span aria-hidden="true">↗</span></a>
 </div>
</section>
<section class="home-packs" aria-label="Bepul yo‘nalishlar">
 <h2>Yo‘nalishingizni tanlang</h2>
 <div>${freePacks.map(pack=>`<a href="${packPath(pack.packId)}">${esc(pack.title)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
 <p><a href="/?plan=1" class="weekly-entry" data-weekly-pack="">7 kunlik mashq rejasi <span aria-hidden="true">↗</span></a></p>
</section>`
+helperMarkup()+'<div class="learning-board">'
+(recommendation?'<section class="my-learning-plan"><p class="coach-label">BUGUNGI REJA</p><h2>'+esc(recommendation.label)+'</h2><p>'+Math.floor(seconds/60)+' / '+target+' daqiqa test va takrorlash</p><progress max="'+target*60+'" value="'+Math.min(seconds,target*60)+'" aria-label="Kunlik mashq vaqti"></progress><div class="actions"><button id="learning-start" type="button">Mashqni boshlash</button><button class="secondary" data-learning-profile>Rejani tahrirlash</button></div></section>':'<section class="my-learning-plan"><h2>Mashq rejang</h2><p>Yo‘nalishingni va kunlik vaqtingni tanla.</p><button class="secondary" data-learning-profile>Mashq rejasini tuzish</button></section>')
+'<section class="review-card"><p class="coach-label">TAKRORLASH</p><h2>'+(due?due+' ta savol tayyor':'Takrorlash navbati bo‘sh')+'</h2><p>'+(due?'Xato qilgan savollaringga qaytib, bilimni mustahkamla.':'Birinchi testdan keyin qiyin savollaring shu yerda chiqadi.')+'</p>'+(due?'<button data-page="review">Takrorlashni boshlash</button>':'')+'</section></div>'
+'<div class="stats"><div class="stat"><b>🔥 '+s.streak+'</b><span>kun ketma-ket</span></div><div class="stat"><b>⚡ '+s.xp+'</b><span>XP</span></div><div class="stat"><b>'+s.avg+'%</b><span>o‘rtacha natija</span></div><div class="stat"><b>'+s.best+'%</b><span>eng yaxshi natija</span></div></div>'
+'<section><h2>Oxirgi natijalar</h2>'+chart(s.r)+'</section>'
+'<div id="home-catalog"></div>'
renderHomeCatalog();
const dailyChoices=[...app.querySelectorAll('[data-daily-answer]')];
for(const [index,button] of dailyChoices.entries()){
 button.onclick=()=>{
  dailyChoices.forEach((choice,i)=>{
   choice.disabled=true;
   if(i===question.a)choice.dataset.state='correct';
   else if(i===index)choice.dataset.state='incorrect';
  });
  const feedback=app.querySelector('.daily-feedback');
  feedback.hidden=false;
  feedback.textContent=(index===question.a?'To‘g‘ri! ':'To‘g‘ri javob: '+question.o[question.a]+'. ')+question.why;
  app.querySelector('.daily-next').hidden=false;
  feedback.focus({preventScroll:true});
 };
}
helperReact(app,'ready',profile?.nickname?'Salom, '+profile.nickname+'! '+(recommendation?'Bugun '+profile.minutes+' daqiqa mashq qilishni rejalading.':'Mashqni boshlashga tayyormisan?'):'Men Ziyo, mashq yordamching. Tayyor bo‘lsang, birinchi paketni ochamiz!');
if(recommendation)$('#learning-start').onclick=()=>page(recommendation.page,recommendation);
}
if(p==='review'){
 const loading=document.createElement('section');
 loading.textContent='Takrorlash savollari yuklanmoqda…';
 app.replaceChildren(loading);
 let session;
 try{session=await nextReview(banks,loadBankPackage);}
 catch(error){if(version===pageVersion)loading.textContent=error.message;return;}
 if(version!==pageVersion)return;
 if(session)startQuiz(session);
 else app.innerHTML='<section><h2>Takrorlash</h2><p>Hozir ochiq paketlaringda takrorlashga tayyor savol yo‘q.</p><button data-page="quiz">Mashqlarga qaytish</button></section>';
}
if(p==='quiz'){
 app.innerHTML='<section><h2>Testlarni tanlang</h2><button class="secondary" data-page="sources">Rasmiy namunalar</button><label>Yo‘nalish<select id="bank">'+Object.entries(banks).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(k)+' ('+v.reduce((sum,x)=>sum+(x.questionCount??x.questions?.length??1),0)+')</option>').join('')+'</select></label><label>Variant<select id="batch"></select></label><p id="batch-info"></p><p id="batch-source" hidden><a target="_blank" rel="noopener">UZBMB spetsifikatsiyasi</a></p><button id="start">Boshlash</button></section>';
 const update=()=>{
  const items=banks[$('#bank').value];
  const variants=items[0]?.questions?items.map(item=>item.title):Array.from({length:Math.ceil(items.length/20)},(_,i)=>(i+1)+'-paket');
  $('#batch').innerHTML=variants.map((name,i)=>'<option value="'+i+'">'+esc(name)+'</option>').join('');
  $('#batch-info').textContent=items[0]?.audio?'Exam AI mashqi · MP3 audio sun’iy diktor yordamida yozilgan.':'Exam AI mashqi · Klaviaturada 1–4 va ← → tugmalari ishlaydi.';
 };
 const updateSource=()=>{
  const source=banks[$('#bank').value][Number($('#batch').value)]?.sample;
  const row=$('#batch-source');
  row.hidden=!source;
  if(source)row.querySelector('a').href=source;
 };
 $('#batch').onchange=updateSource;
 $('#bank').onchange=()=>{update();updateSource();};
 if(recommendation?.bank&&Object.hasOwn(banks,recommendation.bank))$('#bank').value=recommendation.bank;
 $('#bank').onchange();
 if(recommendation?.level===2&&$('#batch').options.length>1){$('#batch').selectedIndex=Math.floor($('#batch').options.length/2);updateSource();}
 const start=$('#start');
 start.onclick=async()=>{
  const bank=$('#bank').value,batch=+$('#batch').value,items=banks[bank];
  let variant=items[batch]?.questions?items[batch]:null;
  if(variant?.onDemand){
   start.disabled=true;
   const status=$('#batch-info');
   status.textContent='Paket yuklanmoqda…';
   try{variant={...variant,questions:await loadBankPackage(bank,batch)};}
   catch(error){if(version===pageVersion)status.textContent=error.message;return;}
   finally{start.disabled=false;}
   if(version!==pageVersion||$('#bank').value!==bank||Number($('#batch').value)!==batch)return;
  }
  const qs=variant?.questions||items.slice(batch*20,batch*20+20);
  if(qs.length)startQuiz({bank,batch,qs,variant});
 };
}
if(p==='skills'){app.innerHTML='<section><h2>Speaking / Writing</h2><label>Til<select id="lang">'+languages.map(l=>'<option>'+esc(l[1])+'</option>').join('')+'</select></label><label>Rejim<select id="skill-regime"><option value="AUTO">Imtihon — avtomatik CEFR</option><option value="practice">Mashq — darajani tanlash</option></select></label><label id="target-level" hidden>Daraja<select id="level">'+['A1','A2','B1','B2','C1','C2'].map(l=>'<option>'+l+'</option>').join('')+'</select></label><label>Format<select id="exam-format"><option>Multilevel</option><option value="IELTS">IELTS Academic</option><option value="Goethe">Goethe-Zertifikat B2</option><option value="TELC">telc Deutsch B2</option><option>Umumiy mashq</option></select></label><label>Ko‘nikma<select id="mode"><option>Speaking</option><option>Writing</option></select></label><label>Qism<select id="skill-part"></select></label><div class="actions"><button id="new-variant" class="secondary">Yangi variant</button><button id="start-skill" class="secondary">Taymerni boshlash</button><span id="skill-clock"></span><button id="skill-prev" class="secondary">Oldingi savol</button><button id="skill-next" class="secondary">Keyingi savol</button></div><h3 id="topic"></h3><div id="skill-material"></div><p id="skill-note" hidden></p><div id="skill-pictures" style="display:flex;gap:12px;flex-wrap:wrap"></div><p id="skill-limit"></p><textarea id="answer" rows="7" maxlength="6000" placeholder="Javobingizni yozing"></textarea><small id="wc"></small><div id="evaluate-controls"><div id="voice" class="speaking-recorder">'+recorderMarkup+'</div><p>Norasmiy baholash. Javobni yuborishda shaxsiy ma’lumotlarni yozma.</p><button>AI bilan baholash</button><output role="status" style="display:block;white-space:pre-wrap"></output></div><div id="score-box"></div></section>';
const formats={Multilevel:{Speaking:[['Part 1.1',30],['Part 1.2',45],['Part 2',120],['Part 3',120]],Writing:[['Task 1.1',600,50],['Task 1.2',900,150],['Task 2',2100,200]]},IELTS:{Speaking:[['Part 1',300],['Part 2',120],['Part 3',300]],Writing:[['Task 1',1200,150],['Task 2',2400,250]]},Goethe:{Speaking:[['Teil 1',240],['Teil 2',300]],Writing:[['Teil 1',3000,150],['Teil 2',1500,100]]},TELC:{Speaking:[['Teil 1',90],['Teil 2',300],['Teil 3',300]],Writing:[['Schreiben',1800,150]]}};
formats['Umumiy mashq']={Speaking:[['Og‘zaki javob',120]],Writing:[['Yozma javob',1200,150]]};
const themes=['public transport','online learning','sustainable consumption','community events','healthy habits','travel'];
const photos=[
 [[13160583,'Shahar ko‘chasida velosiped haydayotgan kishi'],[17994718,'Shahar ko‘chasidagi avtobus']],
 [[9158359,'Kitob o‘qiyotgan kishi'],[8199257,'Noutbukda o‘qiyotgan talaba']],
 [[32162465,'Bozorda sotilayotgan sabzavotlar'],[7512867,'Plastik chiqindilarni saralayotgan kishi']],
 [[31874011,'Bog‘dagi jamoat tadbiri'],[24864210,'Bog‘da piknik qilayotgan odamlar']],
 [[6740528,'Tarkibida sabzavot bor taom'],[6896009,'Burger va kartoshka fri']],
 [[16090223,'Vokzalda poyezd kutayotgan yo‘lovchilar'],[36863381,'Aeroportdagi yo‘lovchi samolyoti']]
];
const interview=[
 ['How do you usually get around your town?','Where do you like to go at weekends?','Tell me about a journey you enjoyed.'],
 ['What do you like learning about?','Where do you usually study?','Who helps you when a subject is difficult?'],
 ['What do you usually buy for yourself?','Where do you like to shop?','What is something you like to reuse?'],
 ['What do you like to do with friends?','Do you often go to events near your home?','Tell me about a special day in your town.'],
 ['What do you usually eat for breakfast?','What do you do to relax?','Tell me about an activity that helps you stay healthy.'],
 ['What places do you like to visit?','Who do you usually travel with?','Tell me about a place you would like to visit.']
];
const statements=[
 'Cities should make public transport free.',
 'Schools should allow students to choose between online and classroom lessons.',
 'Shops should charge extra for disposable packaging.',
 'Local councils should spend more on free community events.',
 'Schools should limit the sale of fast food on campus.',
 'Short flights should be replaced by train journeys whenever possible.'
];
const partTwo=[
 ['Why do some cities struggle to reduce traffic?','What are the benefits and drawbacks of limiting car use?','Which change would work best in your area?'],
 ['Why do learners choose online courses?','What advantages and disadvantages come with remote study?','How could schools support learners who study online?'],
 ['Why do people sometimes buy more than they need?','What are the benefits and drawbacks of buying second-hand goods?','How could local businesses encourage people to shop more sustainably?'],
 ['What makes a community event successful?','What are the benefits and drawbacks of holding events outdoors?','How could organisers make events accessible to more people?'],
 ['What makes it hard for people to keep healthy habits?','What are the benefits and drawbacks of public health campaigns?','What support would help people make healthier choices?'],
 ['Why do people choose different ways to travel?','What are the benefits and drawbacks of air travel?','How could cities encourage visitors to travel more sustainably?']
];
let variant=0,questionIndex=0,skillTimer,clearDraft=()=>{},stopMic=()=>{},currentQuestions=[],currentSeconds=[],currentPrep=0;
const parts=()=>formats[$('#exam-format').value][$('#mode').value];
const topic=()=>{
 clearInterval(skillTimer);$('#skill-clock').textContent='';clearDraft();
 $('#target-level').hidden=$('#skill-regime').value!=='practice';
 const part=parts()[$('#skill-part').selectedIndex]||parts()[0];
 const language=languages[$('#lang').selectedIndex], german=language[0]==='German',english=language[0]==='English';
 const theme=themes[variant],i=$('#skill-part').selectedIndex;
 const writing=$('#mode').value==='Writing',format=$('#exam-format').value, multilevel=format==='Multilevel'&&!writing;
 const pictures=$('#skill-pictures');pictures.replaceChildren();
 for(const photo of multilevel&&(i===1||i===2)?photos[variant].slice(0,i===2?1:2):[]){
  const [id,label]=photo;
  const img=document.createElement('img');
  img.src='/photos/'+id+'.webp';
  img.alt=label;img.width=640;img.height=400;
  pictures.append(img);
 }
 currentQuestions=[];currentSeconds=[part[1]];currentPrep=0;
 const task=examTask(format,$('#mode').value,i,variant,german);
  const material=$('#skill-material'),note=$('#skill-note');
  material.replaceChildren();note.hidden=!task?.note;note.textContent=task?.note||'';
  if(task){
   currentQuestions=task.questions;currentSeconds=task.seconds||[part[1]];currentPrep=task.prep||0;
   if(task.table){
    const table=document.createElement('table');
    table.innerHTML='<caption>Data for Writing Task 1</caption><thead><tr>'+task.table.headers.map(value=>'<th scope="col">'+esc(value)+'</th>').join('')+'</tr></thead><tbody>'+task.table.rows.map(([year,...values])=>'<tr><th scope="row">'+esc(year)+'</th>'+values.map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>').join('')+'</tbody>';
    material.append(table);
   }
  }else if(writing&&english&&format==='Multilevel'){
    currentQuestions=[[
      'Your local youth centre has invited members to suggest an event about '+theme+'. Write a short informal message to a friend. Say what you think and suggest one idea.',
      'Your local youth centre has invited members to suggest an event about '+theme+'. Write a formal email to the organiser. Explain your idea and what the centre would need to provide.',
      'Write a forum post about '+theme+'. Explain your opinion and support it with reasons and examples.'
    ][i]];
  }else if(writing){currentQuestions=[language[3]];
 }else if(multilevel&&english){
  if(i===0){currentQuestions=interview[variant];currentSeconds=[30,30,30];}
  if(i===1){
   currentQuestions=['What can you see in these two photographs?','Which of the two situations would you prefer, and why?','What are the advantages of the two options shown?'];
   currentSeconds=[45,30,30];
  }
  if(i===2){currentQuestions=[partTwo[variant].join('\n')];currentPrep=60;}
  if(i===3){currentQuestions=[statements[variant]+' Discuss arguments for and against this statement.'];currentPrep=60;}
 }else if(english&&format==='IELTS'){
  currentQuestions=i===0?[interview[variant].join('\n')]:[partTwo[variant].join('\n')];
 }else currentQuestions=[language[2]];
 if(multilevel&&i>=2)currentPrep=60;
 questionIndex=Math.min(questionIndex,currentQuestions.length-1);
 const qnum=multilevel&&i===1?questionIndex+4:questionIndex+1;
 $('#topic').textContent=currentQuestions[questionIndex];
 const step=currentQuestions.length>1?' · '+(task?.alternatives?'Tanlov '+(questionIndex+1)+'/'+currentQuestions.length:qnum+'-savol'):'';
 $('#skill-prev').textContent=task?.alternatives?'Oldingi tanlov':'Oldingi savol';$('#skill-next').textContent=task?.alternatives?'Keyingi tanlov':'Keyingi savol';
 $('#skill-limit').textContent=part[0]+step+' · '+(currentPrep?currentPrep+' soniya tayyorgarlik + ':'')+(currentSeconds[questionIndex]||currentSeconds[0])+' soniya'+(part[2]?' · '+part[2]+' so‘z (mashq maqsadi)':'')+' · '+(variant+1)+'-variant';
 $('#skill-prev').hidden=currentQuestions.length===1;$('#skill-next').hidden=currentQuestions.length===1;
 $('#skill-prev').disabled=questionIndex===0;$('#skill-next').disabled=questionIndex===currentQuestions.length-1;
};
const resetQuestion=()=>{questionIndex=0;topic()};
const resetParts=()=>{$('#skill-part').innerHTML=parts().map(p=>'<option>'+esc(p[0])+'</option>').join('');resetQuestion()};
function syncLanguage(){
 const isGerman=$('#lang').value==='Nemis',isEnglish=$('#lang').value==='Ingliz';
 const allowed=isGerman?['Multilevel','Goethe','TELC']:isEnglish?['Multilevel','IELTS']:['Umumiy mashq'];
 const format=$('#exam-format');
 for(const option of format.options)option.disabled=!allowed.includes(option.value);
 if(!allowed.includes(format.value))format.value=allowed[0];
 resetParts();
}
$('#exam-format').onchange=resetParts;$('#mode').onchange=resetParts;$('#skill-part').onchange=resetQuestion;
$('#lang').onchange=syncLanguage;$('#skill-regime').onchange=resetQuestion;$('#level').onchange=resetQuestion;
$('#new-variant').onclick=()=>{variant=(variant+1)%6;resetQuestion()};
$('#skill-prev').onclick=()=>{questionIndex--;topic()};$('#skill-next').onclick=()=>{questionIndex++;topic()};
$('#start-skill').onclick=()=>{
 clearInterval(skillTimer);
 const seconds=currentSeconds[questionIndex]||currentSeconds[0];
 const prepEnd=Date.now()+currentPrep*1000,end=prepEnd+seconds*1000;
 const update=()=>{
  const now=Date.now(),prep=now<prepEnd,n=Math.max(0,Math.ceil(((prep?prepEnd:end)-now)/1000));
  $('#skill-clock').textContent=(prep?'Tayyorgarlik · ':'Javob · ')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  if(!n){clearInterval(skillTimer);stopMic();}
 };
 update();skillTimer=setInterval(update,250);
};
if(recommendation?.language&&languages.some(language=>language[1]===recommendation.language))$('#lang').value=recommendation.language;
if(recommendation?.mode)$('#mode').value=recommendation.mode;
if(Number.isInteger(recommendation?.variant))variant=recommendation.variant;
syncLanguage();
const wc=()=>{const t=$('#answer').value.trim();$('#wc').textContent=(t?t.split(/\s+/).length:0)+' ta so‘z · '+$('#answer').value.length+'/6000 belgi'};$('#answer').addEventListener('input',wc);wc();
const evalButton=$('#evaluate-controls > button'), evalOutput=$('#evaluate-controls output'), box=$('#score-box');
const voice=$('#voice'),answer=$('#answer');
const taskControls=['lang','skill-regime','level','exam-format','mode','skill-part','new-variant','skill-prev','skill-next'].map(id=>$('#'+id));
const voiceMode=()=>$('#mode').value==='Speaking';
let evaluationController, activeTask, result, microphone, lastAudioFile;
const taskKey=()=>JSON.stringify([$('#lang').value,$('#skill-regime').value,$('#level').value,$('#exam-format').value,$('#mode').value,$('#skill-part').value,variant,questionIndex]);
function syncEvaluation(){
 const busy=Boolean(microphone?.busy());
 evalButton.disabled=busy||Boolean(evaluationController);
 answer.readOnly=Boolean(evaluationController);
 const file=microphone?.snapshot()?.file;
 if(file!==lastAudioFile){
  lastAudioFile=file;
  if(!evaluationController)renderEvaluation();
 }
 for(const control of taskControls)control.disabled=busy;
 $('#skill-prev').disabled=busy||questionIndex===0;
 $('#skill-next').disabled=busy||questionIndex>=currentQuestions.length-1;
}
function renderEvaluation(data){
 result=data;
 evalOutput.textContent=data?.feedback||'';
 box.replaceChildren();
 const rows=data?.scores||[];
 if(!rows.length)return;
 const total=Number.isInteger(data.total)?data.total:rows.reduce((sum,row)=>sum+row.score,0);
 const weighting=data.basis!=='writing'&&Number.isInteger(data.total)
  ? '<p>Jami ballda topshiriqqa moslik 40%, qolgan mezonlar 20% dan hisoblanadi.</p>':'';
 box.innerHTML='<h3>AI mashq bahosi</h3>'+rows.map(({label,score})=>
  '<div class="crit"><span>'+esc(label)+'</span><div class="bar" aria-hidden="true"><i style="width:'+score*4+'%"></i></div><b>'+score+'/25</b></div>'
 ).join('')+'<p><b>Jami · '+total+'/'+rows.length*25+'</b></p>'+weighting;
}
microphone=speakingRecorder(voice,syncEvaluation);
answer.addEventListener('input',()=>{if(!evaluationController)renderEvaluation();});
stopMic=()=>microphone.stop('Mashq vaqti tugadi.');
function saveDraft(){
 if(!activeTask)return;
 const audio=microphone.snapshot();
 if(audio||answer.value||result)speakingDrafts.set(activeTask,{audio,answer:answer.value,result});
 else speakingDrafts.delete(activeTask);
}
clearDraft=()=>{
 saveDraft();
 evaluationController?.abort();
 evaluationController=null;
 microphone.lock(false);
 activeTask=taskKey();
 const saved=speakingDrafts.get(activeTask);
 speakingDrafts.delete(activeTask);
 voice.hidden=!voiceMode();
 microphone.restore(saved?.audio);
 answer.value=saved?.answer||'';
 renderEvaluation(saved?.result);
 wc();
};
closeEvaluation=()=>{
 if(microphone.busy()){
  microphone.stop('Boshqa sahifaga o‘tishdan oldin yozuv saqlandi.');
  return false;
 }
 saveDraft();
 evaluationController?.abort();
 evaluationController=null;
 microphone.dispose();
 clearInterval(skillTimer);
};
clearDraft();
evalButton.onclick=async()=>{
 if(evaluationController||microphone.busy())return;
 if(!navigator.onLine){
  evalOutput.textContent='Internet aloqasi uzilgan. Ulangach, shu javobni qayta yuboring.';
  return;
 }
 const controller=new AbortController();
 evaluationController=controller;
 microphone.lock(true);
 renderEvaluation({feedback:'AI javobingizni tahlil qilmoqda…'});
 result=undefined;
 const timeout=setTimeout(()=>controller.abort('timeout'),80_000);
 try{
  const payload={
   language:languages[$('#lang').selectedIndex][0],level:$('#skill-regime').value==='AUTO'?'AUTO':$('#level').value,
   mode:$('#mode').value,answer:answer.value.trim(),
   topic:[$('#topic').textContent,...Array.from($('#skill-material').querySelectorAll('tr'),row=>Array.from(row.cells,cell=>cell.textContent).join(' | '))].join('\n'),
   format:$('#exam-format').value,part:$('#skill-part').value
  };
  if(voiceMode())Object.assign(payload,await microphone.payload());
  controller.signal.throwIfAborted();
  if(!payload.audio&&payload.answer.length<3)throw Error('Javob yozing yoki audio tanlang.');
  const response=await fetch('/api/evaluate',{
   method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',
   body:JSON.stringify(payload),signal:controller.signal
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok)throw Error(response.status===401
   ? 'Google sessiyasi tugagan. Audioni yuklab oling, hisobga qayta kiring va faylni tanlang.'
   : data?.error||'AI xizmati vaqtincha mavjud emas. Qayta urinib ko‘ring.');
  if(!data?.feedback)throw Error('Natija olinmadi. Qayta urinib ko‘ring.');
  if(!controller.signal.aborted)renderEvaluation(data);
 }catch(error){
  if(!controller.signal.aborted||controller.signal.reason==='timeout'){
   let message=error.message;
   if(controller.signal.reason==='timeout')message='AI javob berish vaqti tugadi. Qayta urinib ko‘ring.';
   else if(error instanceof TypeError)message=navigator.onLine
    ?'Serverga ulanib bo‘lmadi. Aloqani tekshirib, qayta yuboring.'
    :'Internet aloqasi uzilgan. Ulangach, shu javobni qayta yuboring.';
   evalOutput.textContent=message;
  }
 }finally{
  clearTimeout(timeout);
  if(evaluationController===controller){evaluationController=null;microphone.lock(false);}
 }
};
}
if(p==='history'){const s=stats();app.innerHTML='<section><h2>Hisobdagi natijalar</h2><div id="account-results">Yuklanmoqda…</div></section><section><h2>Qurilmadagi natijalar</h2><p>Natijalar faqat shu brauzerda saqlanadi.</p>'+chart(s.r)+'<div style="margin-top:14px">'+(s.r.map(r=>'<article><b>'+esc(r.bank)+'</b><div class="bar" style="margin:8px 0"><i style="width:'+pctOf(r)+'%"></i></div><p>'+r.score+'/'+r.total+' · '+esc(r.date)+'</p></article>').join('')||'<p>Hali natijalar yo‘q.</p>')+'</div></section>';void showResults($('#account-results'))}
if(p==='plans'){
 const panel=document.createElement('div');
 panel.textContent='Yuklanmoqda…';
 app.replaceChildren(panel);
 try{await showPlans(panel,await accountRequest);}
 catch(error){panel.textContent=error.message;}
 if(version!==pageVersion)return;
}
if(p==='sources')app.innerHTML='<section><h2>Rasmiy test namunalari</h2><p>Imtihon tashkilotlari ochiq e’lon qilgan materiallarni manba sahifasidan oching.</p><ul><li><a href="https://www.uzbmb.uz/page/namuna_m">Ona tili va adabiyot milliy sertifikati · UZBMB</a></li><li><a href="https://uzbmb.uz/page/test_namunalari">Chet tillari va Multilevel · UZBMB</a></li><li><a href="https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test">IELTS Academic</a></li><li><a href="https://www.goethe.de/ins/de/de/prf/gzb2/ue9.html">Goethe-Zertifikat B2</a></li><li><a href="https://www.telc.net/sprachpruefungen/zertifikatspruefung/deutsch/telc-deutsch-b2/">telc Deutsch B2</a></li><li><a href="https://satsuite.collegeboard.org/practice/practice-tests">SAT · College Board</a></li><li><a href="https://controlcalidad.examenes.cervantes.es/es/dele/preparar-el-examen-dele">Ispan tili · DELE</a></li><li><a href="https://www.france-education-international.fr/en/diplome/delf-tout-public/niveau-b2">Fransuz tili · DELF B2</a></li><li><a href="https://www.chinesetest.cn/userfiles/file/HSK5.pdf">Xitoy tili · HSK 5 namunasi</a></li><li><a href="https://tys.yee.org.tr/">Turk tili · TYS</a></li></ul><h3>O‘tkazilgan imtihonlar arxivi</h3><ul><li><a href="https://www.nysedregents.org/">NYSED Regents · Nyu-York shtatining avvalgi imtihonlari</a></li><li><a href="https://eduscol.education.gouv.fr/sites/default/files/document/25-pycj1nc1-sujetv1-123719.pdf">Fransiya Baccalauréat 2025 · Fizika va kimyo</a></li></ul></section>';


enter()}
async function adminPage(version){
 const accounts=await call('/api/admin/accounts');
 if(version!==pageVersion)return;
 app.innerHTML='<section><h2>Hisoblarni boshqarish</h2><p>Rolni o‘zgartiring yoki obuna muddatini belgilang.</p><div id="account-list"></div></section><section id="order-admin">Buyurtmalar yuklanmoqda…</section>';
 const orderPanel=$('#order-admin');
 void showOrders(orderPanel).catch(error=>{orderPanel.textContent=error.message;});
 const list=$('#account-list');
 if(!accounts.length)list.textContent='Hali boshqariladigan hisoblar yo‘q.';
 for(const item of accounts){
  const row=document.createElement('article');
  row.innerHTML='<h3>'+esc(item.email)+'</h3><p>'+esc(item.role)+(item.premium_until?' · '+(item.subscription_plan==='go'?'Go':'Premium')+' '+esc(new Date(item.premium_until).toLocaleDateString('uz-UZ'))+' gacha':'')+'</p><div class="actions"><button class="secondary" data-action="role">'+(item.role==='admin'?'Admin rolini olish':'Admin qilish')+'</button><button data-action="go">Go · 30 kun</button><button data-action="premium">Premium · 30 kun</button>'+(item.premium_until?'<button class="secondary" data-action="remove">Obunani bekor qilish</button>':'')+'</div><p role="status"></p>';
  for(const button of row.querySelectorAll('button'))button.onclick=async()=>{
   const msg=row.querySelector('[role="status"]'),buttons=[...row.querySelectorAll('button')];
   buttons.forEach(b=>b.disabled=true);
   const action=button.dataset.action;
   const change=action==='role'?{role:item.role==='admin'?'user':'admin'}:{premiumDays:action==='remove'?0:30,...(action==='remove'?{}:{plan:action})};
   try{await call('/api/admin/accounts',{sub:item.user_sub,...change});if(version===pageVersion)await adminPage(version);}
   catch(error){msg.textContent=error.message;buttons.forEach(b=>b.disabled=false);}
  };
  list.append(row);
 }
 enter();
}
const ziyoTurns=[];
let ziyoPending=false;

async function ziyoRequest(data){
 const response=await fetch('/api/ziyo-chat',data?{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
 }:undefined);
 const result=await response.json();
 if(!response.ok)throw Object.assign(Error(result.error||'Suhbat vaqtincha mavjud emas.'),{status:response.status,quota:result});
 return result;
}

function showZiyoChat(initial){
 let quota=initial;
 app.innerHTML=`<section class="ziyo-chat">
  <div class="ziyo-chat-heading"><h1>Ziyo bilan suhbat</h1><p class="ziyo-quota" id="ziyo-quota"></p></div>
  <p>AI yordamchi bilan fanlar, til va imtihonga tayyorgarlik haqida yozishing. Xabarga shaxsiy ma’lumot yozmang.</p>
  <div id="ziyo-log" class="ziyo-log" role="log" aria-label="Ziyo bilan yozishma"></div>
  <form id="ziyo-form">
   <label for="ziyo-message">Savolingiz</label>
   <textarea id="ziyo-message" rows="2" maxlength="900" required placeholder="Masalan, Dativni sodda misolda tushuntir"></textarea>
   <div class="actions"><button type="submit">Yuborish</button><button type="button" id="ziyo-refresh" class="secondary" hidden>Limitni yangilash</button></div>
  </form>
  <p id="ziyo-status" role="status"></p>
  <p class="ziyo-note">Limit Toshkent vaqti bo‘yicha har kuni yarim tunda yangilanadi.</p>
 </section>`;
 const log=$('#ziyo-log'),form=$('#ziyo-form'),message=$('#ziyo-message');
 const status=$('#ziyo-status'), quotaLabel=$('#ziyo-quota'), refresh=$('#ziyo-refresh');
 function add(role,text){
  const bubble=document.createElement('div');
  bubble.className='ziyo-bubble '+role;
  const label=document.createElement('strong');
  label.textContent=role==='question'?'Siz':'Ziyo';
  const content=document.createElement('p');
  content.textContent=text;
  bubble.append(label,content);
  log.append(bubble);
  log.scrollTop=log.scrollHeight;
  return bubble;
 }
 function update(){
  quotaLabel.textContent=quota.unlimited?'Owner · Cheksiz ♾️':(quota.plan==='go'?'Go':'Premium')+' · '+quota.remaining+'/'+quota.limit+' savol qoldi';
  form.querySelector('[type="submit"]').disabled=ziyoPending||quota.remaining===0;
  refresh.hidden=quota.unlimited||quota.remaining>0&&!ziyoPending;
 }
 if(ziyoTurns.length){
  for(const turn of ziyoTurns){add('question',turn.question);add('reply',turn.reply);}
 }else add('reply','Salom! Qaysi mavzuni birga mashq qilamiz?');
 update();
 refresh.onclick=()=>void page('ziyo');
 form.onsubmit=async event=>{
  event.preventDefault();
  const question=message.value.trim();
  if(!question||ziyoPending||quota.remaining===0)return;
  ziyoPending=true;
  const pending=add('question',question);
  message.value='';
  status.textContent='Ziyo javob tayyorlayapti…';
  update();
  try{
   const result=await ziyoRequest({message:question,history:ziyoTurns.slice(-3)});
   quota=result;
   ziyoTurns.push({question,reply:result.reply});
   if(ziyoTurns.length>30)ziyoTurns.shift();
   add('reply',result.reply);
   status.textContent='';
  }catch(error){
   pending.remove();
   if(!message.value)message.value=question;
   if(error.status===429)quota=error.quota;
   status.textContent=error.message;
  }finally{
   ziyoPending=false;
   update();
   if(message.isConnected)message.focus({preventScroll:true});
   else if(app.querySelector('.ziyo-chat')){
    void page('ziyo');
   }
  }
 };
}

function renderHomeCatalog(){
 const {total,bankCount,languages}=catalog;
 const container=$('#home-catalog');
 if(container&&total){
  container.innerHTML='<div class="grid"><article><h2>'+total+'</h2> Original mashq savoli</article><article><h2>'+bankCount+'</h2> Yo‘nalish</article><article><h2>'+languages.length+'</h2> Til</article></div>';
 }
}
function showDemoPacks(){
 app.innerHTML=`<section class="demo-library">
  <div class="demo-library-intro">
   <h1 tabindex="-1">Bepul testlar</h1>
   <p>O‘zingizga mos yo‘nalishni tanlang. Har bir paketda 5 ta savol va javoblar izohi bor.</p>
  </div>
  <div class="demo-library-grid">${freePacks.map(pack=>`<a class="demo-pack" data-demo-pack="${pack.packId}" href="${packPath(pack.packId)}">
   <strong>${esc(pack.title)}</strong><span>${esc(pack.description)}</span><i aria-hidden="true">↗</i>
  </a>`).join('')}</div>
 </section>`;
 enter();
 app.querySelector('h1').focus({preventScroll:true});
 jumpToApp();
}
const weeklyPath=packId=>'/?plan='+encodeURIComponent(packId||'1');

async function weeklyRequest(data){
 const response=await fetch('/api/weekly-progress', data?{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
 }:undefined);
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'Rejani yuklab bo‘lmadi.');
 return result;
}

function showWeekly(packId,plans,synced){
 const pack=freePacks.find(item=>item.packId===packId);
 if(!pack){
  app.innerHTML=`<section class="demo-library">
   <h1 tabindex="-1">7 kunlik mashq rejasi</h1>
   <p>Fanni tanlang. Har kuni qisqa mashq ishlang va izohlar yordamida xatolaringizni takrorlang.</p>
   <div class="demo-library-grid">${freePacks.map(item=>`<a class="demo-pack" href="${weeklyPath(item.packId)}" data-weekly-pack="${item.packId}"><strong>${esc(item.title)}</strong><span>${plans[item.packId]?`${plans[item.packId].days.length}/7 kun bajarildi`:esc(item.description)}</span><i aria-hidden="true">↗</i></a>`).join('')}</div>
  </section>`;
 }else{
  const plan=plans[packId];
  const done=plan?.days.length||0;
  const complete=done===7;
  const waiting=Boolean(done&&plan.days.at(-1).date>=practiceDay());
  const buttonText=plan?`${done+1}-kun mashqini boshlash`:'Rejani boshlash';
  app.innerHTML=`<section class="demo-library weekly-board">
   <p class="coach-label">7 KUNLIK MASHQ REJASI</p>
   <h1 tabindex="-1">${esc(pack.title)}</h1>
   <p>${complete?'Barcha mashq kunlari bajarildi.':waiting?'Bugungi mashq bajarildi. Keyingi mashq Toshkent vaqti bilan ertaga ochiladi.':'Bugungi savollarni yeching. Xato qilgan savollaringiz keyingi mashqlarda yana chiqadi.'}</p>
   <progress max="7" value="${done}" aria-label="Bajarilgan mashq kunlari"></progress>
   <ol class="weekly-days">${Array.from({length:7},(_,index)=>{
    const result=plan?.days[index];
    return `<li><strong>${index+1}-kun</strong><span>${result?`${result.score}/${result.total} to‘g‘ri`:index===done&&!waiting?'Navbatdagi':'Kutilmoqda'}</span></li>`;
   }).join('')}</ol>
   <div class="actions">
    ${!complete&&!waiting?`<button type="button" id="weekly-start">${buttonText}</button>`:''}
    <a class="weekly-entry" href="${weeklyPath()}" data-weekly-pack="">Boshqa fanni tanlash</a>
   </div>
   <p class="weekly-note">${synced?'Reja Google hisobingizda saqlanadi. Boshqa qurilmada shu hisob bilan davom eting.':'Reja shu brauzerda saqlanadi. Qurilmalar orasida davom etish uchun mashqni Google hisobiga kirib boshlang.'}</p><p role="status" id="weekly-storage-status"></p>
  </section>`;
  const start=$('#weekly-start');
  if(start)start.onclick=()=>{
   const current=synced?plans:readWeeklyPlans();
   const active=current[packId]||{days:[],missed:[]};
   if(active.days.length===7||active.days.at(-1)?.date>=practiceDay()){void page('weekly',{packId});return;}
   if(!synced&&!current[packId]&&!writeWeeklyPlans({...current,[packId]:active})){
    $('#weekly-storage-status').textContent='Rejani saqlash uchun brauzerda sayt xotirasiga ruxsat bering.';
    return;
   }
   startQuiz({...weeklySession(pack,dailyQuestions.find(question=>question.packId===packId),active),weeklySync:synced});
  };
 }
 enter();
 app.querySelector('h1').focus({preventScroll:true});
 jumpToApp();
}
async function loadBankPackage(bank,batch){
 const query=new URLSearchParams({bank,batch});
 const data=await call('/api/bank-package?'+query);
 return data.questions;
}
function startQuiz(session){
 const started=Date.now();
 quiz={...session,id:crypto.randomUUID(),i:0,answers:{},checked:{},struggled:{},started,end:started+(session.variant?.audio?5:session.qs.length)*60000};
 render();
 if(!session.demo)timer=setInterval(tick,500);
}
function tick(){if(!quiz)return;const s=Math.max(0,Math.ceil((quiz.end-Date.now())/1000)),c=$('#clock');if(c){c.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');c.parentElement.classList.toggle('warn',s<60)}if(!s)finish()}
function render(){const {qs,i,answers,variant}=quiz,q=qs[i],done=Object.keys(answers).length;
const previousAudio=app.querySelector('#listening-player');
app.innerHTML='<section'+(quiz.demo?' class="demo-quiz"':'')+'><div class="qtop"><div class="bar" role="progressbar" aria-label="Javob berilgan savollar" aria-valuenow="'+done+'" aria-valuemax="'+qs.length+'"><i style="width:'+done/qs.length*100+'%"></i></div>'+(quiz.demo?'<span class="pill">'+done+' / '+qs.length+'</span>':'<span class="pill">⏱ <span id="clock"></span></span>')+'</div><small>'+(quiz.reviewEntries?'Takrorlash · ':'')+esc(quiz.bank)+' · '+(i+1)+'/'+qs.length+'</small>'+(variant?'<h3>'+esc(variant.title)+'</h3>':'')+(variant?.passage||q.passage?'<div class="passage">'+esc(variant?.passage||q.passage)+'</div>':'')+(variant?.audio?'<div id="listening-slot"></div>':'')+(q.audio?'<audio controls src="'+esc(q.audio)+'"></audio>':'')+'<h2 class="q" tabindex="-1">'+esc(q.q)+'</h2>'+helperMarkup()+'<div class="opts">'+q.o.map((x,j)=>'<button class="secondary choice '+(answers[i]===j?'active':'')+'" data-answer="'+j+'" aria-pressed="'+(answers[i]===j)+'"><span class="k">'+(j+1)+'</span>'+esc(x)+'</button>').join('')+'</div><div class="actions"><button id="prev" class="secondary" '+(!i?'disabled':'')+'>Oldingi</button><button id="next" '+(i===qs.length-1?'disabled':'')+'>Keyingi</button><button id="finish" class="gold" '+(quiz.demo&&done<qs.length?'disabled':'')+'>Yakunlash</button></div></section>';
if(quiz.demo){
 const changePack=document.createElement('button');
 changePack.className='secondary demo-back';
 changePack.textContent=quiz.weeklyDay?'7 kunlik reja':'Bepul testlar';
 changePack.dataset.page=quiz.challenge?'challenge':quiz.weeklyDay?'weekly':'demo';
 if(quiz.weeklyDay)changePack.dataset.packId=quiz.packId;
 app.querySelector('.demo-quiz').prepend(changePack);
}
if(variant?.audio){
 const player=previousAudio||document.createElement('audio');
 if(!previousAudio){player.id='listening-player';player.controls=true;player.preload='metadata';player.src=variant.audio;player.setAttribute('aria-label',variant.title);}
 $('#listening-slot').append(player);
}
app.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>choose(+b.dataset.answer));$('#prev').onclick=()=>{quiz.i--;render()};$('#next').onclick=()=>{quiz.i++;render()};$('#finish').onclick=finish;reactToQuestion();
if(quiz.demo){app.querySelector('.q').focus({preventScroll:true});jumpToApp();}
else tick();
}
function reactToQuestion(){
 const {qs,i,answers,checked}=quiz;
 if(!Object.hasOwn(answers,i)){
  helperReact(app,'focus','Savolni o‘qib, bir variantni tanla.');
  return;
 }
 if(!Object.hasOwn(checked,i)){
  helperReact(app,'focus','Javob tanlandi. Xohlasang, hozir tekshir yoki keyingi savolga o‘t.',()=>{
   checked[i]=answers[i];
   if(answers[i]!==qs[i].a)quiz.struggled[i]=true;
   reactToQuestion();
  });
  return;
 }
 if(checked[i]===qs[i].a){
  const streak=qs.slice(Math.max(0,i-2),i+1).every((question,index)=>checked[Math.max(0,i-2)+index]===question.a);
  helperReact(app,i>=2&&streak?'celebrate':'happy',i>=2&&streak?'Ketma-ket uchta to‘g‘ri javob!':'To‘g‘ri topding! Keyingi savolga o‘tishing mumkin.');
 }
 else{
  const question=qs[i];
  const hint=question.syllabusTopic?'Maslahat: «'+question.syllabusTopic+'» mavzusidagi qoidani esla.'
   :question.passage||quiz.variant?.passage?'Maslahat: matndan javobingni tasdiqlaydigan jumlani top.'
   :quiz.variant?.audio?'Maslahat: audioni qayta eshitib, savolda so‘ralgan tafsilotga e’tibor ber.'
   :'Savoldagi asosiy so‘zni top va variantlarni birma-bir solishtir.';
  helperReact(app,'encourage','Yana urinib ko‘r. '+hint);
 }
}
function choose(answer){
 if(quiz.answers[quiz.i]!==answer)delete quiz.checked[quiz.i];
 quiz.answers[quiz.i]=answer;
 for(const button of app.querySelectorAll('[data-answer]')){
  const active=Number(button.dataset.answer)===answer;
  button.classList.toggle('active',active);button.setAttribute('aria-pressed',active);
 }
 const done=Object.keys(quiz.answers).length;
 const progress=app.querySelector('[role="progressbar"]');
 progress.setAttribute('aria-valuenow',done);
 progress.querySelector('i').style.width=done/quiz.qs.length*100+'%';
 if(quiz.demo){
  app.querySelector('.pill').textContent=done+' / '+quiz.qs.length;
  $('#finish').disabled=done<quiz.qs.length;
 }
 reactToQuestion();
}
function jumpToApp(){
 const header=document.querySelector('header');
 window.scrollTo({top:window.scrollY+app.getBoundingClientRect().top-header.offsetHeight-14,behavior:'instant'});
}
function showDemoResult(q,score){
 const total=q.qs.length;
 let weeklyMessage='';
 if(q.weeklyDay&&!q.weeklySync){
  const plans=readWeeklyPlans();
  const active=plans[q.packId];
  const updated=active&&completeWeeklySession(active,q,score,practiceDay());
  weeklyMessage=updated
   ? writeWeeklyPlans({...plans,[q.packId]:updated})?`${q.weeklyDay}-kun saqlandi.`:'Natijani brauzerda saqlab bo‘lmadi.'
   : 'Bugungi mashq avval saqlangan yoki reja boshqa oynada yangilangan.';
 }
 const missed=q.qs.filter((question,index)=>q.answers[index]!==question.a);
 const topics=[...new Set(missed.map(question=>question.topic))];
 const report=q.qs.map((question,index)=>{
  const answer=q.answers[index],correct=answer===question.a;
  return `<article class="rev ${correct?'ok':'bad'}">
   <h3>${index+1}. ${esc(question.q)}</h3>
   ${question.passage?`<details><summary>Savol matni</summary><p>${esc(question.passage)}</p></details>`:''}
   <p>${answer===undefined?'Javob berilmadi.':'Siz tanladingiz: '+esc(question.o[answer])}</p>
   <p><strong>To‘g‘ri javob</strong> · ${esc(question.o[question.a])}</p>
   <p>${esc(question.why)}</p>
  </article>`;
 }).join('');
 app.innerHTML=`<section class="demo-report">
  <div class="demo-report-top">
   <div><p class="coach-label">BEPUL TEST NATIJASI</p><h1 tabindex="-1">${q.retry?'Takrorlash yakunlandi':'Mashq yakunlandi'}</h1><p>${esc(q.title)}</p></div>
   <div class="demo-score"><strong>${score}<span>/${total}</span></strong><span>to‘g‘ri javob</span></div>
  </div>
  ${helperMarkup()}
  ${weeklyMessage?`<p role="status">${esc(weeklyMessage)}</p>`:''}
  ${q.weeklySync?'<p role="status" id="weekly-save-status"></p><button type="button" class="secondary" id="weekly-retry-save" hidden>Qayta saqlash</button>':''}
  ${topics.length?`<div class="demo-topics"><h2>Takrorlash uchun mavzular</h2><ul>${topics.map(topic=>`<li>${esc(topic)}</li>`).join('')}</ul></div>`:''}
  <div class="actions">${missed.length?'<button type="button" id="demo-retry">Xatolarni qayta ishlash</button>':''}<button class="secondary" data-page="${q.challenge?'challenge':'demo'}">Boshqa testni tanlash</button><button class="secondary" data-demo-offer hidden>Tariflarni solishtirish</button></div>
  ${!q.retry&&!q.challenge?`<div class="weekly-prompt">
    <a class="weekly-entry" href="${weeklyPath(q.packId)}" data-weekly-pack="${q.packId}">${q.weeklyDay?'7 kunlik rejaga qaytish':'Shu fan bo‘yicha 7 kunlik reja'} <span aria-hidden="true">↗</span></a>
  </div>`:''}
  ${q.retry||q.weeklyDay||q.challenge?'':`<div class="practice-share">
   <button class="secondary" type="button" id="share-demo">Test havolasini ulashish</button>
   <p id="share-status" role="status" hidden></p>
   <input id="share-link" type="url" aria-label="Test havolasi" value="${esc(new URL(packPath(q.packId),location.origin).href)}" readonly hidden>
  </div>`}
 </section>
 <section class="demo-answer-report" aria-label="Javoblar tahlili"><h2>Javoblar tahlili</h2>${report}</section>
 <section class="demo-offer" id="demo-offer" hidden>
  <h2>Ko‘proq mashq qilmoqchimisiz?</h2>
  <div class="demo-plan-grid">
   <div><h3>Go</h3><p>Har bir yo‘nalishdagi test paketlarining yarmi, kamida bittadan ochiladi.</p></div>
   <div><h3>Premium</h3><p>Barcha yo‘nalishlardagi test paketlari ochiladi.</p></div>
  </div>
  <p>To‘lov bir martalik. Obuna tasdiqlangach, 30 kun amal qiladi.</p>
  <button data-page="plans">Go va Premium narxlarini ko‘rish <span aria-hidden="true">↗</span></button>
 </section>`;
 if(missed.length){
  const pack=q.challenge?{bank:q.bank,title:q.title,demo:true,challenge:true}:freePacks.find(pack=>pack.packId===q.packId);
  $('#demo-retry').onclick=()=>startQuiz({...pack,retry:true,qs:missed});
 }
 if(q.weeklySync){
  const status=$('#weekly-save-status'), retry=$('#weekly-retry-save');
  async function save(){
   retry.hidden=true;
   status.textContent='Hisobga saqlanmoqda…';
   try{
    await weeklyRequest({packId:q.packId,day:q.weeklyDay,answers:q.qs.map((_,index)=>q.answers[index])});
    status.textContent=q.weeklyDay+'-kun hisobingizga saqlandi.';
   }catch(error){
    status.textContent=error.message;
    retry.hidden=false;
   }
  }
  retry.onclick=()=>void save();
  void save();
 }
 if(!q.retry&&!q.weeklyDay&&!q.challenge)$('#share-demo').onclick=()=>void shareDemo(q.title);
 helperReact(app,score===total?'celebrate':'happy',score===total?'Barakalla, barcha javoblaring to‘g‘ri!':'Har bir izohda javobni qanday topish ko‘rsatilgan.');
 const offer=$('#demo-offer');
 const offerShortcut=app.querySelector('[data-demo-offer]');
 offerShortcut.onclick=()=>offer.querySelector('button').focus();
 void accountRequest.then(user=>{
  if(q.retry||q.weeklyDay||user?.unlimited||Date.parse(user?.premiumUntil)>Date.now())return;
  offer.hidden=false;
  offerShortcut.hidden=false;
 });
 enter();
 app.querySelector('h1').focus({preventScroll:true});
 jumpToApp();
}
async function shareDemo(title){
 const link=$('#share-link'),status=$('#share-status');
 if(navigator.share){
  try{
   await navigator.share({title:'Exam AI · '+title,text:'Exam AI’da '+title+' bo‘yicha bepul testni sinab ko‘ring.',url:link.value});
   return;
  }catch(error){
   if(error.name==='AbortError')return;
  }
 }
 status.hidden=false;
 try{
  await navigator.clipboard.writeText(link.value);
  status.textContent='Test havolasi nusxalandi.';
 }catch{
  status.textContent='Havolani nusxalab ulashishingiz mumkin.';
  link.hidden=false;
  link.focus();
  link.select();
 }
}
function finish(){clearInterval(timer);const q=quiz;if(!q)return;quiz=null;const score=q.qs.filter((x,i)=>q.answers[i]===x.a).length,pct=Math.round(score/q.qs.length*100),C=2*Math.PI*54;
if(q.demo){showDemoResult(q,score);return;}
recordReview(q);
const needsWork=q.qs.filter((question,index)=>q.answers[index]!==question.a||q.struggled[index]).length;
const seconds=Math.max(0,Math.min(1200,Math.floor((Date.now()-q.started)/1000)));
const today=dayKey(new Date());
if(q.reviewEntries){
 try{localStorage.setItem('cefr-local-results',JSON.stringify([{review:true,seconds,day:today},...read()].slice(0,100)))}catch{}
 app.innerHTML='<section class="result">'+helperMarkup()+'<h1>Takrorlash yakunlandi</h1><p>'+score+' / '+q.qs.length+' to‘g‘ri</p><div class="actions"><button data-page="review">Navbatdagi takrorlash</button><button class="secondary" data-page="home">Bosh sahifa</button></div></section>'+q.qs.map((question,index)=>'<article class="rev '+(q.answers[index]===question.a?'ok':'bad')+'"><b>'+esc(question.q)+'</b><p>'+esc(question.o[question.a])+'</p><p>'+esc(question.why)+'</p></article>').join('');
 helperReact(app,needsWork?'encourage':'celebrate',needsWork?'Qiyin savollar navbatda qoldi. Izohlarni ko‘rib chiqishing mumkin.':'Barakalla! Takrorlashdagi barcha javoblaring to‘g‘ri.');
 enter();
 return;
}

try{localStorage.setItem('cefr-local-results',JSON.stringify([{bank:q.bank,score,total:q.qs.length,seconds,date:new Date().toLocaleDateString(),day:today},...read()].slice(0,100)))}catch{}
app.innerHTML='<section class="result">'+helperMarkup()+'<div class="ring" style="--c:'+C+';--o:'+C*(1-pct/100)+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54"/></svg><b>'+pct+'%</b></div><h1>Natija: '+score+'/'+q.qs.length+'</h1><p>Norasmiy mashq bahosi · +'+score*10+' XP</p><p id="save-status" role="status">Natija qurilmadagi tarixga qo‘shildi.</p><button data-page="quiz">Yangi mashq</button>'+(needsWork?' <button class="secondary" data-page="review">Xatolarni takrorlash</button>':'')+'</section>'+(q.variant?.script?'<details><summary>Audio matnini ochish</summary><p>'+esc(q.variant.script)+'</p></details>':'')+q.qs.map((x,i)=>{const a=q.answers[i],ok=a===x.a;return '<article class="rev '+(ok?'ok':'bad')+'"><b>'+(ok?'✓ ':'✗ ')+esc(x.q)+'</b>'+(ok?'':'<p>Sizning javobingiz: '+(a===undefined?'javob berilmagan':esc(x.o[a]))+'</p>')+'<p>To‘g‘ri: '+esc(x.o[x.a])+'</p><p>'+esc(x.why)+'</p></article>'}).join('')+'<button data-page="quiz">Yangi mashq</button>';enter();
helperReact(app,pct>=70?'happy':'encourage',pct===100?'Ajoyib! Barcha javoblar to‘g‘ri.':pct>=70?'Yaxshi natija! Izohlarni o‘qib, bilimingni mustahkamla.':'Paket tugadi. Quyidagi izohlar qaysi mavzuni qayta mashq qilishni ko‘rsatadi.');
const status=$('#save-status');
void call('/api/results',{id:q.id,bank:q.bank,batch:q.batch,answers:q.answers})
.then(()=>{status.textContent='Natija Google hisobingga saqlandi. ';const certificate=document.createElement('a');certificate.href='/certificate?attempt='+encodeURIComponent(q.id);certificate.textContent='Sertifikatni ochish';status.append(certificate)})
.catch(error=>{status.textContent='Hisobga saqlanmadi. '+error.message})}
document.addEventListener('click',event=>{
 const weeklyLink=event.target.closest('[data-weekly-pack]');
 if(weeklyLink&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
  event.preventDefault();
  const packId=weeklyLink.dataset.weeklyPack;
  history.replaceState(null,'',weeklyPath(packId));
  void page('weekly',{packId});
  return;
 }
 const button=event.target.closest('[data-page]');
 if(!button)return;
 const destination=button.dataset.page;
 if(destination==='weekly'){
  history.replaceState(null,'',weeklyPath(button.dataset.packId));
  void page('weekly',{packId:button.dataset.packId});
  return;
 }
 if(destination==='home'||destination==='demo'||destination==='ziyo'||destination==='mock'||destination==='challenge'||destination==='benchmark'){
  const url=new URL(location.href);
  url.searchParams.delete('plan');
  url.searchParams.delete('ziyo');
  url.searchParams.delete('demo');
  url.searchParams.delete('mock');
  url.searchParams.delete('challenge');
  url.searchParams.delete('benchmark');
  if(destination==='demo')url.searchParams.set('demo','1');
  if(destination==='ziyo')url.searchParams.set('ziyo','1');
  if(destination==='mock')url.searchParams.set('mock','1');
  if(destination==='challenge')url.searchParams.set('challenge','1');
  if(destination==='benchmark')url.searchParams.set('benchmark','1');
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 const previousVersion=pageVersion;
 void page(destination);
 if(pageVersion!==previousVersion&&(button.closest('nav')||destination==='plans'||destination==='mock'||destination==='challenge'||destination==='benchmark')){
  if(destination==='home')window.scrollTo({top:0,behavior:'instant'});
  else jumpToApp();
  app.focus({preventScroll:true});
 }
});
document.addEventListener('keydown',e=>{if(!quiz||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const n=+e.key,q=quiz.qs[quiz.i];if(n>=1&&n<=q.o.length){choose(n-1)}else if(e.key==='ArrowRight'&&quiz.i<quiz.qs.length-1){quiz.i++;render()}else if(e.key==='ArrowLeft'&&quiz.i>0){quiz.i--;render()}});
$('#theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches,t=dark?'light':'dark';r.dataset.theme=t;try{localStorage.setItem('exam-theme',t)}catch{}};
document.addEventListener('click',event=>{
 if(event.target.closest('[data-learning-profile]'))openOnboarding({onDone:()=>void page('home')});
});
const mockPapers={
 ielts:{
  title:'IELTS Academic · 4 bo‘limli sinov',language:'English',format:'IELTS',level:'AUTO',
  writing:[
   'Task 1. A college survey reports transport choices in 2020 and 2025: bus 40% → 34%, car 28% → 20%, bicycle 12% → 24%, walking 20% → 22%. Summarise the main features and make relevant comparisons. Write at least 150 words.',
   'Task 2. Some cities are replacing car parking with spaces for walking and cycling. To what extent do you agree or disagree? Explain your position with reasons and examples. Write at least 250 words.'
  ],
  speaking:'Part 1. How do you usually travel to school or work, and why?\nPart 2. Describe a trip that changed your opinion about a place. Explain where you went, what happened and how your opinion changed.\nPart 3. How can cities make public transport more attractive? Should the same policies apply in large and small towns?'
 },
 german:{
  title:'Nemis Multilevel · 4 bo‘limli sinov',language:'German',format:'Multilevel',level:'AUTO',
  writing:[
   'Eine Freundin möchte einen Sprachkurs besuchen. Schreiben Sie ihr, welchen Kurs Sie empfehlen, warum er passt und wann Sie gemeinsam hingehen können.',
   'Schreiben Sie einen Forumsbeitrag über kostenlose öffentliche Verkehrsmittel. Nennen Sie einen Vorteil und einen Nachteil, begründen Sie Ihre Meinung und machen Sie einen konkreten Vorschlag.'
  ],
  speaking:'Teil 1. Wie kommst du normalerweise zur Schule oder zur Arbeit? Warum?\nTeil 2. Erzählen Sie von einer Reise, die Sie überrascht hat. Beschreiben Sie den Ort, das Erlebnis und Ihre Reaktion.\nTeil 3. Sollte der öffentliche Nahverkehr kostenlos sein? Wägen Sie Vor- und Nachteile ab und begründen Sie Ihre Position.'
 }
};
const mockSteps=['Listening','Reading','Writing','Speaking'];
const mockFullGroups={
 "ielts": [
  [
   [
    "This is a message from Riverside Library about a reading workshop. We had planned to use the upstairs study room, but the speaker needs a projector. Please go to the main hall instead. The session now starts at 10 rather than 9. Arrive 15 minutes early. We have 16 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the main hall",
       "the upstairs study room",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the main hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "10:00"
      ],
      3,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the speaker needs a projector",
       "the organiser moved to another town"
      ],
      2,
      "The reason given is that the speaker needs a projector."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "15",
       "20",
       "25"
      ],
      1,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 16 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from West Park Centre about a bicycle repair session. We had planned to use the courtyard, but heavy rain is expected. Please go to the covered garage instead. The session now starts at 11 rather than 9. Arrive 15 minutes early. We have 19 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the courtyard",
       "the reception desk",
       "the covered garage",
       "the outdoor stage"
      ],
      2,
      "The updated venue is the covered garage."
     ],
     [
      "What is the new start time?",
      [
       "11:00",
       "9:00",
       "12:00",
       "13:00"
      ],
      0,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town",
       "heavy rain is expected"
      ],
      3,
      "The reason given is that heavy rain is expected."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "15",
       "25"
      ],
      2,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 19 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from Central Station about a travel information session. We had planned to use the ticket hall, but a rail group needs the ticket hall. Please go to the waiting room instead. The session now starts at 10 rather than 9. Arrive 15 minutes early. We have 22 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the ticket hall",
       "the waiting room",
       "the reception desk",
       "the outdoor stage"
      ],
      1,
      "The updated venue is the waiting room."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "10:00",
       "12:00"
      ],
      2,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "a rail group needs the ticket hall",
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      0,
      "The reason given is that a rail group needs the ticket hall."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "25",
       "15"
      ],
      3,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Book a place in advance",
       "Wait at the original venue"
      ],
      2,
      "There are only 22 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from Maple Community Centre about a language exchange. We had planned to use the café, but the café closes early. Please go to the small hall instead. The session now starts at 11 rather than 9. Arrive 15 minutes early. We have 25 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the small hall",
       "the café",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the small hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "13:00"
      ],
      1,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the café closes early",
       "the organiser moved to another town"
      ],
      2,
      "The reason given is that the café closes early."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "15",
       "10",
       "20",
       "25"
      ],
      0,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Wait at the original venue",
       "Book a place in advance"
      ],
      3,
      "There are only 25 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from Museum of Transport about a model railway workshop. We had planned to use the old workshop, but the workshop has no heating. Please go to the education room instead. The session now starts at 10 rather than 9. Arrive 15 minutes early. We have 28 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the old workshop",
       "the reception desk",
       "the outdoor stage",
       "the education room"
      ],
      3,
      "The updated venue is the education room."
     ],
     [
      "What is the new start time?",
      [
       "10:00",
       "9:00",
       "11:00",
       "12:00"
      ],
      0,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "the workshop has no heating",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      1,
      "The reason given is that the workshop has no heating."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "15",
       "25"
      ],
      2,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Book a place in advance",
       "Bring their own projector",
       "Call after the session",
       "Wait at the original venue"
      ],
      0,
      "There are only 28 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from Buswell Community Hub about a book exchange. We had planned to use room three, but more books have been donated. Please go to room seven instead. The session now starts at 11 rather than 9. Arrive 15 minutes early. We have 31 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "room three",
       "the reception desk",
       "the outdoor stage",
       "room seven"
      ],
      3,
      "The updated venue is room seven."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "12:00",
       "13:00",
       "11:00"
      ],
      3,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "more books have been donated",
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      0,
      "The reason given is that more books have been donated."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "15",
       "20",
       "25"
      ],
      1,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Book a place in advance",
       "Wait at the original venue"
      ],
      2,
      "There are only 31 places, so advance booking is required."
     ]
    ]
   ],
   [
    "This is a message from Brookside College about a university advice session. We had planned to use the staff room, but the event is open to more students. Please go to the assembly hall instead. The session now starts at 10 rather than 9. Arrive 15 minutes early. We have 34 places, so book in advance.",
    [
     [
      "Where should participants go?",
      [
       "the assembly hall",
       "the staff room",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the assembly hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "10:00"
      ],
      3,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town",
       "the event is open to more students"
      ],
      3,
      "The reason given is that the event is open to more students."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "15",
       "10",
       "20",
       "25"
      ],
      0,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 34 places, so advance booking is required."
     ]
    ]
   ],
   [
    "Maya: The council wants the trial to begin on 12 May, when the cycle counter arrives. Leo: We can install it then, but the first usable week starts on Monday the nineteenth. The market moves into the square for three days in between. Maya: We should still record those readings. Leo: Certainly, but keep them in a separate file. A busy market is useful for testing whether the device can distinguish bicycles from pushchairs, though it is a poor baseline for weekday commuting. Maya: What about volunteers? Leo: We initially wanted them to count every afternoon. Instead, ask them to repeat two one-hour observations at the same times on different days. That will help us check whether the device is consistent. Maya: And if rain cancels one? Leo: Reschedule for the same hour next week. Changing the hour would make the comparison harder.",
    [
     [
      "When should the regular baseline week begin?",
      [
       "12 May",
       "Three days before the market",
       "19 May",
       "The day the device arrives"
      ],
      2,
      "The device arrives on 12 May, but Leo reserves the week beginning 19 May for normal observations."
     ],
     [
      "Why should market readings be kept separately?",
      [
       "The market conditions differ from typical commuting conditions.",
       "The counter cannot store data collected over three days.",
       "The council does not accept measurements from public events.",
       "The volunteers will use a different counter at the market."
      ],
      0,
      "The market can test classification, but its traffic does not represent normal weekday commuting."
     ],
     [
      "What is the revised plan for volunteers?",
      [
       "Observe every afternoon until the market finishes.",
       "Count two hours continuously on the same day.",
       "Observe only when the electronic counter is unavailable.",
       "Repeat matched one-hour observations on different days."
      ],
      3,
      "Leo narrows the plan to two comparable shifts rather than an observation every afternoon."
     ],
     [
      "What should stay the same if rain causes a postponement?",
      [
       "The day of the month",
       "The hour of observation",
       "The number of recorded bicycles",
       "The weather conditions"
      ],
      1,
      "They should reschedule for the same hour the following week."
     ],
     [
      "What two things does the discussion treat as separate checks?",
      [
       "The council’s budget and the market’s opening hours",
       "The arrival date and the volunteers’ travel time",
       "The device’s ability to classify traffic and its consistency across observations",
       "The speed of installation and the length of the market"
      ],
      2,
      "Market readings test classification; repeated matched observations test consistency."
     ]
    ]
   ]
  ],
  [
   [
    "A reading workshop at Riverside Library was first advertised for 9:00 in the upstairs study room. Because the speaker needs a projector, it will take place in the main hall at 10:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 16 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the main hall",
       "the upstairs study room",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the main hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "10:00"
      ],
      3,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the speaker needs a projector",
       "the organiser moved to another town"
      ],
      2,
      "The reason given is that the speaker needs a projector."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "15",
       "20",
       "25"
      ],
      1,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 16 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A bicycle repair session at West Park Centre was first advertised for 9:00 in the courtyard. Because heavy rain is expected, it will take place in the covered garage at 11:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 19 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the courtyard",
       "the reception desk",
       "the covered garage",
       "the outdoor stage"
      ],
      2,
      "The updated venue is the covered garage."
     ],
     [
      "What is the new start time?",
      [
       "11:00",
       "9:00",
       "12:00",
       "13:00"
      ],
      0,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town",
       "heavy rain is expected"
      ],
      3,
      "The reason given is that heavy rain is expected."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "15",
       "25"
      ],
      2,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 19 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A travel information session at Central Station was first advertised for 9:00 in the ticket hall. Because a rail group needs the ticket hall, it will take place in the waiting room at 10:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 22 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the ticket hall",
       "the waiting room",
       "the reception desk",
       "the outdoor stage"
      ],
      1,
      "The updated venue is the waiting room."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "10:00",
       "12:00"
      ],
      2,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "a rail group needs the ticket hall",
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      0,
      "The reason given is that a rail group needs the ticket hall."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "25",
       "15"
      ],
      3,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Book a place in advance",
       "Wait at the original venue"
      ],
      2,
      "There are only 22 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A language exchange at Maple Community Centre was first advertised for 9:00 in the café. Because the café closes early, it will take place in the small hall at 11:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 25 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the small hall",
       "the café",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the small hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "13:00"
      ],
      1,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the café closes early",
       "the organiser moved to another town"
      ],
      2,
      "The reason given is that the café closes early."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "15",
       "10",
       "20",
       "25"
      ],
      0,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Wait at the original venue",
       "Book a place in advance"
      ],
      3,
      "There are only 25 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A model railway workshop at Museum of Transport was first advertised for 9:00 in the old workshop. Because the workshop has no heating, it will take place in the education room at 10:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 28 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the old workshop",
       "the reception desk",
       "the outdoor stage",
       "the education room"
      ],
      3,
      "The updated venue is the education room."
     ],
     [
      "What is the new start time?",
      [
       "10:00",
       "9:00",
       "11:00",
       "12:00"
      ],
      0,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "the workshop has no heating",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      1,
      "The reason given is that the workshop has no heating."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "20",
       "15",
       "25"
      ],
      2,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Book a place in advance",
       "Bring their own projector",
       "Call after the session",
       "Wait at the original venue"
      ],
      0,
      "There are only 28 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A book exchange at Buswell Community Hub was first advertised for 9:00 in room three. Because more books have been donated, it will take place in room seven at 11:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 31 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "room three",
       "the reception desk",
       "the outdoor stage",
       "room seven"
      ],
      3,
      "The updated venue is room seven."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "12:00",
       "13:00",
       "11:00"
      ],
      3,
      "The original time was replaced by 11:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "more books have been donated",
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town"
      ],
      0,
      "The reason given is that more books have been donated."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "10",
       "15",
       "20",
       "25"
      ],
      1,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Call after the session",
       "Book a place in advance",
       "Wait at the original venue"
      ],
      2,
      "There are only 31 places, so advance booking is required."
     ]
    ]
   ],
   [
    "A university advice session at Brookside College was first advertised for 9:00 in the staff room. Because the event is open to more students, it will take place in the assembly hall at 10:00. Participants should arrive 15 minutes early to sign in. The organisers have set a limit of 34 places and ask everyone to book beforehand. The new arrangements apply only to this session.",
    [
     [
      "Where should participants go?",
      [
       "the assembly hall",
       "the staff room",
       "the reception desk",
       "the outdoor stage"
      ],
      0,
      "The updated venue is the assembly hall."
     ],
     [
      "What is the new start time?",
      [
       "9:00",
       "11:00",
       "12:00",
       "10:00"
      ],
      3,
      "The original time was replaced by 10:00."
     ],
     [
      "Why was the arrangement changed?",
      [
       "the session was cancelled",
       "no one booked a place",
       "the organiser moved to another town",
       "the event is open to more students"
      ],
      3,
      "The reason given is that the event is open to more students."
     ],
     [
      "How many minutes before the start should participants arrive?",
      [
       "15",
       "10",
       "20",
       "25"
      ],
      0,
      "Participants should arrive 15 minutes early."
     ],
     [
      "What should participants do before the session?",
      [
       "Bring their own projector",
       "Book a place in advance",
       "Call after the session",
       "Wait at the original venue"
      ],
      1,
      "There are only 34 places, so advance booking is required."
     ]
    ]
   ],
   [
    "Many towns have begun replacing bright streetlights with lamps that direct light downwards. Supporters claim that less light escapes into the sky while pedestrians retain enough illumination. But a decline in measured sky brightness does not by itself confirm that the same amount of light reaches the pavement. To investigate both effects, researchers compared three streets with redesigned lighting and three nearby streets that retained their original lamps. Measurements were taken at the same time of night on evenings without cloud. Sky brightness declined near all three redesigned streets. Pavement illumination remained comparable on two, but fell at crossings on the third, where trees shaded the new fixtures. After the council moved the affected lamps, measurements at the crossings recovered. The authors therefore recommend testing the installation as well as selecting the fixture. They did not measure changes in pedestrian behaviour or traffic collisions.",
    [
     [
      "What does the opening paragraph distinguish?",
      [
       "The age of a lamp and the cost of replacing it",
       "Light escaping into the sky and light reaching the pavement",
       "The number of streets and the number of pedestrians",
       "Cloud cover and the time of sunrise"
      ],
      1,
      "Lower sky brightness and adequate pavement illumination are separate outcomes."
     ],
     [
      "Why were streets with original lamps included?",
      [
       "To compare a redesign with locations where lighting stayed the same",
       "To identify where trees should be planted",
       "To estimate the cost of repairing a fixture",
       "To determine whether pedestrians prefer one street"
      ],
      0,
      "Unchanged locations provide a comparison for the redesigned streets."
     ],
     [
      "The redesign initially maintained pavement illumination on every redesigned street.",
      [
       "True",
       "False",
       "Not given"
      ],
      1,
      "Illumination fell at crossings on the third redesigned street before the lamps were moved."
     ],
     [
      "Did the researchers establish whether the redesign reduced traffic collisions?",
      [
       "Yes, collisions decreased.",
       "Yes, collisions stayed unchanged.",
       "No, collision outcomes were outside the study.",
       "No, collisions increased at all crossings."
      ],
      2,
      "The last sentence says the researchers did not measure collisions."
     ],
     [
      "What practical conclusion is best supported?",
      [
       "Trees should be removed whenever lighting changes.",
       "Downward-facing fixtures should be avoided near crossings.",
       "A lower reading in the sky proves the job is finished.",
       "Fixture choice and positioning should both be checked on site."
      ],
      3,
      "Repositioning the lamps restored crossing illumination, so installation details affect the outcome."
     ]
    ]
   ]
  ]
 ],
 "german": [
  [
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Freitag vorgesehen. Wir treffen uns stattdessen am Samstag um 18:30 Uhr. Treffpunkt ist: Bibliothek. Die Änderung ist nötig, weil Folgendes gilt: Raum wird renoviert. Bitte bringen Sie einen Ausweis mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Bibliothek",
       "Stadtmuseum",
       "Sporthalle",
       "Hauptpost"
      ],
      0,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Freitag",
       "Samstag",
       "Sonntag",
       "Kein neuer Termin"
      ],
      1,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "18:00",
       "19:00",
       "18:30",
       "12:30"
      ],
      2,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Zug fällt aus",
       "Leitung ist krank",
       "Angebot ist zu teuer",
       "Raum wird renoviert"
      ],
      3,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "einen Laptop",
       "einen Ausweis",
       "ein Handtuch",
       "einen Schlüssel"
      ],
      1,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Montag vorgesehen. Wir treffen uns stattdessen am Dienstag um 16:15 Uhr. Treffpunkt ist: Jugendzentrum. Die Änderung ist nötig, weil Folgendes gilt: Heizung wird repariert. Bitte bringen Sie eine Schere mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Rathaus",
       "Jugendzentrum",
       "Kino",
       "Hauptpost"
      ],
      1,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Montag",
       "Mittwoch",
       "Dienstag",
       "Kein neuer Termin"
      ],
      2,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "16:00",
       "16:30",
       "12:30",
       "16:15"
      ],
      3,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Heizung wird repariert",
       "Kurs ist ausgebucht",
       "Bus fährt später",
       "Angebot ist zu teuer"
      ],
      0,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "ein Wörterbuch",
       "eine Eintrittskarte",
       "eine Schere",
       "einen Schlüssel"
      ],
      2,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Freitag vorgesehen. Wir treffen uns stattdessen am Donnerstag um 08:45 Uhr. Treffpunkt ist: Bahnhof. Die Änderung ist nötig, weil Folgendes gilt: Straße ist gesperrt. Bitte bringen Sie eine Trinkflasche mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Marktplatz",
       "Schulhof",
       "Bahnhof",
       "Hauptpost"
      ],
      2,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Freitag",
       "Mittwoch",
       "Kein neuer Termin",
       "Donnerstag"
      ],
      3,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "08:45",
       "08:15",
       "09:00",
       "12:30"
      ],
      0,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Eintritt ist kostenlos",
       "Straße ist gesperrt",
       "Wetter wird wärmer",
       "Angebot ist zu teuer"
      ],
      1,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "einen Drucker",
       "eine Lampe",
       "einen Schlüssel",
       "eine Trinkflasche"
      ],
      3,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Dienstag vorgesehen. Wir treffen uns stattdessen am Mittwoch um 17:20 Uhr. Treffpunkt ist: Musikschule. Die Änderung ist nötig, weil Folgendes gilt: Bühne ist besetzt. Bitte bringen Sie Notenpapier mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Bäckerei",
       "Bürgerbüro",
       "Hauptpost",
       "Musikschule"
      ],
      3,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Mittwoch",
       "Dienstag",
       "Donnerstag",
       "Kein neuer Termin"
      ],
      0,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "17:00",
       "17:20",
       "17:40",
       "12:30"
      ],
      1,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Tickets sind ausverkauft",
       "Lehrerin ist im Urlaub",
       "Bühne ist besetzt",
       "Angebot ist zu teuer"
      ],
      2,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "Notenpapier",
       "Sportschuhe",
       "einen Stadtplan",
       "einen Schlüssel"
      ],
      0,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Samstag vorgesehen. Wir treffen uns stattdessen am Sonntag um 10:10 Uhr. Treffpunkt ist: Schwimmbad. Die Änderung ist nötig, weil Folgendes gilt: Haupteingang ist geschlossen. Bitte bringen Sie eine Badekappe mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Schwimmbad",
       "Theater",
       "Vereinshaus",
       "Hauptpost"
      ],
      0,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Samstag",
       "Sonntag",
       "Montag",
       "Kein neuer Termin"
      ],
      1,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "10:00",
       "10:20",
       "10:10",
       "12:30"
      ],
      2,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Trainer kommt später",
       "Gruppe ist zu klein",
       "Angebot ist zu teuer",
       "Haupteingang ist geschlossen"
      ],
      3,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "einen Regenschirm",
       "eine Badekappe",
       "ein Foto",
       "einen Schlüssel"
      ],
      1,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Eine Mitteilung zum nächsten Termin: Ursprünglich war der Mittwoch vorgesehen. Wir treffen uns stattdessen am Freitag um 14:40 Uhr. Treffpunkt ist: Volkshochschule. Die Änderung ist nötig, weil Folgendes gilt: Beamer ist defekt. Bitte bringen Sie einen Kopfhörer mit. Kommen Sie zehn Minuten vor Beginn.",
    [
     [
      "Wie lautet der neue Treffpunkt?",
      [
       "Universität",
       "Volkshochschule",
       "Berufsschule",
       "Hauptpost"
      ],
      1,
      "Der Treffpunkt wird in der Mitteilung ausdrücklich genannt."
     ],
     [
      "An welchem Tag findet der Termin jetzt statt?",
      [
       "Mittwoch",
       "Donnerstag",
       "Freitag",
       "Kein neuer Termin"
      ],
      2,
      "„Stattdessen“ leitet den neuen Tag ein."
     ],
     [
      "Wann beginnt der Termin?",
      [
       "14:15",
       "15:00",
       "12:30",
       "14:40"
      ],
      3,
      "Die genannte Uhrzeit ist der Beginn, nicht die Ankunftszeit."
     ],
     [
      "Warum wurde der Termin geändert?",
      [
       "Beamer ist defekt",
       "Gebühr hat sich erhöht",
       "Kopien fehlen",
       "Angebot ist zu teuer"
      ],
      0,
      "Die Mitteilung nennt den Grund nach „weil“ ausdrücklich."
     ],
     [
      "Was sollen Teilnehmende mitbringen?",
      [
       "eine Wasserwaage",
       "einen Helm",
       "einen Kopfhörer",
       "einen Schlüssel"
      ],
      2,
      "Auf „Bitte bringen Sie … mit“ folgt der gesuchte Gegenstand."
     ]
    ]
   ],
   [
    "Moderatorin: Der Verein wollte ursprünglich alle ausgeliehenen Geräte zum Monatsende zurückhaben. Frau König: Das gilt weiterhin für die Laptops, denn diese werden am ersten Montag des neuen Monats überprüft. Wer jedoch ein Tablet für die Ausstellung vorbereitet, kann es bis Mittwoch behalten. Voraussetzung ist eine kurze Nachricht bis Freitag. Moderatorin: Gilt das auch für Personen, die lediglich Fotos auf dem Tablet gespeichert haben? Frau König: Nein. Die Verlängerung gilt nur, wenn das Gerät tatsächlich bei der Ausstellung eingesetzt wird. Fotos können vorher auf einen privaten Datenträger kopiert werden. Am Mittwoch schließt die Rückgabestelle schon um vierzehn Uhr, bei Bedarf gibt es aber bis achtzehn Uhr ein Schließfach am Seiteneingang.",
    [
     [
      "Für welche Geräte gilt die ursprüngliche Frist weiterhin?",
      [
       "Für alle Tablets",
       "Für die Laptops",
       "Nur für Geräte ohne Fotos",
       "Für keine Geräte"
      ],
      1,
      "Laptops werden am ersten Montag überprüft; deshalb bleibt ihre Frist unverändert."
     ],
     [
      "Wann kann ein Tablet bis Mittwoch behalten werden?",
      [
       "Wenn es für die Ausstellung eingesetzt wird und man sich bis Freitag meldet.",
       "Wenn man erst am Montag eine Verlängerung beantragt.",
       "Wenn private Fotos darauf liegen.",
       "Wenn es am ersten Montag überprüft wird."
      ],
      0,
      "Die Ausnahme setzt sowohl den Einsatz bei der Ausstellung als auch eine rechtzeitige Nachricht voraus."
     ],
     [
      "Wie sollen Teilnehmende mit privaten Fotos umgehen?",
      [
       "Dem Verein die Fotos schicken.",
       "Die Fotos öffentlich zeigen.",
       "Das Tablet ohne Rücksprache länger behalten.",
       "Die Fotos vorher auf einen privaten Datenträger kopieren."
      ],
      3,
      "Das Kopieren ist als Alternative zur Verlängerung vorgesehen."
     ],
     [
      "Wo kann man am Mittwoch um 16 Uhr ein Gerät zurückgeben?",
      [
       "An der regulären Rückgabestelle",
       "Beim Ausstellungseingang",
       "Im Schließfach am Seiteneingang",
       "Erst am folgenden Montag"
      ],
      2,
      "Die Rückgabestelle schließt um 14 Uhr; das Schließfach bleibt bis 18 Uhr verfügbar."
     ],
     [
      "Worin bestand das Missverständnis der Moderatorin?",
      [
       "Sie setzte das Speichern von Fotos mit der Nutzung in der Ausstellung gleich.",
       "Sie ging davon aus, dass die Ausstellung abgesagt worden war.",
       "Sie dachte, dass das Schließfach bereits um 14 Uhr schließt.",
       "Sie nahm an, dass nur Laptops ausgeliehen wurden."
      ],
      0,
      "Ihre Nachfrage betrifft Fotos, während Frau König den tatsächlichen Einsatz des Tablets als Bedingung nennt."
     ]
    ]
   ]
  ],
  [
   [
    "Die Stadt stellte an drei Schulen kostenlose Wasserspender auf. Im ersten Monat sank der Verkauf von Einwegflaschen. Wie viel Müll vermieden wurde, blieb offen: Die Schulen erfassten nur ihre eigenen Verkäufe. Für die nächste Auswertung sollen die Abfallbehälter untersucht werden.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "Einwegflaschen wurden seltener verkauft.",
       "Die gesamte Müllmenge sank nachweislich.",
       "Alle Schulen der Stadt bekamen Spender.",
       "Das Vorhaben wurde nach einem Tag beendet."
      ],
      0,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Die Spender wieder entfernen.",
       "Den Flaschenpreis senken.",
       "Die Abfallbehälter untersuchen.",
       "Die Teilnehmenden grundsätzlich ausschließen."
      ],
      2,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Das Ergebnis bezieht sich auf das beschriebene Angebot.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      1,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      2,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik.",
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde."
      ],
      3,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Eine Bibliothek öffnete im Sommer länger. Unter der Woche nutzten Lernende das neue Angebot, samstags blieben die zusätzlichen Stunden wenig besucht. Die Leitung möchte daher im Herbst nur werktags länger öffnen. Ob die Kosten dadurch sinken, wird erst später berechnet.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "Die Kosten sind bereits gesunken.",
       "Unter der Woche wurde das Angebot genutzt.",
       "Samstags kamen die meisten Besucher.",
       "Das Vorhaben wurde nach einem Tag beendet."
      ],
      1,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Die Bibliothek völlig schließen.",
       "Jeden Samstag länger öffnen.",
       "Die Teilnehmenden grundsätzlich ausschließen.",
       "Die Öffnungszeiten abhängig vom Wochentag gestalten."
      ],
      3,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Das Ergebnis bezieht sich auf das beschriebene Angebot.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      2,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik.",
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren."
      ],
      3,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde.",
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      0,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Eine Schule testete digitale Hausaufgaben in zwei Klassen. Die Rückgabe gelang schneller, jedoch meldeten einige Familien Probleme mit dem Internetzugang. Für die nächste Phase sollen alle Aufgaben auch auf Papier verfügbar sein. Die Leistungen wurden noch nicht verglichen.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "Die Leistungen verbesserten sich bei allen.",
       "Die gesamte Schule stellte gleichzeitig um.",
       "Die Rückgabe wurde schneller.",
       "Das Vorhaben wurde nach einem Tag beendet."
      ],
      2,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Eine Papierfassung anbieten.",
       "Aufgaben nur noch online stellen.",
       "Die Internetprobleme ignorieren.",
       "Die Teilnehmenden grundsätzlich ausschließen."
      ],
      0,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik.",
       "Das Ergebnis bezieht sich auf das beschriebene Angebot."
      ],
      3,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren.",
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      0,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      1,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Ein Betrieb bot ein Jobticket an. Mehr Beschäftigte fuhren an Werktagen mit dem Bus. Einige Schichten enden aber nach der letzten Verbindung, sodass die Teilnahme dort niedrig blieb. Der Betrieb will mit dem Verkehrsunternehmen über spätere Fahrten sprechen.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "Alle Schichten profitierten gleich stark.",
       "Der Bus fuhr bereits länger.",
       "Das Vorhaben wurde nach einem Tag beendet.",
       "An Werktagen nutzten mehr Beschäftigte den Bus."
      ],
      3,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Das Jobticket abschaffen.",
       "Spätere Busverbindungen besprechen.",
       "Alle Schichten nachts beenden.",
       "Die Teilnehmenden grundsätzlich ausschließen."
      ],
      1,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Das Ergebnis bezieht sich auf das beschriebene Angebot.",
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      0,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      1,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      2,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Ein Museum führte ein kostenloses Abendprogramm ein. Die Besucherzahl stieg, aber viele Personen kamen nur einmal. Das Museum möchte durch eine Befragung erfahren, wie sich regelmäßige Besuche fördern lassen. Über zusätzliche Öffnungstage wurde noch nicht entschieden.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "Die Besucherzahl stieg.",
       "Die meisten kamen regelmäßig.",
       "Zusätzliche Tage wurden beschlossen.",
       "Das Vorhaben wurde nach einem Tag beendet."
      ],
      0,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Eintrittspreise erhöhen.",
       "Das Programm sofort ausweiten.",
       "Die Besucher befragen.",
       "Die Teilnehmenden grundsätzlich ausschließen."
      ],
      2,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Das Ergebnis bezieht sich auf das beschriebene Angebot.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      1,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      2,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik.",
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde."
      ],
      3,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Ein Verein verlieh Laptops an Jugendliche. Vor den Prüfungen waren alle Geräte ausgeliehen. In den Ferien fiel die Nachfrage stark. Der Verein plant, die Leihdauer während der Prüfungsphase zu begrenzen, damit mehr Personen Zugang erhalten.",
    [
     [
      "Welche Beobachtung wird ausdrücklich genannt?",
      [
       "In den Ferien stieg die Nachfrage.",
       "Vor den Prüfungen waren alle Geräte ausgeliehen.",
       "Der Verein verkaufte die Geräte.",
       "Das Vorhaben wurde nach einem Tag beendet."
      ],
      1,
      "Der Text nennt diese Beobachtung als bereits vorliegendes Ergebnis."
     ],
     [
      "Welche Folgemaßnahme entspricht am ehesten dem Text?",
      [
       "Die Geräte nur in den Ferien verleihen.",
       "Die Zahl der Geräte halbieren.",
       "Die Teilnehmenden grundsätzlich ausschließen.",
       "Die Leihdauer vor Prüfungen begrenzen."
      ],
      3,
      "Die Handlung folgt aus dem letzten Teil des Textes."
     ],
     [
      "Welche Aussage ist am besten belegt?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Das Ergebnis bezieht sich auf das beschriebene Angebot.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      2,
      "Die Ergebnisse lassen keine universelle Schlussfolgerung zu."
     ],
     [
      "Welche Schlussfolgerung würde die Ergebnisse auf andere Einrichtungen übertragen?",
      [
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik.",
       "Die Maßnahme muss in jeder anderen Einrichtung genauso funktionieren."
      ],
      3,
      "Der Text berichtet nur über das konkrete Projekt."
     ],
     [
      "Wie ist der Text hauptsächlich aufgebaut?",
      [
       "Er beschreibt ein Vorhaben und berichtet, was bisher beobachtet wurde.",
       "Die Maßnahme wurde ausschließlich aus rechtlichen Gründen eingeführt.",
       "Der Text gibt eine Schritt-für-Schritt-Anleitung zur Anmeldung.",
       "Die Beteiligten veröffentlichten bereits eine landesweite Statistik."
      ],
      0,
      "Der Text stellt das Vorhaben zuerst vor und berichtet dann über Beobachtungen."
     ]
    ]
   ],
   [
    "Eine Stadtbibliothek wollte herausfinden, ob längere Öffnungszeiten auch Menschen erreichen, die bisher selten kamen. In einer ersten Phase blieb die Bibliothek mittwochs bis einundzwanzig Uhr offen. Die Gesamtzahl der Besuche stieg, doch die meisten zusätzlichen Besuche stammten von Personen mit einem bestehenden Ausweis. Daraufhin organisierte das Team zusätzlich kurze Einführungen ohne Anmeldung. Im folgenden Monat stellten mehr Erstbesucher einen Antrag auf einen Ausweis. Allerdings fiel in diesen Zeitraum auch der Beginn des Semesters, in dem die Bibliothek gewöhnlich mehr Neuanmeldungen erhält. Die Leitung möchte das Angebot vorläufig beibehalten und im nächsten Frühjahr eine Vergleichsfiliale ohne Einführungen untersuchen.",
    [
     [
      "Warum reichte der anfängliche Besucherzuwachs als Nachweis für das Ziel der Bibliothek nicht aus?",
      [
       "Er bestand vor allem aus zusätzlichen Besuchen bisheriger Nutzer.",
       "Er wurde ausschließlich am Wochenende beobachtet.",
       "Die Bibliothek hatte die Öffnungszeiten bereits wieder verkürzt.",
       "Alle neuen Ausweise wurden noch vor dem Pilotprojekt ausgestellt."
      ],
      0,
      "Das Ziel war, seltene oder neue Besucher zu erreichen, während überwiegend bestehende Nutzer häufiger kamen."
     ],
     [
      "Welche Veränderung folgte auf die Einführung der Kurzführungen?",
      [
       "Die Zahl der Öffnungsstunden sank.",
       "Weniger Personen hatten einen Ausweis.",
       "Mehr Erstbesucher beantragten einen Ausweis.",
       "Die Bibliothek verlangte eine Anmeldung zur Einführung."
      ],
      2,
      "Der Text beschreibt mehr Ausweisanträge durch Erstbesucher im folgenden Monat."
     ],
     [
      "Welche alternative Erklärung nennt der Text für die Neuanmeldungen?",
      [
       "Eine neue Gebühr für Bibliotheksausweise",
       "Den Semesterbeginn",
       "Die Schließung einer anderen Filiale",
       "Eine Werbekampagne in den Schulen"
      ],
      1,
      "Zu Semesterbeginn gibt es gewöhnlich ohnehin mehr Neuanmeldungen."
     ],
     [
      "Die Leitung hat bereits beschlossen, die Einführungen dauerhaft in allen Filialen anzubieten.",
      [
       "Richtig",
       "Falsch",
       "Nicht im Text"
      ],
      1,
      "Die Leitung will das Angebot zunächst beibehalten und erst eine Vergleichsfiliale untersuchen."
     ],
     [
      "Welchen Zweck hat die geplante Vergleichsfiliale?",
      [
       "Sie soll herausfinden, ob die Bibliothek überhaupt außerhalb des Semesters genutzt wird.",
       "Sie ersetzt die bisherige Filiale, solange die Untersuchungen laufen.",
       "Sie soll ermitteln, welche Ausweise am schnellsten gedruckt werden.",
       "Sie bietet Vergleichsdaten, um den möglichen Beitrag der Einführungen besser einzuschätzen."
      ],
      3,
      "Eine Filiale ohne Einführungen hilft, andere gleichzeitig wirkende Faktoren einzuordnen."
     ]
    ]
   ]
  ]
 ]
};
const mockMinutes={ielts:[30,60,60,14],german:[45,60,60,15]};
function mockBandReference(step,score){
 const limits=[step===0?16:15,23,30,35];
 const reached=limits.filter(limit=>score>=limit).length;
 return reached?'IELTS mezon jadvalidagi erishilgan tayanch nuqta: Band '+(4+reached):'IELTS mezon jadvalidagi Band 5 tayanchidan past';
}
const mockKey=id=>'exam-ai-mock-v3-'+id;
function readMock(id){
 try{
  const value=JSON.parse(localStorage.getItem(mockKey(id)));
  if(Number.isInteger(value?.step)&&value.step>=0&&value.step<=4&&Number.isFinite(value.deadline)&&value.answers?.length===2&&value.answers.every(Array.isArray)&&Array.isArray(value.played)&&Array.isArray(value.text)&&value.assessments&&typeof value.assessments==='object')return value;
 }catch{}
 return null;
}
function overallIeltsBand(values){
 if(values.length!==4||!values.every(value=>Number.isFinite(value)&&value>=0&&value<=9&&Number.isInteger(value*2)))return null;
 return Math.round(values.reduce((total,value)=>total+value,0)/2)/2;
}
const mockIeltsCriteria=[
 ['Topshiriqni bajarish','Fikrlar izchilligi','Lug‘at boyligi','Grammatika'],
 ['Topshiriqqa javob','Fikrlar izchilligi','Lug‘at boyligi','Grammatika'],
 ['Ravonlik va izchillik','Lug‘at boyligi','Grammatika','Talaffuz']
];
function ieltsCriteriaMean(result){
 const bands=result?.ieltsBands;
 return Array.isArray(bands)&&bands.length===4&&bands.every(value=>Number.isFinite(value)&&value>=0&&value<=9&&Number.isInteger(value*2))
  ?bands.reduce((sum,value)=>sum+value,0)/4:null;
}
function mockIeltsPairs(assessments,teacher){
 const first=ieltsCriteriaMean(assessments[0]),second=ieltsCriteriaMean(assessments[1]);
 const speech=ieltsCriteriaMean(assessments[2]);
 return [['Writing',first===null||second===null?null:(first+second*2)/3,teacher[2]],['Speaking',speech,teacher[3]]]
  .map(([skill,estimate,reference])=>({skill,ai:estimate===null?null:Math.round(estimate*2)/2,reference}));
}
function mockIeltsComparison(pairs){
 return pairs.map(({skill,ai,reference})=>{
  if(ai===null)return skill+' · AI bandi olinmagan.';
  const difference=Number.isFinite(reference)?' · ustoz '+reference.toFixed(1)+' · farq '+Math.abs(ai-reference).toFixed(1):' · solishtirish uchun ustoz bandini kiriting.';
  return skill+' · AI taxmini '+ai.toFixed(1)+difference;
 }).join('\n');
}
const mockIeltsHistoryKey='exam-ai-ielts-band-comparisons-v1';
const comparisonSkills=['Writing','Writing Task 1','Writing Task 2','Speaking'];
function readMockIeltsHistory(){
 try{
  const history=JSON.parse(localStorage.getItem(mockIeltsHistoryKey));
  if(Array.isArray(history))return history.filter(item=>item&&typeof item.id==='string'&&comparisonSkills.includes(item.skill)&&[item.ai,item.reference].every(band=>Number.isFinite(band)&&band>=0&&band<=9&&Number.isInteger(band*2)));
 }catch{}
 return [];
}
function saveMockIeltsPairs(id,pairs){
 const history=readMockIeltsHistory().filter(item=>item.id!==id);
 for(const {skill,ai,reference} of pairs){
  if(Number.isFinite(ai)&&Number.isFinite(reference))history.push({id,skill,ai,reference});
 }
 try{localStorage.setItem(mockIeltsHistoryKey,JSON.stringify(history.slice(-200)));return true;}
 catch{return false;}
}
function mockIeltsHistoryMarkup(history){
 return comparisonSkills.map(skill=>{
  const sample=history.filter(item=>item.skill===skill);
  if(!sample.length)return '<p>'+skill+' · hozircha juft baho yo‘q.</p>';
  const differences=sample.map(({ai,reference})=>ai-reference);
  const mean=differences.reduce((total,diff)=>total+Math.abs(diff),0)/sample.length;
  const close=differences.filter(diff=>Math.abs(diff)<=.5).length;
  return '<p><strong>'+skill+'</strong> · '+sample.length+' ta taqqoslash · o‘rtacha farq '+mean.toFixed(2)+' band · 0,5 band ichida '+close+'/'+sample.length+'</p>';
 }).join('');
}
function mockIeltsCriteriaMarkup(data,slot){
 if(ieltsCriteriaMean(data)===null)return '';
 return '<details><summary>AI bandlari · mezonlar bo‘yicha</summary><ul>'+mockIeltsCriteria[slot].map((label,index)=>
  '<li>'+esc(label)+' · '+data.ieltsBands[index].toFixed(1)+'</li>').join('')+'</ul></details>';
}
function renderIeltsBandReport(container,state,save){
 if(!container)return;
 const values=Array.isArray(state.referenceBands)?state.referenceBands:[];
 const labels=['Listening','Reading','Writing','Speaking'];
 container.innerHTML='<h2>IELTS Overall Band hisoblagichi</h2><p>Listening va Reading uchun kalibrlangan sinovdan olingan bandni, Writing va Speaking uchun ustoz bergan bandni kiriting.</p><div class="grid">'+labels.map((label,index)=>{
  const options=Array.from({length:19},(_,i)=>{
   const band=i/2;
   return '<option value="'+band+'" '+(band===values[index]?'selected':'')+'>'+band.toFixed(1)+'</option>';
  }).join('');
  return '<label>'+label+'<select data-reference-band><option value="">Bandni tanlang</option>'+options+'</select></label>';
 }).join('')+'</div><p data-overall-band role="status"></p><h3>AI va ustoz bahosi</h3><p>Bir xil javobga ustoz bergan bandni kiriting. AI baholari kalibrlanmagan mashq taxminlaridir.</p><p data-band-comparison role="status" style="white-space:pre-line"></p><p data-band-storage role="status"></p><details><summary>Taqqoslash tarixi</summary><p>Hisob faqat shu brauzerda kiritilgan juft baholarga asoslanadi.</p><div data-band-history></div></details><p><a href="https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail" target="_blank" rel="noopener">IELTS hisoblash qoidalari</a></p><p><a href="https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf" target="_blank" rel="noopener">IELTS ekspertlari baholagan Writing namunalari</a></p>';
 const fields=[...container.querySelectorAll('[data-reference-band]')];
 const output=container.querySelector('[data-overall-band]');
 const comparison=container.querySelector('[data-band-comparison]');
 const storageStatus=container.querySelector('[data-band-storage]');
 const history=container.querySelector('[data-band-history]');
 function update(){
  const selected=fields.map(field=>field.value===''?null:Number(field.value));
  const band=overallIeltsBand(selected);
  const pairs=mockIeltsPairs(state.assessments,selected);
  comparison.textContent=mockIeltsComparison(pairs);
  history.innerHTML=mockIeltsHistoryMarkup(readMockIeltsHistory());
  output.textContent=band===null?'Hisoblash uchun to‘rtta bandni tanlang.':'Hisoblangan Overall Band · '+band.toFixed(1)+' / 9';
 }
 for(const field of fields)field.onchange=()=>{
  state.referenceBands=fields.map(field=>field.value===''?null:Number(field.value));
  state.comparisonId??=crypto.randomUUID();
  const persisted=save();
  const recorded=persisted&&saveMockIeltsPairs(state.comparisonId,mockIeltsPairs(state.assessments,state.referenceBands));
  storageStatus.textContent=recorded?'Bandlar shu brauzerda saqlandi.':'Bandlarni yoki taqqoslash tarixini brauzerda saqlab bo‘lmadi.';
  update();
 };
 update();
}
function showIeltsBenchmark(){
 app.innerHTML='<section class="mock-hero"><h1>IELTS AI bahosini tekshirish</h1><p>Ekspert avval baholagan topshiriq va javobni yuboring. Ekspert bandi AI javob bergach kiritiladi.</p><button class="secondary" data-page="mock">Sinovlarga qaytish</button></section><section><form id="benchmark-form"><label>Namuna turi<select id="benchmark-mode"><option value="Task 1">Writing Task 1</option><option value="Task 2">Writing Task 2</option><option value="Speaking">Speaking · to‘liq audio</option></select></label><label>Asl topshiriq yoki jadval ma’lumotlari<textarea id="benchmark-topic" maxlength="1500" required></textarea></label><label id="benchmark-answer-label">Asl yozma javob<textarea id="benchmark-answer" maxlength="6000" required></textarea></label><div id="benchmark-voice" class="speaking-recorder" hidden>'+recorderMarkup+'</div><button id="benchmark-submit">AI bahosini olish</button><p id="benchmark-status" role="status"></p></form><div id="benchmark-result" hidden></div><details><summary>Taqqoslash tarixi</summary><div id="benchmark-history"></div></details><p><a href="https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf" target="_blank" rel="noopener">IELTS ekspertlari baholagan Writing namunalari</a></p></section>';
 const form=$('#benchmark-form'),mode=$('#benchmark-mode'),topic=$('#benchmark-topic'),answer=$('#benchmark-answer'),voice=$('#benchmark-voice');
 const submit=$('#benchmark-submit'),status=$('#benchmark-status'),result=$('#benchmark-result');
 const refreshHistory=()=>{$('#benchmark-history').innerHTML=mockIeltsHistoryMarkup(readMockIeltsHistory());};
 refreshHistory();
 let request,assessment,lastFile;
 const sync=()=>{submit.disabled=Boolean(request||recorder?.busy());};
 let recorder;
 recorder=speakingRecorder(voice,()=>{
  const file=recorder?.snapshot()?.file;
  if(file!==lastFile){lastFile=file;clearResult();}
  sync();
 });
 function clearResult(){
  assessment=null;
  result.hidden=true;
 }
 mode.onchange=()=>{
  voice.hidden=mode.value!=='Speaking';
  $('#benchmark-answer-label').hidden=!voice.hidden;
  answer.required=voice.hidden;
  clearResult();
 };
 topic.oninput=answer.oninput=clearResult;
 closeEvaluation=()=>{if(recorder.busy()){recorder.stop('Yozuv yakunlanmoqda.');return false;}request?.abort();recorder.dispose();};
 form.onsubmit=async event=>{
  event.preventDefault();
  if(request||recorder.busy())return;
  clearResult();
  const controller=new AbortController();
  request=controller;
  const timeout=setTimeout(()=>controller.abort('timeout'),75000);
  recorder.lock(true);
  mode.disabled=topic.readOnly=answer.readOnly=true;
  try{
   const speaking=mode.value==='Speaking';
   const audio=speaking?await recorder.payload():{};
   controller.signal.throwIfAborted();
   if(!topic.value.trim())throw Error('Asl topshiriqni kiriting.');
   if(speaking&&!audio.audio)throw Error('Speaking uchun to‘liq audio faylni tanlang.');
   status.textContent='AI namunani baholayapti…';
   const response=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({
    ...audio,ieltsBands:true,language:'English',format:'IELTS',level:'AUTO',mode:speaking?'Speaking':'Writing',
    part:speaking?'Parts 1–3':mode.value,topic:topic.value.trim(),answer:speaking?'':answer.value.trim()
   })});
   const data=await response.json();
   if(!response.ok)throw Error(response.status===401?'Baholash uchun Google hisobingizga kiring.':data.error||'Baholash vaqtincha ishlamadi.');
   const mean=ieltsCriteriaMean(data);
   if(mean===null)throw Error('Bu namuna uchun mezonlar bo‘yicha band olinmadi.');
   assessment=Math.round(mean*2)/2;
   const slot=speaking?2:mode.value==='Task 1'?0:1;
   const skill=speaking?'Speaking':'Writing '+mode.value;
   const comparisonId=crypto.randomUUID();
   result.innerHTML='<h2>AI taxmini · '+assessment.toFixed(1)+'</h2>'+mockIeltsCriteriaMarkup(data,slot)+'<label>Ekspert bandi<input id="benchmark-reference" type="number" min="0" max="9" step="0.5"></label><p id="benchmark-difference" role="status"></p>';
   result.hidden=false;
   $('#benchmark-reference').oninput=event=>{
    const input=event.target;
    const output=$('#benchmark-difference');
    if(!input.value||!input.validity.valid){
     saveMockIeltsPairs(comparisonId,[]);refreshHistory();
     output.textContent='0–9 oralig‘ida butun yoki yarim band kiriting.';return;
    }
    const difference=assessment-Number(input.value);
    saveMockIeltsPairs(comparisonId,[{skill,ai:assessment,reference:Number(input.value)}]);refreshHistory();
    output.textContent='Farq: '+Math.abs(difference).toFixed(1)+' band'+(difference===0?'.':difference>0?' · AI yuqoriroq baholadi.':' · AI pastroq baholadi.');
   };
   status.textContent='AI bahosi tayyor.';
  }catch(error){
   if(!controller.signal.aborted||controller.signal.reason==='timeout')status.textContent=controller.signal.reason==='timeout'?'Baholash vaqti tugadi. Qayta urinib ko‘ring.':error.message;
  }finally{
   clearTimeout(timeout);request=null;recorder.lock(false);
   mode.disabled=topic.readOnly=answer.readOnly=false;sync();
  }
 };
}
function showMock(id){
 if(!Object.hasOwn(mockPapers,id)){
  app.innerHTML=`<section class="mock-hero"><h1>Imtihon sinovlari</h1><p>Listening, Reading, Writing va Speaking mashqlarini vaqt bilan ishlang. Yakunda javoblaringizni izohlari bilan ko‘ring.</p><button type="button" class="secondary" data-page="benchmark">IELTS AI bahosini tekshirish</button></section>
   <div class="mock-library">${Object.entries(mockPapers).map(([key,paper])=>{
    const saved=readMock(key);
    const status=saved?.step===4?'Yakunlangan':saved?mockSteps[saved.step]+' · davom etmoqda':'4 bo‘lim · '+(key==='ielts'?80:70)+' ta Listening va Reading savoli';
    const action=saved?.step===4?'Natijani ochish':saved?'Davom ettirish':'Boshlash';
    return `<section class="mock-card"><h2>${esc(paper.title.split(' · ')[0])}</h2><p>${esc(status)}</p><button type="button" data-mock-paper="${key}">${action}</button></section>`;
   }).join('')}</div>`;
  for(const button of app.querySelectorAll('[data-mock-paper]')){
   button.onclick=()=>{showMock(button.dataset.mockPaper);jumpToApp();};
  }
  return;
 }
 const paper=mockPapers[id];
 const groups=mockFullGroups[id];
 const questionSets=groups.map(section=>section.flatMap(([,items])=>items));
 const minutes=mockMinutes[id];
 let state=readMock(id);
 let timer,recorder,request,narration;
 function save(){
  try{localStorage.setItem(mockKey(id),JSON.stringify(state));return true;}
  catch{return false;}
 }
 function stop(){
  clearInterval(timer);
  request?.abort();
  request=null;
  if(narration)window.speechSynthesis?.cancel();
  narration=null;
  recorder?.dispose();
  recorder=null;
 }
 function render(){
  stop();
  if(!state){
   app.innerHTML='<section class="mock-intro"><button class="secondary" data-page="mock">Sinovlar</button><h1>'+esc(paper.title)+'</h1><p>Listening va Reading bo‘limida '+questionSets[0].length+' tadan savol, Writing va Speaking uchun alohida topshiriqlar bor. Har bo‘limning vaqti alohida hisoblanadi.</p><button id="mock-start">Vaqtni boshlash</button></section>';
   $('#mock-start').onclick=()=>{
    state={step:0,deadline:Date.now()+minutes[0]*60000,answers:[[],[]],text:['','',''],assessments:{},played:[]};
    save();render();jumpToApp();
   };
   return;
  }
  if(state.step===4){
   const missed=[];
   const reports=questionSets.map((items,index)=>{
    let correct=0;
    const details=items.map(([q,options,answer,why],slot)=>{
     const chosen=state.answers[index][slot];
     if(chosen===answer)correct++;
     else missed.push(mockSteps[index]);
     return '<article><b>'+esc(q)+'</b><p>Sizning javobingiz · '+esc(options[chosen]??'Belgilanmagan')+'</p><p>To‘g‘ri javob · '+esc(options[answer])+'</p><p>'+esc(why)+'</p></article>';
    }).join('');
    return '<section><h2>'+mockSteps[index]+' · '+correct+'/'+items.length+'</h2>'+(id==='ielts'?'<p>'+mockBandReference(index,correct)+'</p>':'')+'<details><summary>Javoblar va izohlar</summary>'+details+'</details></section>';
   });
   const feedback=['Writing 1','Writing 2','Speaking'].map((name,index)=>{
    const data=state.assessments[index];
    return '<article><h3>'+name+'</h3><p>'+esc(data?.feedback||'AI bahosi olinmagan.')+'</p>'+(Number.isInteger(data?.total)?'<b>'+data.total+'/100</b>':'')+(id==='ielts'?mockIeltsCriteriaMarkup(data,index):'')+(state.text[index]?.trim()?'<details><summary>Yozilgan javobni ko‘rish</summary><p style="white-space:pre-wrap">'+esc(state.text[index])+'</p></details>':'')+'</article>';
   }).join('');
   app.innerHTML='<section class="mock-hero"><h1>Sinov natijasi</h1><p>Listening va Reading natijalari to‘g‘ri javoblar sonida ko‘rsatiladi. IELTS tayanch nuqtalari rasmiy jadvaldan olingan. Bu sinov savollari alohida kalibrlanmagan. Writing va Speaking baholari mashq ballidir.</p><button class="secondary" data-page="mock">Boshqa sinov</button></section>'+reports.join('')+'<section><h2>Writing va Speaking</h2>'+feedback+'</section>'+(id==='ielts'?'<section id="mock-band-report"></section>':'')+'<section><h2>Keyingi mashq</h2><p>'+esc(missed.includes('Listening')?'Audiodagi vaqt, shart va istisnolarni alohida yozib mashq qiling.':missed.includes('Reading')?'Har bir javob uchun matndagi dalilni belgilang.':'Yozma va og‘zaki javobda har asosiy fikrga sabab yoki misol qo‘shing.')+'</p><button data-page="ziyo">Ziyo bilan mashq</button> <button class="secondary" id="mock-restart">Qayta ishlash</button></section>';
   renderIeltsBandReport($('#mock-band-report'),state,save);
   $('#mock-restart').onclick=()=>{state=null;try{localStorage.removeItem(mockKey(id));}catch{}render();jumpToApp();};
   return;
  }
  const step=state.step;
  let questionOffset=0;
  const tasks=step===2?paper.writing:[paper.speaking];
  app.innerHTML='<section class="mock-session"><div class="mock-session-heading"><div><button class="secondary" data-page="mock">Sinovlar</button><h1>'+esc(paper.title.split(' · ')[0])+'</h1></div><div class="mock-time"><span>Qolgan vaqt</span><time id="mock-clock" role="timer"></time></div></div><ol class="mock-steps" aria-label="Sinov bo‘limlari">'+mockSteps.map((name,index)=>'<li'+(index===step?' aria-current="step"':'')+'><span>'+(index+1)+'</span>'+name+'</li>').join('')+'</ol><h2>'+(step+1)+'/4 · '+mockSteps[step]+'</h2><p id="mock-save" role="status"></p>'+
   (step<2?groups[step].map(([material,items],group)=>{
    const played=Number(state.played[group])||0,maxPlays=id==='german'?2:1;
    const intro=step===0
     ?'<button type="button" data-mock-listen="'+group+'" '+(played>=maxPlays?'disabled':'')+'>Audioni eshitish</button><p role="status" data-mock-audio-status="'+group+'">'+played+'/'+maxPlays+' ijro</p>'
     :'<div class="passage">'+esc(material)+'</div>';
    const questions=items.map(([q,options])=>{
     const slot=questionOffset++;
     return '<fieldset style="margin:14px 0;border:1px solid var(--line);border-radius:12px"><legend>'+(slot+1)+'. '+esc(q)+'</legend>'+options.map((option,index)=>'<label style="padding:6px"><input type="radio" name="mock-q'+slot+'" data-mock-question="'+slot+'" value="'+index+'" '+(state.answers[step][slot]===index?'checked':'')+'> '+esc(option)+'</label>').join('')+'</fieldset>';
    }).join('');
    return '<article><h3>'+(group+1)+'-matn</h3>'+intro+questions+'</article>';
   }).join(''):
   tasks.map((task,index)=>{
    const slot=step===2?index:2;
    return '<article><p style="white-space:pre-line">'+esc(task)+'</p>'+ (step===3?'<div id="mock-recorder" class="speaking-recorder">'+recorderMarkup+'</div>':'')+
    '<label>Javob<textarea maxlength="6000" data-mock-text="'+slot+'">'+esc(state.text[slot]??'')+'</textarea></label><button type="button" data-mock-grade="'+slot+'">AI bilan baholash</button><p style="white-space:pre-wrap" role="status" data-mock-feedback="'+slot+'">'+esc(state.assessments[slot]?.feedback||'')+'</p></article>';
   }).join(''))+
   '<button id="mock-next">'+(step===3?'Natijani ko‘rish':'Keyingi bo‘lim')+'</button></section>';
  const next=$('#mock-next');
  const clock=$('#mock-clock');
  const gradeButtons=[...app.querySelectorAll('[data-mock-grade]')];
  const textFields=[...app.querySelectorAll('[data-mock-text]')];
  const storageStatus=$('#mock-save');
  const persist=()=>{storageStatus.textContent=save()
   ?'Javoblar shu qurilmada saqlanadi.'
   :'Qurilmada saqlash imkoni yo‘q. Sahifani ochiq qoldiring.';};
  persist();
  function advance(){
   state.step++;
   state.deadline=Date.now()+(minutes[state.step]??0)*60000;
   persist();render();jumpToApp();
  }
  function syncControls(){
   next.disabled=Boolean(request||recorder?.busy());
   for(const button of gradeButtons)button.disabled=Boolean(request||recorder?.busy());
   for(const field of textFields)field.readOnly=Boolean(request);
  }
  if(step===3){
   let lastFile;
   recorder=speakingRecorder($('#mock-recorder'),()=>{
    const file=recorder?.snapshot()?.file;
    if(file!==lastFile){
     lastFile=file;
     delete state.assessments[2];
     app.querySelector('[data-mock-feedback="2"]').textContent='';
     persist();
    }
    syncControls();
   });
  }
  next.onclick=advance;
  const tick=()=>{
   const left=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
   clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
   clock.classList.toggle('is-low',left<=60);
   if(!left){
    if(request)return;
    if(recorder?.busy()){
     recorder.stop('Sinov vaqti tugadi.');
     return;
    }
    advance();
   }
  };
  timer=setInterval(tick,500);
  tick();
  if(state.step!==step)return;
  if(step===0){
   const buttons=[...app.querySelectorAll('[data-mock-listen]')];
   const maxPlays=id==='german'?2:1;
   const syncAudio=()=>{
    for(const button of buttons)button.disabled=!window.speechSynthesis||Boolean(narration)||(Number(state.played[button.dataset.mockListen])||0)>=maxPlays;
   };
   syncAudio();
   for(const listen of buttons){
    const group=Number(listen.dataset.mockListen);
    const status=app.querySelector('[data-mock-audio-status="'+group+'"]');
    if(!window.speechSynthesis)status.textContent='Bu brauzerda audio diktor mavjud emas.';
    listen.onclick=()=>{
     const spoken=new SpeechSynthesisUtterance(groups[0][group][0]);
     narration=spoken;
     spoken.lang=paper.language==='German'?'de-DE':'en-GB';
     const voice=window.speechSynthesis.getVoices().find(voice=>voice.lang.toLowerCase().startsWith(spoken.lang.slice(0,2)));
     if(voice)spoken.voice=voice;
     spoken.rate=.92;
     spoken.onend=()=>{
      if(narration!==spoken)return;
      narration=null;
      state.played[group]=(Number(state.played[group])||0)+1;
      persist();syncAudio();
      status.textContent=state.played[group]+'/'+maxPlays+' ijro';
     };
     spoken.onerror=()=>{
      if(narration!==spoken)return;
      narration=null;syncAudio();
      status.textContent='Audio ijro etilmadi. Qayta urinib ko‘ring.';
     };
     syncAudio();
     window.speechSynthesis.speak(spoken);
    };
   }
  }
  for(const input of app.querySelectorAll('[data-mock-question]'))input.onchange=()=>{
   state.answers[step][Number(input.dataset.mockQuestion)]=Number(input.value);
   persist();
  };
  for(const area of textFields)area.oninput=()=>{
   const slot=Number(area.dataset.mockText);
   state.text[slot]=area.value;
   delete state.assessments[slot];
   app.querySelector('[data-mock-feedback="'+slot+'"]').textContent='';
   persist();
  };
  for(const button of gradeButtons)button.onclick=async()=>{
   const slot=Number(button.dataset.mockGrade);
   const feedback=app.querySelector('[data-mock-feedback="'+slot+'"]');
   const controller=new AbortController();
   request=controller;recorder?.lock(true);syncControls();
   feedback.textContent='Baholanmoqda…';
   const timeout=setTimeout(()=>controller.abort('timeout'),75000);
   try{
    const audio=recorder?await recorder.payload():{};
    controller.signal.throwIfAborted();
    if(!audio.audio&&(state.text[slot]??'').trim().length<3)throw Error('Javob yozing yoki audio yozuvini tayyorlang.');
    const response=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({
     ...audio,ieltsBands:id==='ielts',language:paper.language,format:paper.format,level:paper.level,mode:mockSteps[step],
     part:step===2?'Task '+(slot+1):'Parts 1–3',topic:step===2?paper.writing[slot]:paper.speaking,answer:state.text[slot]??''
    })});
    const data=await response.json();
    if(!response.ok)throw Error(response.status===401?'AI bahosi uchun Google hisobingizga kiring.':data.error||'Baholash vaqtincha ishlamadi.');
    if(request!==controller)return;
    state.assessments[slot]=data;persist();
    feedback.textContent=(Number.isInteger(data.total)?data.total+'/100\n':'')+data.feedback;
   }catch(error){
    if(request===controller)feedback.textContent=controller.signal.reason==='timeout'?'Baholash vaqti tugadi. Qayta urinib ko‘ring.':error.message;
   }finally{
    clearTimeout(timeout);
    if(request===controller){request=null;recorder?.lock(false);syncControls();tick();}
   }
  };
 }
 closeEvaluation=()=>{
  if(recorder?.busy()){recorder.stop('Yozuv to‘xtatildi.');return false;}
  stop();
 };
 render();
}

const params=new URLSearchParams(location.search);
const demoParam=params.get('demo'),planParam=params.get('plan');
const foxPage=params.get('page');
void page(['quiz','skills','history'].includes(foxPage)?foxPage:params.get('plans')==='1'?'plans':planParam?'weekly':demoParam?'demo':params.get('ziyo')==='1'?'ziyo':params.get('mock')==='1'?'mock':params.get('challenge')==='1'?'challenge':params.get('benchmark')==='1'?'benchmark':'home', {packId:planParam||demoParam});
void catalogRequest.then(renderHomeCatalog).catch(()=>{});
