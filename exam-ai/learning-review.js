const storageKey='exam-ai-learning-review';
const intervals=[1,3,7,14];
let cache;
function load(){
 if(cache)return cache;
 try{
  const data=JSON.parse(localStorage.getItem(storageKey));
  if(Array.isArray(data))return cache=data.filter(item=>item&&typeof item.bank==='string'&&Number.isInteger(item.batch)&&Number.isInteger(item.index)&&typeof item.prompt==='string'&&Number.isFinite(item.due));
 }catch{}
 return cache=[];
}
function save(items){
 cache=items.sort((a,b)=>a.due-b.due).slice(0,300);
 try{localStorage.setItem(storageKey,JSON.stringify(cache));}catch{}
}
export function clearReview(){
 cache=[];
 try{localStorage.removeItem(storageKey);}catch{}
}
function day(offset=0){
 const date=new Date();
 date.setHours(0,0,0,0);
 date.setDate(date.getDate()+offset);
 return +date;
}
export function reviewCount(){
 return load().filter(item=>item.due<=Date.now()).length;
}
function matches(item,bank,batch,index,prompt){
 return item.bank===bank&&item.batch===batch&&item.index===index&&item.prompt===prompt;
}
export function recordReview(quiz){
 const items=load().slice();
 for(const [index,question] of quiz.qs.entries()){
  const original=quiz.reviewEntries?.[index]?.index??index;
  const position=items.findIndex(item=>matches(item,quiz.bank,quiz.batch,original,question.q));
  const previous=items[position];
  if(quiz.reviewEntries&&!Object.hasOwn(quiz.answers,index))continue;
  const correct=quiz.answers[index]===question.a&&!quiz.struggled[index];
  if(!quiz.reviewEntries&&correct)continue;
  if(previous)items.splice(position,1);
  const stage=correct?((previous?.stage||0)+1):0;
  const due=stage===0?Date.now():day(intervals[stage-1]);
  if(stage<=intervals.length)items.push({bank:quiz.bank,batch:quiz.batch,index:original,prompt:question.q,stage,due});
 }
 save(items);
}
export async function nextReview(banks,loadPackage){
 const fetched=new Map();
 const now=Date.now();
 let session;
 for(const item of load()){
  if(item.due>now)break;
  if(!Object.hasOwn(banks,item.bank))continue;
  if(session&&(session.bank!==item.bank||session.batch!==item.batch))continue;
  const entries=banks[item.bank];
  let variant=entries[0]?.questions?entries[item.batch]:null;
  if(variant?.onDemand){
   const key=JSON.stringify([item.bank,item.batch]);
   if(!fetched.has(key))fetched.set(key,await loadPackage(item.bank,item.batch));
   variant={...variant,questions:fetched.get(key)};
  }
  const question=variant?.questions[item.index]??(!entries[0]?.questions?entries[item.batch*20+item.index]:null);
  if(!question||question.q!==item.prompt)continue;
  session??={bank:item.bank,batch:item.batch,variant,qs:[],reviewEntries:[]};
  session.qs.push(question);
  session.reviewEntries.push(item);
  if(session.qs.length===5)break;
 }
 return session;
}
export function practiceSeconds(results,today){
 return results.reduce((total,result)=>result.day===today&&Number.isFinite(result.seconds)?total+Math.max(0,Math.min(result.seconds,1200)):total,0);
}
