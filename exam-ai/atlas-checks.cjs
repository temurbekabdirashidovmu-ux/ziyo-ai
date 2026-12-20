// Isolated server checks. Never use real endpoints or credentials.
'use strict'
const assert=require('node:assert/strict')
const rows=new Map()
const storage=require('./fox-cloud.cjs')
storage.ready=async()=>{}
storage.store=async (path,method='GET',body)=>{
 const key=path.replace('object/authenticated/','object/').split('?')[0]
 if(method==='GET')return rows.get(key)||null
 if(method==='DELETE'){for(const p of body.prefixes)rows.delete(key+'/'+p);return {}}
 if(path.startsWith('object/list/'))return [...rows.keys()].filter(x=>x.startsWith('object/'+storage.bucket+'/'+body.prefix)).map(x=>({name:x.split('/').pop()}))
 rows.set(key,body);return {}
}
delete process.env.EXAM_SUPABASE_URL
const {handler,tick}=require('./atlas-server.cjs')
process.env.EXAM_SUPABASE_URL='https://test.invalid'
const code='1234567890abcdef',peer='abcdefghijklmnop'
function run(input,account=true){
 const req={method:'POST',async *[Symbol.asyncIterator](){yield JSON.stringify({slot:1,...input})}}
 const session=account?{sub:'one'}:null
 const sign=s=>s.includes(':two:')?peer:code
 const database=async()=>[1,3,6].map((score,i)=>({score,created_at:new Date().toISOString(),user_sub:i===2?'two':'one',bank:'Fox 1 · English'}))
 return handler({req,session,send:(status,data)=>({status,data}),sign,database,limit:2})
}
const endpoint='https://fcm.googleapis.com/fcm/send/example'
let sent=0
global.fetch=async(url,opts)=>{assert.equal(url,endpoint);assert.match(opts.headers.Authorization,/^vapid t=/);sent++;return {ok:true,status:201}}
;(async()=>{
 assert.equal((await run({action:'league',codes:[]},false)).status,401)
 assert.equal((await run({action:'league',slot:3,codes:[]})).status,400)
 assert.deepEqual((await run({action:'league',codes:[peer]})).data.stats,[[3,0],[6,0]])
 for(const codes of [[peer,peer],[code]])assert.equal((await run({action:'league',codes})).status,400)
 const status=async()=>(await run({action:'status'})).data.time
 assert.equal(await status(),null)
 assert.equal((await run({action:'key'})).data.pub.length,87)
 assert.equal((await run({action:'remind',time:'24:00',endpoint})).status,400)
 const at=Date.parse('2026-12-20T13:00:00Z')
 const set=async time=>assert.equal((await run({action:'remind',time,endpoint})).status,200)
 await set('18:00');assert.equal(await status(),'18:00')
 await tick(at);await set('18:00');await tick(at);assert.equal(sent,1)
 await set('18:05');await tick(at+86400000);assert.equal(sent,1)
 await tick(at+300000);assert.equal(sent,2)
 await set(null);assert.equal(await status(),null);await tick(at+86700000);assert.equal(sent,2)
 console.log('PASS · mock 2-account league, duplicate rejection, reminder opt-in, timezone, deduplication, reschedule and opt-out')
})()
