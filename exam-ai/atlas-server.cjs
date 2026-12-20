'use strict'
const {ready,store,bucket,serial}=require('./fox-cloud.cjs')
const crypto=require('node:crypto')
const prefix='object/'+bucket+'/'
const read=path=>store(path.replace('object/','object/authenticated/')+'?v='+Date.now())
const pushPath='reminders/'
let pair, cache
async function keys(){
 await ready()
 if(!pair)pair=serial('reminder-key',async()=>{
 const path=prefix+'reminder-key.json'
 let data=await read(path)
 if(!data){
 const {privateKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'})
 const jwk=privateKey.export({format:'jwk'})
 try{await store(path,'POST',jwk);data=jwk}catch{data=await read(path)}
 }
 const pub=Buffer.concat([Buffer.from([4]),Buffer.from(data.x,'base64url'),Buffer.from(data.y,'base64url')]).toString('base64url')
 return {pub,privateKey:crypto.createPrivateKey({key:data,format:'jwk'})}
 }).catch(e=>{pair=null;throw e})
 return pair
}
function validEndpoint(s){
 if(typeof s!=='string'||s.length>2048)return false
 try{
 const u=new URL(s)
 return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&(
 u.hostname==='fcm.googleapis.com'&&/^\/((wp|fcm)\/)?send\//.test(u.pathname)||
 u.hostname==='web.push.apple.com'&&u.pathname.length>8||
 u.hostname==='updates.push.services.mozilla.com'&&u.pathname.startsWith('/wpush/')||
 /^[a-z0-9-]+\.notify\.windows\.com$/.test(u.hostname)&&u.pathname.startsWith('/w/'))
 }catch{return false}
}
function token(endpoint,k){
 const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
 const msg=enc({typ:'JWT',alg:'ES256'})+'.'+enc({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:'https://exam-ai-temur.onrender.com/'})
 return msg+'.'+crypto.sign('sha256',Buffer.from(msg),{key:k.privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url')
}
async function tick(at=Date.now()){
 if(!process.env.EXAM_SUPABASE_URL)return
 await ready()
 const now=new Date(at+18000000).toISOString(),time=now.slice(11,16),date=now.slice(0,10)
 for(let offset=0;offset<5000;offset+=100){
 const list=await store('object/list/'+bucket,'POST',{prefix:pushPath+time.replace(':','')+'/',limit:100,offset})
 for(const row of list){
 if(!/^[a-f0-9]{64}\.json$/.test(row.name))continue
 const path=prefix+pushPath+time.replace(':','')+'/'+row.name
 await serial(row.name,async()=>{
 const r=await read(path)
 if(!r||!validEndpoint(r.endpoint)||r.last===date)return
 const k=await keys()
 const res=await fetch(r.endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),headers:{TTL:'900',Authorization:'vapid t='+token(r.endpoint,k)+', k='+k.pub}})
 if(res.ok)await store(path,'POST',{...r,last:date},true)
 if([404,410].includes(res.status))await store('object/'+bucket,'DELETE',{prefixes:[path.slice(prefix.length)]})
 }).catch(()=>{})
 }
 if(list.length<100)break
 }
}
let previous=Date.now()-60000, running=false
async function schedule(){
 if(running)return
 running=true
 try{
 const now=Math.floor(Date.now()/60000)*60000
 for(let t=Math.max(now-120000,Math.floor(previous/60000)*60000+60000);t<=now;t+=60000){
 await tick(t);previous=t
 }
 }finally{running=false}
}
if(process.env.EXAM_SUPABASE_URL){
 const run=()=>schedule().catch(()=>console.warn('Reminder storage temporarily unavailable'))
 setTimeout(run,3000).unref();setInterval(run,30000).unref()
}
const weekStart=now=>Math.floor((now+18000000-4*86400000)/604800000)*604800000+4*86400000-18000000
async function scores(database,sign){
 const start=weekStart(Date.now())
 if(cache&&cache.start===start&&Date.now()-cache.at<30000)return cache.data
 const q=new URLSearchParams({select:'user_sub,bank,score,created_at',bank:'like.Fox *',created_at:'gte.'+new Date(start-604800000).toISOString(),order:'created_at.desc',limit:1000})
 const data=new Map()
 for(const r of await database('exam_results?'+q)){
 const m=/^Fox (\d+) · /.exec(r.bank)
 if(!m)continue
 const code=sign('study-buddy:'+r.user_sub+':'+m[1]).slice(0,16)
 if(!data.has(code))data.set(code,[new Map(),new Map()])
 const tally=data.get(code)[Date.parse(r.created_at)<start?1:0]
 tally.set(r.bank,Math.max(tally.get(r.bank)||0,Number(r.score)||0))
 }
 const totals=new Map([...data].map(([id,maps])=>[id,maps.map(m=>[...m.values()].reduce((x,y)=>x+y,0))]))
 cache={start,at:Date.now(),data:totals}
 return totals
}
async function handler({req,session,send,sign,database,limit}){
 if(!session)return send(401,{})
 if(req.method!=='POST')return send(405,{})
 let raw=''
 try{
 for await(const chunk of req){raw+=chunk;if(raw.length>4096)return send(413,{})}
 const {slot,action,codes,time,endpoint}=JSON.parse(raw)
 if(!Number.isInteger(slot)||slot<1||slot>limit)return send(400,{})
 if(typeof action==='string'&&action.startsWith('class-'))return await classroom({session,send,sign},JSON.parse(raw))
 if(action==='league'){
 if(!Array.isArray(codes)||codes.length>12||codes.some(x=>typeof x!=='string'||!/^[-_a-zA-Z0-9]{16}$/.test(x)))return send(400,{})
 const mine=sign('study-buddy:'+session.sub+':'+slot).slice(0,16)
 if(codes.includes(mine)||new Set(codes).size!==codes.length)return send(400,{})
 const totals=await scores(database,sign)
 return send(200,{mine,stats:[mine,...codes].map(x=>totals.get(x)||[0,0])})
 }
 if(action==='key')return send(200,{pub:(await keys()).pub})
 if(action!=='status'&&(action!=='remind'||(time!==null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))||(time!==null&&!validEndpoint(endpoint))))return send(400,{})
 await ready()
 const file=crypto.createHash('sha256').update('remind:'+session.sub).digest('hex')+'.json'
 return await serial(file,async()=>{
 const index=prefix+'clock-'+file
 const prev=await read(index)
 if(action==='status'){
 const existing=prev?.path?await read(prefix+prev.path):null
 const digits=prev?.path?.split('/')[1]
 return send(200,{time:existing&&digits?digits.slice(0,2)+':'+digits.slice(2):null})
 }
 const next=time?pushPath+time.replace(':','')+'/'+file:null
 if(next){
 const old=prev?.path===next?await read(prefix+next):null
 await store(prefix+next,'POST',{endpoint,last:old?.last||null},true)
 }
 if(prev?.path&&prev.path!==next)await store('object/'+bucket,'DELETE',{prefixes:[prev.path]})
 await store(index,'POST',{path:next},true)
 return send(200,{ok:true})
 })
 }catch{return send(503,{})}
}
module.exports={handler,weekStart,validEndpoint,tick}

