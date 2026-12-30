import {helperMarkup,helperReact} from './mascot.js';

let storageKey='exam-ai-learning-profile';
const interests=['Sayohat','Texnologiya','Kitoblar','Sport','Tabiat','Kundalik suhbat'];
const subjects=[
 ['IELTS / CEFR English','Ingliz tili · IELTS / CEFR','Ingliz'],
 ['Goethe / CEFR German','Nemis tili · Goethe / CEFR','Nemis'],
 ['English Listening','Ingliz tili · Listening','Ingliz'],
 ['English Reading','Ingliz tili · Reading','Ingliz'],
 ['Ona tili va adabiyot — Milliy sertifikat','Ona tili · Milliy sertifikat'],
 ['SAT Math','SAT Math'],
 ['Matematika','Matematika'],
 ['Spanish CEFR','Ispan tili','Ispan'],
 ['French CEFR','Fransuz tili','Fransuz'],
 ['Mandarin CEFR','Xitoy tili','Xitoy'],
 ['Arabic CEFR','Arab tili','Arab'],
 ['Hindi CEFR','Hind tili','Hind'],
 ['Russian CEFR','Rus tili','Rus'],
 ['Turkish CEFR','Turk tili','Turk'],
 ['Biologiya','Biologiya'],['Fizika','Fizika'],['Kimyo','Kimyo'],['Tarix','Tarix'],['Geografiya','Geografiya'],['Adabiyot','Adabiyot'],['Informatika','Informatika']
];
const goals=['Imtihon yoki sertifikat','O‘qish yoki ish','Sayohat va suhbat','Qiziqish uchun'];
const levels=['Endi boshlayapman','Asoslarni bilaman','Murakkab mashqlar xohlayman'];
const minutes=[5,10,15,20];
const steps=[
 {key:'nickname',title:'Ziyo seni nima deb chaqirsin?',message:'Salom! Mashqlarda yoningda bo‘laman.',description:'2–24 belgili taxallus o‘yla.'},
 {key:'interests',title:'Nimalarga qiziqasan?',message:'O‘zingga yoqqan mavzudan boshlash osonroq.',description:'Bir nechta mavzuni tanlashing mumkin.',options:interests},
 {key:'subject',title:'Nimani mashq qilmoqchisan?',message:'Shunga qarab birinchi mashqni tavsiya qilaman.'},
 {key:'goal',title:'Nima uchun o‘rganmoqchisan?',message:'Maqsadingni bilsam, tavsiyam aniqroq bo‘ladi.',options:goals},
 {key:'level',title:'Hozirgi darajangni qanday baholaysan?',message:'O‘zingga mos javobni tanla. Keyin o‘zgartirishing mumkin.',options:levels},
 {key:'minutes',title:'Kuniga qancha vaqt ajratasan?',message:'O‘zingga qulay vaqtni tanla.',options:minutes}
];
const topicInterests=['Kundalik suhbat','Texnologiya','Tabiat','Kitoblar','Sport','Sayohat'];
let memory;
export function learningProfile(){
  if(memory)return memory;
  try{
    const value=JSON.parse(localStorage.getItem(storageKey));
    return value&&typeof value==='object'&&!Array.isArray(value)?value:null;
  }catch{return null;}
}
export function forgetLearningProfile(){
  memory=null;
  try{localStorage.removeItem(storageKey);}catch{}
}
function save(value){
  memory=value;
  try{localStorage.setItem(storageKey,JSON.stringify(value));}catch{}
}
export function learningRecommendation(profile){
  const subject=subjects.find(([key])=>key===profile?.subject);
  if(!subject)return null;
  const [bank,label,language]=subject;
  const preferredTopic=topicInterests.findIndex(interest=>profile.interests?.includes(interest));
  const mode=profile.goal==='Sayohat va suhbat'?'Speaking':profile.goal==='O‘qish yoki ish'?'Writing':null;
  const useSkills=Boolean(mode&&language&&!bank.startsWith('English '));
  return {bank,label,language,page:useSkills?'skills':'quiz',mode,variant:preferredTopic<0?0:preferredTopic,level:levels.indexOf(profile.level)};
}
function element(tag,text,className){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(className)node.className=className;
  return node;
}
export function openOnboarding({onDone,initial=false}){
  if(document.querySelector('.learning-dialog'))return;
  const original=learningProfile();
  const dialog=element('dialog',null,'learning-dialog');
  const form=element('form');
  form.innerHTML=helperMarkup();
  const progress=element('progress');
  progress.max=steps.length;
  progress.setAttribute('aria-label','Tanishuv bosqichlari');
  const stage=element('div',null,'learning-stage');
  const controls=element('div',null,'learning-actions');
  const back=element('button','Orqaga','secondary');
  const skip=element('button',initial?'O‘tkazib yuborish':'Yopish','secondary');
  const next=element('button','Davom etish');
  back.type=skip.type='button';
  next.type='submit';
  controls.append(back,skip,next);
  form.append(progress,stage,controls);
  dialog.append(form);
  document.body.append(dialog);
  const draft={nickname:'',interests:[],...original};
  let index=0;
  let field;
  function close(value){
    if(value)save(value);
    dialog.close();
    dialog.remove();
    window.speechSynthesis?.cancel();onDone();window.dispatchEvent(new Event("fox-plan-update"));
  }
  function show(){
    const step=steps[index];
    progress.value=index+1;
    back.hidden=index===0;
    next.textContent=index===steps.length-1?'Rejamni saqlash':'Davom etish';
    helperReact(form,index===steps.length-1?'happy':'ready',step.message);
    const heading=element('h2',step.title);
    heading.id='learning-title';
    const description=element('p',step.description);
    description.hidden=!step.description;
    const listen=element('button','🔊 Savolni tinglash','secondary')
    listen.type='button'
    listen.onclick=()=>readAloud(step.title+' '+step.message,listen)
    stage.replaceChildren(heading,description,listen);
    field=null;
    if(step.key==='nickname'){
      field=element('input');
      field.type='text';
      field.autocomplete='off';
      field.maxLength=24;
      field.minLength=2;
      field.required=true;
      field.placeholder='Masalan, Kitobxon';
      field.setAttribute('aria-labelledby',heading.id);
      field.value=draft.nickname;
      field.oninput=()=>{draft.nickname=field.value;field.setCustomValidity('');};
      stage.append(field);
    }else if(step.key==='subject'){
      field=element('select');
      field.required=true;
      field.setAttribute('aria-labelledby',heading.id);
      field.append(new Option('Yo‘nalishni tanla',''),...subjects.map(([key,label])=>new Option(label,key)));
      field.value=draft.subject||'';
      field.onchange=()=>{draft.subject=field.value;};
      stage.append(field);
    }else{
      const choices=element('div',null,'learning-options');
      const many=step.key==='interests';
      for(const option of step.options){
        const label=element('label');
        const input=element('input');
        input.type=many?'checkbox':'radio';
        input.name=step.key;
        input.required=!many;
        input.checked=many?draft.interests.includes(option):draft[step.key]===option;
        input.onchange=()=>{
          if(many)draft.interests=input.checked?[...draft.interests,option]:draft.interests.filter(value=>value!==option);
          else draft[step.key]=option;
        };
        label.append(input,element('span',step.key==='minutes'?option+' daqiqa':option));
        choices.append(label);
      }
      stage.append(choices);
    }
    heading.tabIndex=-1;
    if(dialog.open)heading.focus({preventScroll:true});
  }
  back.onclick=()=>{index--;show();};
  skip.onclick=()=>close(initial?{skipped:true}:null);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close(initial?{skipped:true}:null);});
  form.onsubmit=event=>{
    event.preventDefault();
    if(steps[index].key==='nickname'){
      draft.nickname=draft.nickname.trim();
      if(draft.nickname.length<2){field.setCustomValidity('Kamida 2 belgi kiriting.');field.reportValidity();return;}
    }
    if(index===steps.length-1){
      delete draft.skipped;
      close(draft);
    }else{index++;show();}
  };
  dialog.setAttribute('aria-labelledby','learning-title');
  show();
  dialog.showModal();
  stage.querySelector('h2').focus({preventScroll:true});
}

