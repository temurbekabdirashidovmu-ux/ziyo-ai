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
async function page(p,recommendation=null){const version=++pageVersion;closeEvaluation?.();closeEvaluation=undefined;clearInterval(timer);quiz=null;
document.querySelectorAll('nav [data-page]').forEach(b=>b.classList.toggle('on',b.dataset.page===p));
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
  <div class="actions"><button data-page="demo">Bepul testni tanlash <span aria-hidden="true">↗</span></button></div>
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
 const session=nextReview(banks);
 if(session)startQuiz(session);
 else app.innerHTML='<section><h2>Takrorlash</h2><p>Hozir ochiq paketlaringda takrorlashga tayyor savol yo‘q.</p><button data-page="quiz">Mashqlarga qaytish</button></section>';
}
if(p==='quiz'){
 app.innerHTML='<section><h2>Testlarni tanlang</h2><button class="secondary" data-page="sources">Rasmiy namunalar</button><label>Yo‘nalish<select id="bank">'+Object.entries(banks).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(k)+' ('+v.reduce((sum,x)=>sum+(x.questions?.length||1),0)+')</option>').join('')+'</select></label><label>Variant<select id="batch"></select></label><p id="batch-info"></p><p id="batch-source" hidden><a target="_blank" rel="noopener">UZBMB spetsifikatsiyasi</a></p><button id="start">Boshlash</button></section>';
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
 $('#start').onclick=()=>{
  const bank=$('#bank').value,batch=+$('#batch').value,items=banks[bank];
  const variant=items[batch]?.questions?items[batch]:null,qs=variant?.questions||items.slice(batch*20,batch*20+20);
  startQuiz({bank,batch,qs,variant});
 };
}
if(p==='skills'){app.innerHTML='<section><h2>Speaking / Writing</h2><label>Til<select id="lang">'+languages.map(l=>'<option>'+esc(l[1])+'</option>').join('')+'</select></label><label>Rejim<select id="skill-regime"><option value="AUTO">Imtihon — avtomatik CEFR</option><option value="practice">Mashq — darajani tanlash</option></select></label><label id="target-level" hidden>Daraja<select id="level">'+['A1','A2','B1','B2','C1','C2'].map(l=>'<option>'+l+'</option>').join('')+'</select></label><label>Format<select id="exam-format"><option>Multilevel</option><option value="IELTS">IELTS Academic</option><option value="Goethe">Goethe-Zertifikat B2</option><option value="TELC">telc Deutsch B2</option><option>Umumiy mashq</option></select></label><label>Ko‘nikma<select id="mode"><option>Speaking</option><option>Writing</option></select></label><label>Qism<select id="skill-part"></select></label><div class="actions"><button id="new-variant" class="secondary">Yangi variant</button><button id="start-skill" class="secondary">Taymerni boshlash</button><span id="skill-clock"></span><button id="skill-prev" class="secondary">Oldingi savol</button><button id="skill-next" class="secondary">Keyingi savol</button></div><h3 id="topic"></h3><div id="skill-material"></div><p id="skill-note" hidden></p><div id="skill-pictures" style="display:flex;gap:12px;flex-wrap:wrap"></div><p id="skill-limit"></p><textarea id="answer" rows="7" maxlength="6000" placeholder="Javobingizni yozing"></textarea><small id="wc"></small><div id="evaluate-controls"><div id="voice"><div class="actions"><button type="button" id="mic-start">Mikrofonni boshlash</button><button type="button" id="mic-stop" disabled>To‘xtatish</button></div><audio id="mic-preview" controls hidden></audio><p id="mic-status"></p><label>Ovozli javob<input type="file" accept="audio/webm,audio/mp4,audio/ogg,audio/mpeg,audio/wav,.m4a" ></label><label><input type="checkbox"> Ovozimni baholash uchun AI xizmatiga yuborishga roziman</label></div><p>Norasmiy baholash. Javobni yuborishda shaxsiy ma’lumotlarni yozma.</p><button>AI bilan baholash</button><output role="status" style="display:block;white-space:pre-wrap"></output></div><div id="score-box"></div></section>';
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
if(recommendation)variant=recommendation.variant;
syncLanguage();
const wc=()=>{const t=$('#answer').value.trim();$('#wc').textContent=(t?t.split(/\s+/).length:0)+' ta so‘z · '+$('#answer').value.length+'/6000 belgi'};$('#answer').addEventListener('input',wc);wc();
const evalButton=$('#evaluate-controls > button'), evalOutput=$('#evaluate-controls output');
const voice=$('#voice');const syncVoice=()=>{voice.hidden=$('#mode').value!=='Speaking'};$('#mode').addEventListener('change',syncVoice);syncVoice();
let evaluationController,recorder,stream,recorded,previewUrl,recordTimeout,micGeneration=0;
const micStart=$('#mic-start'),micStop=$('#mic-stop'),micStatus=$('#mic-status'),preview=$('#mic-preview'),answer=$('#answer');
const upload=voice.querySelector('input[type=file]'),consent=voice.querySelector('input[type=checkbox]');
const release=source=>source?.getTracks().forEach(track=>track.stop());
stopMic=()=>{
 clearTimeout(recordTimeout);
 if(recorder?.state==='recording')recorder.stop();
 else if(!recorder){micGeneration++;micStart.disabled=false;micStop.disabled=true;micStatus.textContent='';}
 release(stream);stream=null;
};
function clearRecording(){
 micGeneration++;if(recorder){recorder.onstop=null;recorder.onerror=null;}
 stopMic();recorder=null;recorded=null;
 if(previewUrl)URL.revokeObjectURL(previewUrl);
 previewUrl=null;preview.removeAttribute('src');preview.hidden=true;micStatus.textContent='';micStart.disabled=false;micStop.disabled=true;
}
clearDraft=()=>{
 evaluationController?.abort();evaluationController=null;evalButton.disabled=false;evalOutput.textContent='';
 clearRecording();answer.value='';upload.value='';consent.checked=false;wc();
};
upload.onchange=()=>{clearRecording();if(upload.files.length)micStatus.textContent='Audio fayl tanlandi.';};
micStart.onclick=async()=>{
 clearRecording();upload.value='';
 const generation=++micGeneration;micStart.disabled=true;micStop.disabled=false;
 micStatus.textContent='Mikrofonga ruxsat kutilmoqda…';
 try{
  const source=await navigator.mediaDevices.getUserMedia({audio:true});
  if(generation!==micGeneration){release(source);return;}
  stream=source;
  const mime=['audio/webm','audio/mp4','audio/ogg'].find(type=>MediaRecorder.isTypeSupported(type));
  if(!mime)throw Error('Audio formati mavjud emas.');
  recorder=new MediaRecorder(source,{mimeType:mime,audioBitsPerSecond:40000});
  const chunks=[];
  recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
  recorder.onerror=()=>{clearRecording();micStatus.textContent='Ovozni yozib bo‘lmadi.';};
  recorder.onstop=()=>{
   clearTimeout(recordTimeout);release(source);
   if(generation!==micGeneration)return;
   recorder=null;stream=null;
   recorded=new Blob(chunks,{type:mime});
   if(recorded.size){
    previewUrl=URL.createObjectURL(recorded);preview.src=previewUrl;preview.hidden=false;
    micStatus.textContent='Ovoz yozildi. Yuborishdan oldin eshiting.';
   }else micStatus.textContent='Ovoz yozilmadi. Qayta urinib ko‘ring.';
   micStart.disabled=false;micStop.disabled=true;
  };
  recorder.start();micStatus.textContent='Ovoz yozilmoqda…';recordTimeout=setTimeout(stopMic,Math.max(120,currentSeconds[questionIndex]||currentSeconds[0])*1000);
 }catch{
  if(generation===micGeneration){clearRecording();micStatus.textContent='Mikrofon ochilmadi. Brauzer ruxsatini tekshiring yoki audio fayl tanlang.';}
 }
};
micStop.onclick=stopMic;
closeEvaluation=()=>{evaluationController?.abort();clearRecording();clearInterval(skillTimer);};
evalButton.onclick=async()=>{
 const controller=new AbortController();evaluationController=controller;
 evalButton.disabled=true;evalOutput.textContent='AI javobingizni tahlil qilmoqda…';
 try{
  const payload={language:languages[$('#lang').selectedIndex][0],level:$('#skill-regime').value==='AUTO'?'AUTO':$('#level').value,mode:$('#mode').value,answer:answer.value,topic:[$('#topic').textContent,...Array.from($('#skill-material').querySelectorAll('tr'),row=>Array.from(row.cells,cell=>cell.textContent).join(' | '))].join('\n'),format:$('#exam-format').value,part:$('#skill-part').value};
  const file=recorded||upload.files[0];
  if(payload.mode==='Speaking'&&recorder?.state==='recording')throw Error('Avval ovoz yozishni to‘xtating.');
  if(payload.mode==='Speaking'&&file){
   if(!consent.checked)throw Error('Ovoz yuborishga rozilik bering.');
   if(file.size>2000000)throw Error('Audio 2 MB dan oshmasin.');
   payload.audio=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
   const type=file.type.split(';')[0];
   const aliases={'audio/mpeg':'audio/mp3','audio/x-m4a':'audio/mp4','audio/m4a':'audio/mp4','audio/x-wav':'audio/wav'};
   payload.mime=aliases[type]||type||(/\.m4a$/i.test(file.name||'')?'audio/mp4':'');payload.consent=true;
  }
  const response=await fetch('/api/evaluate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
  const data=await response.json();if(!response.ok)throw Error(data.error||'AI xizmati mavjud emas.');
  if(!controller.signal.aborted)evalOutput.textContent=data.feedback||'Natija olinmadi.';
 }catch(error){if(!controller.signal.aborted)evalOutput.textContent=error.message;}
 finally{if(evaluationController===controller)evalButton.disabled=false;}
};
const out=$('#evaluate-controls output'),box=$('#score-box');
new MutationObserver(()=>{const rows=out.textContent.split('\n').map(l=>{const m=l.match(/(\d{1,2})\s*\/\s*25/);return m&&{v:Math.min(25,+m[1]),n:l.slice(0,m.index).replace(/[\s*#:\-–—\d.]+$/,'').replace(/^[\s*#\-\d.]+/,'').slice(0,28)||'Mezon'}}).filter(Boolean).slice(0,4);
 box.innerHTML=rows.length?'<h3>AI bahosi</h3>'+rows.map(r=>'<div class="crit"><span>'+esc(r.n)+'</span><div class="bar"><i style="width:'+r.v*4+'%"></i></div><b>'+r.v+'/25</b></div>').join('')+'<p><b>Jami: '+rows.reduce((a,r)=>a+r.v,0)+'/'+rows.length*25+'</b></p>':''}).observe(out,{childList:true,characterData:true,subtree:true})}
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
 changePack.dataset.page=quiz.weeklyDay?'weekly':'demo';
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
  <div class="actions">${missed.length?'<button type="button" id="demo-retry">Xatolarni qayta ishlash</button>':''}<button class="secondary" data-page="demo">Boshqa testni tanlash</button><button class="secondary" data-demo-offer hidden>Tariflarni solishtirish</button></div>
  ${!q.retry?`<div class="weekly-prompt">
    <a class="weekly-entry" href="${weeklyPath(q.packId)}" data-weekly-pack="${q.packId}">${q.weeklyDay?'7 kunlik rejaga qaytish':'Shu fan bo‘yicha 7 kunlik reja'} <span aria-hidden="true">↗</span></a>
  </div>`:''}
  ${q.retry||q.weeklyDay?'':`<div class="practice-share">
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
  const pack=freePacks.find(pack=>pack.packId===q.packId);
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
 if(!q.retry&&!q.weeklyDay)$('#share-demo').onclick=()=>void shareDemo(q.title);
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
 if(destination==='home'||destination==='demo'||destination==='ziyo'){
  const url=new URL(location.href);
  url.searchParams.delete('plan');
  url.searchParams.delete('ziyo');
  url.searchParams.delete('demo');
  if(destination==='demo')url.searchParams.set('demo','1');
  if(destination==='ziyo')url.searchParams.set('ziyo','1');
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 void page(destination);
 if(destination==='plans')jumpToApp();
});
document.addEventListener('keydown',e=>{if(!quiz||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const n=+e.key,q=quiz.qs[quiz.i];if(n>=1&&n<=q.o.length){choose(n-1)}else if(e.key==='ArrowRight'&&quiz.i<quiz.qs.length-1){quiz.i++;render()}else if(e.key==='ArrowLeft'&&quiz.i>0){quiz.i--;render()}});
$('#theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches,t=dark?'light':'dark';r.dataset.theme=t;try{localStorage.setItem('exam-theme',t)}catch{}};
document.addEventListener('click',event=>{
 if(event.target.closest('[data-learning-profile]'))openOnboarding({onDone:()=>void page('home')});
});
const params=new URLSearchParams(location.search);
const demoParam=params.get('demo'),planParam=params.get('plan');
void page(planParam?'weekly':demoParam?'demo':params.get('ziyo')==='1'?'ziyo':'home', {packId:planParam||demoParam});
void catalogRequest.then(renderHomeCatalog).catch(()=>{});
