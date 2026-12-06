import {helperMarkup,helperReact} from './mascot.js';

const storageKey='exam-ai-learning-profile';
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
    onDone();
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
    stage.replaceChildren(heading,description);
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