async function classroom({session,send,sign},input){
 const {slot,action,c,u,token,answers}=input
 const courses=require('./fox-data.cjs')
 const submit=action==='class-send'
 const own=crypto.createHash('sha256').update('class:'+session.sub).digest('hex')
 if(submit&&(typeof token!=='string'||!/^([a-f0-9]{64})\.([a-f0-9]{32})$/.test(token)||!Array.isArray(answers)||answers.length!==6))return send(400,{})
 const reading=action==='class-family-read'
 if(reading&&(typeof token!=='string'||!/^([a-f0-9]{64})\.([a-f0-9]{32})$/.test(token)))return send(400,{})
 const owner=submit||reading?token.split('.')[0]:own
 const path=prefix+'class-'+owner+'.json'
 await ready()
 return serial('class:'+owner,async()=>{
 const data=await read(path)||{jobs:[]}
 const now=Date.now()
 data.jobs=data.jobs.filter(j=>j.until>now)
 data.family=(data.family||[]).filter(x=>x.until>now)
 if(action.startsWith('class-family-')){
 const save=async()=>{if(!await store(path,'POST',data,true))throw Error('Save failed')}
 if(reading){
 const x=data.family.find(x=>owner+'.'+x.id===token)
 const reader=sign('weekly-reader:'+token+':'+session.sub)
 if(!x||x.reader&&x.reader!==reader)return send(404,{error:'Havola eskirgan, yopilgan yoki boshqa hisobga bog‘langan.'})
 if(owner===own)return send(400,{error:'Havolani ota-onangiz o‘z hisobidan ochishi kerak.'})
 if(!x.reader){x.reader=reader;await save()}
 return send(200,{week:x.week,day:x.day,until:x.until})
 }
 const current=()=>data.family.find(x=>x.slot===slot)
 if(action==='class-family-publish'){
 const {week}=input
 if(!Array.isArray(week)||week.length!==7||!week.every(row=>Array.isArray(row)&&row.length===4&&row.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000)))return send(400,{})
 data.family=data.family.filter(x=>x.slot!==slot)
 data.family.push({slot,week,day:Math.floor((now+18000000)/86400000),until:now+86400000,id:crypto.randomBytes(16).toString('hex')})
 await save()
 }else if(action==='class-family-stop'){
 data.family=data.family.filter(x=>x.slot!==slot)
 await save()
 }else if(action!=='class-family-status')return send(400,{})
 const x=current()
 return send(200,x?{token:own+'.'+x.id,until:x.until,opened:!!x.reader}:{})
 }
 const list=()=>data.jobs.filter(j=>j.slot===slot).map(j=>({token:own+'.'+j.id,c:j.c,u:j.u,until:j.until,n:Object.keys(j.marks).length,total:Object.values(j.marks).reduce((a,b)=>a+b,0),perfect:Object.values(j.marks).filter(s=>s===6).length}))
 if(action==='class-list')return send(200,{jobs:list()})
 if(action==='class-new'){
 if(!Number.isInteger(c)||!Number.isInteger(u)||!courses[c]?.units[u])return send(400,{})
 if(list().length>=10)return send(409,{error:'Avval bitta topshiriqni yoping.'})
 data.jobs.unshift({id:crypto.randomBytes(16).toString('hex'),slot,c,u,until:now+7*86400000,marks:{}})
 }else if(action==='class-close'){
 const i=data.jobs.findIndex(j=>j.slot===slot&&own+'.'+j.id===token)
 if(i<0)return send(404,{})
 data.jobs.splice(i,1)
 }else if(submit){
 const j=data.jobs.find(j=>owner+'.'+j.id===token&&j.c===c&&j.u===u)
 if(!j)return send(404,{error:'Topshiriq yopilgan yoki muddati tugagan.'})
 const key=sign('class-result:'+j.id+':'+session.sub+':'+slot).slice(0,24)
 if(!Object.hasOwn(j.marks,key)&&Object.keys(j.marks).length>=100)return send(409,{error:'Guruh to‘ldi.'})
 const score=courses[c].units[u].rows.filter((r,i)=>r.a===answers[i]).length
 j.marks[key]=Math.max(j.marks[key]||0,score)
 }else return send(400,{})
 if(!await store(path,'POST',data,true))throw Error('Class save failed')
 return send(200,submit?{ok:true}:{jobs:list()})
 })
}
