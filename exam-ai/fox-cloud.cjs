const {createHash,randomUUID}=require('node:crypto')
const bucket='exam-fox-private-v1'
const locks=new Map()
let prepared
const pathFor=sub=>createHash('sha256').update('exam-fox-profile:'+sub).digest('hex')+'.json'
async function store(route,method='GET',body,upsert=false){
 const key=process.env.EXAM_SUPABASE_KEY
 const response=await fetch(new URL('/storage/v1/'+route,process.env.EXAM_SUPABASE_URL),{
 method,signal:AbortSignal.timeout(9000),headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json','Cache-Control':'no-cache',...(upsert?{'x-upsert':'true'}:{})},
 body:body===undefined?undefined:JSON.stringify(body)})
 const payload=await response.json().catch(()=>null)
 if(!response.ok){
 if([400,404].includes(response.status)&&(/not.?found|does not exist|no such/i.test([payload?.message,payload?.error,payload?.code].join(' '))))return null
 throw Error('Storage HTTP '+response.status)
 }
 if(!payload)throw Error('Empty storage response')
 return payload
}
async function ready(){
 if(!prepared)prepared=(async()=>{
 let meta=await store('bucket/'+bucket)
 if(!meta){
 await store('bucket','POST',{id:bucket,name:bucket,public:false,file_size_limit:1048576,allowed_mime_types:['application/json']})
 meta=await store('bucket/'+bucket)
 }
 if(meta?.public!==false)throw Error('Private storage required')
 })().catch(e=>{prepared=null;throw e})
 await prepared
}
function serial(id,fn){
 const op=(locks.get(id)||Promise.resolve()).catch(()=>{}).then(fn)
 locks.set(id,op)
 return op.finally(()=>{if(locks.get(id)===op)locks.delete(id)})
}
async function remove(sub){
 return serial(sub,async()=>{
 const meta=await store('bucket/'+bucket)
 if(meta){
 const clock='clock-'+createHash('sha256').update('remind:'+sub).digest('hex')+'.json'
 const reminder=await store('object/authenticated/'+bucket+'/'+clock+'?v='+Date.now())
 await store('object/'+bucket,'DELETE',{prefixes:[pathFor(sub),'class-'+createHash('sha256').update('class:'+sub).digest('hex')+'.json',clock,...(reminder?.path?[reminder.path]:[])]})
 }
 })
}
function profile(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('profile')
 const clean={}
 for(const k of ['c','xp','gems','goal','freeze','streak','last','minutes']){
 if(Number.isInteger(data[k])&&data[k]>=0&&data[k]<1e9)clean[k]=data[k]
 }
 if(!(clean.c>=0&&clean.c<5))clean.c=0
 for(const k of ['boost','sound','night','narrate','planApplied'])if(typeof data[k]==='boolean')clean[k]=data[k]
 if(typeof data.alias==='string')clean.alias=data.alias.slice(0,20)
 if(['🦊','🐼','🦁','🐣'].includes(data.avatar))clean.avatar=data.avatar
 for(const k of ['done','errors','days']){
 clean[k]={}
 for(const [id,value] of Object.entries(data[k]||{})){
 if(k==='days'){
 if(!/^\d{5}$/.test(id)||+id<Math.floor(Date.now()/86400000)-366||!value)continue
 const day={}
 for(const field of ['xp','n','good','perfect','seconds'])day[field]=Number.isSafeInteger(value[field])?Math.max(0,value[field]):0
 day.claim=!!value.claim;clean.days[id]=day
 }else if(/^[0-4]-\d{1,2}$/.test(id)){
 if(k==='errors'&&value)clean.errors[id]=true
 if(k==='done'&&[-1,4,5,6].includes(value))clean.done[id]=value
 }
 }
 }
 clean.review={}
 for(const [id,v] of Object.entries(data.review||{})){
 if(/^[0-4]-([0-9]|[1-5][0-9])$/.test(id)&&v&&[0,1,2,3,4].includes(v.s)&&Number.isInteger(v.d)&&v.d>=0&&v.d<100000&&Number.isSafeInteger(v.t)&&v.t>=0&&v.t<Date.now()+86400000)clean.review[id]={s:v.s,d:v.d,t:v.t}
 }
 return clean
}
// Academy results share the private account object and its deletion lifecycle.
// Only completed exams and study schedules are portable, never active timers.
function academySnapshot(input){
 const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 const requireValue=ok=>{if(!ok)throw Error('academy')}
 const {study,exams}=input
 requireValue(Array.isArray(exams)&&exams.length<=5)
 const clean={exams:exams.map(({at,hits,by,mistakes,timeout})=>{
 requireValue(valid(at,Date.now()+86400000)&&valid(hits,30)&&Array.isArray(by)&&by.length===5&&by.every(n=>valid(n,6))&&by.reduce((a,b)=>a+b,0)===hits)
 requireValue(Array.isArray(mistakes)&&mistakes.length===30-hits)
 const ids=new Set(),counts=by.slice()
 const wrong=mistakes.map(([id,opt])=>{
 requireValue(valid(id,2999)&&!ids.has(id)&&(opt===null||(typeof opt==='string'&&opt.length<=64&&!/[<>]/.test(opt))))
 ids.add(id);counts[id%5]++
 return [id,opt]
 })
 requireValue(counts.every(n=>n===6))
 return {at,hits,by,mistakes:wrong,timeout:!!timeout}
 })}
 if(study){
 const {start,tasks,done}=study
 requireValue(valid(start,Math.floor((Date.now()+18000000)/86400000)+1)&&Array.isArray(tasks)&&tasks.length===30&&tasks.every((t,i)=>[6,13,20,29].includes(i)?t===-1:valid(t,4)))
 const marks={}
 for(const [k,v] of Object.entries(done)){
 requireValue(/^(?:[0-9]|[12][0-9])$/.test(k)&&valid(v,100))
 marks[k]=v
 }
 clean.study={start,tasks,done:marks}
 }
 return clean
}

