'use strict'
const {createHash}=require('node:crypto')
const {packs}=require('./diamonds.cjs')
const uidFor=s=>createHash('sha256').update(JSON.stringify(['olmos-v1',s.sub,s.generation])).digest('hex')
const day=t=>new Date(t+18000000).toISOString().slice(0,10)
const eq=value=>value==null?'is.null':'eq.'+value

// Render runs plain Node without a package install. Use Neon's SQL-over-HTTPS
// protocol with a single fixed statement and a role with only EXECUTE access.
async function query(payload){
 const connection=process.env.EXAM_NEON_URL
 const url=new URL(connection)
 if(!['postgresql:','postgres:'].includes(url.protocol)||!/^ep-[a-z0-9-]+[.](?:c-[0-9]+[.])?eu-central-1[.]aws[.]neon[.]tech$/.test(url.hostname)||url.username!=='olmos_app')throw Error('Wallet configuration')
 const response=await fetch('https://api.'+url.hostname.split('.').slice(1).join('.')+'/sql',{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
  headers:{'Content-Type':'application/json','Neon-Connection-String':connection,'Neon-Raw-Text-Output':'true','Neon-Array-Mode':'true'},
  body:JSON.stringify({query:'select olmos.run($1::jsonb)::text',params:[JSON.stringify(payload)]})
 })
 if(!response.ok)throw Error('Wallet database unavailable')
 const {rows}=await response.json()
 if(!Array.isArray(rows?.[0]))throw Error('Wallet protocol')
 return JSON.parse(rows[0][0])
}
function connect(database,run=query){
 const list=(table,params,options)=>database(table+'?'+new URLSearchParams(params),options)
 async function account(s){
  const [a]=await list('exam_accounts',{select:'subscription_plan,premium_until',user_sub:eq(s.sub),session_generation:eq(s.generation),limit:1})
  if(!a)throw Error('Account changed')
  return a
 }
 async function open(s){
  return (await list('exam_orders',{select:'id',user_sub:eq(s.sub),state:'in.(draft,pending)',limit:1})).length>0
 }
 // Persist an exact target before changing Go. A lost response is recovered by
 // observing the stored target, never by applying an additional 30 days.
 async function settle(s,pending){
  const {token,target,previous,plan}=pending
  const filters={select:'premium_until,subscription_plan',user_sub:eq(s.sub),session_generation:eq(s.generation),premium_until:eq(previous),subscription_plan:eq(plan)}
  const [changed]=await list('exam_accounts',filters,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({subscription_plan:'go',premium_until:target})})
  const active=changed||await account(s)
  const applied=active.subscription_plan==='go'&&Date.parse(active.premium_until)>=Date.parse(target)
  await run({op:'settle',uid:uidFor(s),token,result:applied?'applied':'conflict'})
  return applied
 }
 async function lessons(s){
  const today=day(Date.now())
  const rows=await list('exam_results',{select:'bank,score',user_sub:eq(s.sub),bank:'like.Fox *',total:'eq.6',score:'in.(5,6)',created_at:'gte.'+today+'T00:00:00+05:00',order:'created_at.asc',limit:1000})
  const seen=new Set(),earned=[]
  for(const row of rows){
   const name=/^Fox (?:[1-9]|10) · ([^·]+ · (?:[1-9]|10))$/.exec(row.bank)?.[1]
   if(!name||seen.has(name))continue
   seen.add(name);earned.push({name,score:row.score,day:today})
   if(earned.length===3)break
  }
  return earned
 }
 async function wallet(s){
  const uid=uidFor(s)
  let [w,a]=await Promise.all([lessons(s).then(lessons=>run({op:'sync',uid,lessons})),account(s)])
  if(w.pending){
   await settle(s,w.pending)
   ;[w,a]=await Promise.all([run({op:'sync',uid,lessons:[]}),account(s)])
  }
  if(!w||w.pending)throw Error('Wallet settlement')
  const {pending,...state}=w
  return {...state,plan:a.subscription_plan,until:a.premium_until}
 }
 function forSession(s){
  return async(name,p)=>{
   if(!s||!s.generation||p.p_sub!==s.sub||p.p_generation!==s.generation)return null
   if(name==='exam_diamond_wallet')return wallet(s)
   if(name!=='exam_diamond_use')throw Error('Unknown action')
   const go=p.p_kind==='go'
   if(go&&await open(s))return 'pending'
   const a=go?await account(s):{}
   const res=await run({op:p.p_action,uid:uidFor(s),revision:p.p_revision,kind:p.p_kind,item:p.p_item,cost:p.p_cost,plan:a.subscription_plan,until:a.premium_until})
   if(go&&res?.token)return await settle(s,res)?'ok':'changed'
   return res
  }
 }
 async function history(s,admin=false){
  const rows=await run(admin?{op:'queue'}:{op:'history',uid:uidFor(s)})
  return rows.map(row=>({...row,id:'gem-'+row.id}))
 }
 async function create(s,plan,amount,recipient){
  if(!Object.hasOwn(packs,plan)||amount!==packs[plan]||await open(s))return null
  await account(s)
  const order=await run({op:'create',uid:uidFor(s),plan,cost:amount,recipient})
  return order?{...order,id:'gem-'+order.id}:null
 }
 async function reserve(receipt,ref){
  const rows=await list('exam_orders',{select:'id',receipt:eq(receipt),state:'in.(pending,approved)',limit:1})
  if(rows.length)return false
  return run({op:'reserve',ref,receipt})
 }
 return {forSession,history,create,reserve,
  ready:async()=>await run({op:'ready'})===1,
  remove:s=>run({op:'remove',uid:uidFor(s)}),
  act:(s,op,id,receipt,recipient)=>run({op,uid:uidFor(s),id:id.slice(4),receipt,recipient}),
  release:(ref,receipt)=>run({op:'release',ref,receipt})}
}
module.exports={connect,query,uidFor}