export function readAloud(text,button){
 if(window.foxSpeech)return window.foxSpeech.speak(text)
 if(!window.speechSynthesis){button.textContent='Ovoz mavjud emas';return}
 speechSynthesis.cancel()
 const line=new SpeechSynthesisUtterance(text)
 line.lang='uz-UZ';line.rate=.96
 const voice=speechSynthesis.getVoices().find(v=>/^uz/i.test(v.lang))
 if(voice)line.voice=voice
 line.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))button.textContent='Ovoz ishlamadi · qayta urinish'}
 speechSynthesis.speak(line)
}
export function makeWeek(profile){
 const rec=learningRecommendation(profile)
 if(!rec)return []
 const time=minutes.includes(profile.minutes)?profile.minutes:10
 const warm=Math.max(1,Math.floor(time/5)),work=time-2*warm
 const topics=interests.filter(t=>profile.interests?.includes(t))
 if(!topics.length)topics.push('Kundalik suhbat')
 const pace=profile.level===levels[2]?'vaqt bilan murakkab':profile.level===levels[1]?'o‘rta darajadagi':'namuna yordamida sodda'
 const target=['imtihon savolini yech','amaliy vazifani bajar','qisqa suhbat tuz','yangi misol top'][Math.max(0,goals.indexOf(profile.goal))]
 const actions=[pace+' mashq bajar','3 ta asosiy tushunchani misol bilan yoz',target,'xato qilgan savollaringni qayta ishla','mavzuni ovoz chiqarib tushuntir',pace+' mini-test bajar','natijani tekshir va keyingi maqsadni tanla']
 return actions.map((action,i)=>(i+1)+'-kun · '+topics[i%topics.length]+' — '+action+'.')
}
async function planRequest(id,plan){
 const headers={'X-Fox-Account':id}
 for(let attempt=0;attempt<2;attempt++){
 const res=await fetch('/api/fox-cloud',{headers,cache:'no-store',signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(!plan)return data.plan
 const out=await fetch('/api/fox-cloud',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({version:data.version,slots:{},plan}),keepalive:true})
 if(out.ok)return plan
 if(out.status!==409)throw Error()
 }
 throw Error()
}
export function setupProfile(id){
 storageKey='exam-ai-learning-profile:'+id;memory=null
 const target=document.querySelector('#fox-plan')
 if(!target)return
 function render(){
 const data=learningProfile(),rec=learningRecommendation(data)
 target.replaceChildren()
 const edit=element('button',rec?'Rejani yangilash':'🐺 Shaxsiy reja tuzish','secondary')
 edit.onclick=()=>openOnboarding({onDone:render})
 if(rec){
 const details=element('details'),title=element('summary','🐺 7 kunlik reja · '+rec.label+' · '+data.minutes+' daqiqa')
 const t=Math.max(1,Math.floor(data.minutes/5))
 const intro=element('p',data.goal+' · '+data.level+'. Har kuni '+t+' daqiqa takrorlash, '+(data.minutes-2*t)+' daqiqa asosiy mashq, '+t+' daqiqa tahlil. Tanlagan qiziqishingdan misol keltir.')
 details.append(title,intro)
 const days=makeWeek(data)
 for(const day of days)details.append(element('p',day))
 const speak=element('button','🔊 Rejani tinglash','secondary')
 speak.onclick=()=>readAloud(intro.textContent+' '+days.join(' '),speak)
 details.append(speak,edit)
 details.open=true;target.append(details)
 }else target.append(edit)
 }
 window.addEventListener('fox-plan-update',()=>{
 render()
 const plan=learningProfile()
 if(plan?.subject)planRequest(id,plan).catch(()=>target.append(element('small','Reja shu qurilmada saqlandi.')))
 })
 render()
 if(!learningProfile()){
 planRequest(id).then(plan=>{
 if(!learningProfile()&&plan&&learningRecommendation(plan)){save(plan);render()}
 }).catch(()=>{}).finally(()=>{
 if(!learningProfile()&&!new URLSearchParams(location.search).has('plans'))openOnboarding({initial:true,onDone:render})
 })
 }
}