async function handler({req,send,session,limit,check}){
 if(!session)return send(401,{})
 const sub=session.sub,file=pathFor(sub)
 let input,academy
 const scope=req.headers?.['x-fox-academy']
 if(scope&&(!/^([1-9]|10)-[0-4]$/.test(scope)||Number(scope.split('-')[0])>limit))return send(403,{})
 if(req.method==='POST'){
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>600000)return send(413,{})}
 try{input=JSON.parse(raw)
 if(scope){
 if(raw.length>24000||typeof input.version!=='string')return send(400,{})
 academy=academySnapshot(input.data)
 }else{
 if(!input?.slots||(!Object.keys(input.slots).length&&!input.plan))throw Error()
 if(input.plan){
 const data=input.plan,plan={}
 for(const k of ['nickname','subject','goal','level']){
 if(typeof data[k]!=='string'||data[k].length>96||/[<>]/.test(data[k]))throw Error()
 plan[k]=data[k]
 }
 if(![5,10,15,20].includes(data.minutes)||!Array.isArray(data.interests))throw Error()
 plan.minutes=data.minutes;plan.interests=data.interests.filter(x=>typeof x==='string'&&x.length<48&&!/[<>]/.test(x)).slice(0,8)
 input.plan=plan
 }
 for(const [k,v] of Object.entries(input.slots)){
 if(!/^([1-9]|10)$/.test(k)||+k>limit)return send(403,{})
 input.slots[k]=profile(v)
 }
 }
 }catch{return send(400,{})}
 }
 return serial(sub,async()=>{
 await ready()
 const previous=await store('object/authenticated/'+bucket+'/'+file+'?v='+Date.now())||{version:'',slots:{}}
 if(!previous.slots||typeof previous.version!=='string')throw Error('invalid cloud data')
 if(scope){
 const current=previous.academy?.[scope]||{version:'',data:null}
 if(!input)return send(200,current)
 if(input.version!==current.version)return send(409,current)
 if(!await check())return send(401,{})
 const entry={version:randomUUID(),data:academy}
 const next={...previous,academy:{...previous.academy,[scope]:entry}}
 if(Buffer.byteLength(JSON.stringify(next))>1048576)return send(413,{})
 if(!await store('object/'+bucket+'/'+file,'POST',next,true))return send(503,{})
 return send(200,{version:entry.version})
 }
 const slots=Object.fromEntries(Object.entries(previous.slots).filter(([n])=>+n<=limit))
 if(!input)return send(200,{slots,plan:previous.plan,version:previous.version})
 if(previous.version!==input.version)return send(409,{slots,version:previous.version})
 if(!await check())return send(401,{})
 const next={academy:previous.academy,plan:input.plan||previous.plan,slots:{...previous.slots,...input.slots},version:randomUUID()}
 await store('object/'+bucket+'/'+file,'POST',next,true)
 return send(200,{version:next.version})
 }).catch(e=>{console.warn('Fox cloud unavailable',e.message.slice(0,50));return send(503,{})})
}
module.exports={store,bucket,serial,handler,remove,profile,ready}

