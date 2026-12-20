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
async function handler({req,send,session,limit,check}){
 if(!session)return send(401,{})
 const sub=session.sub,file=pathFor(sub)
 let input
 if(req.method==='POST'){
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>600000)return send(413,{})}
 try{input=JSON.parse(raw);if(!input?.slots||(!Object.keys(input.slots).length&&!input.plan))throw Error()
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
 }catch{return send(400,{})}
 }
 return serial(sub,async()=>{
 await ready()
 const previous=await store('object/authenticated/'+bucket+'/'+file+'?v='+Date.now())||{version:'',slots:{}}
 if(!previous.slots||typeof previous.version!=='string')throw Error('invalid cloud data')
 const slots=Object.fromEntries(Object.entries(previous.slots).filter(([n])=>+n<=limit))
 if(!input)return send(200,{slots,plan:previous.plan,version:previous.version})
 if(previous.version!==input.version)return send(409,{slots,version:previous.version})
 if(!await check())return send(401,{})
 const next={plan:input.plan||previous.plan,slots:{...previous.slots,...input.slots},version:randomUUID()}
 await store('object/'+bucket+'/'+file,'POST',next,true)
 return send(200,{version:next.version})
 }).catch(e=>{console.warn('Fox cloud unavailable',e.message.slice(0,50));return send(503,{})})
}
module.exports={store,bucket,serial,handler,remove,profile,ready}
