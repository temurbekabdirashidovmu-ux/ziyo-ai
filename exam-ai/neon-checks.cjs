// Run offline with @electric-sql/pglite installed in a test directory.
const {PGlite}=require('@electric-sql/pglite')
const assert=require('node:assert/strict')
const {connect}=require('./neon-olmos.cjs')
const {packs,items}=require('./diamonds.cjs')
const fs=require('node:fs')
const db=new PGlite()
async function main(){
 await db.exec(fs.readFileSync(__dirname+'/migrations/neon_olmos.sql','utf8'))
 const s={sub:'test',generation:'session'}
 let state={premium_until:null,subscription_plan:null},lost=false,conflict=false
 const run=async data=>(await db.query('select olmos.run($1::jsonb) as result',[JSON.stringify(data)])).rows[0].result
 const database=async(path,opt)=>{
  const url=new URL(path,'https://test.invalid')
  if(url.pathname==='/exam_orders')return url.searchParams.get('receipt')==='eq.PAID1'?[{id:'old'}]:[]
  if(url.pathname==='/exam_results')return [1,1,2,3,4].map((n,i)=>({bank:'Fox '+(i+1)+' · Math · '+n,score:n===1?5:6}))
  assert.equal(url.pathname,'/exam_accounts')
  assert.equal(url.searchParams.get('session_generation'),'eq.session')
  if(opt?.method==='PATCH'){
   if(conflict){state={subscription_plan:'premium',premium_until:new Date(Date.now()+500000).toISOString()};return []}
   for(const k of Object.keys(state))if(url.searchParams.get(k)!==(state[k]===null?'is.null':'eq.'+state[k]))return []
   state=JSON.parse(opt.body)
   if(lost){lost=false;throw Error('lost response')}
  }
  return [state]
 }
 const app=connect(database,run),rpc=app.forSession(s),args={p_sub:s.sub,p_generation:s.generation}
 const read=()=>rpc('exam_diamond_wallet',args)
 const buy=(item,w)=>rpc('exam_diamond_use',{...args,p_item:item.id,p_action:'buy',p_kind:item.kind,p_cost:item.cost,p_revision:w.revision})
 async function fund(receipt,plan='gem1500'){
  const {id}=await app.create(s,plan,packs[plan],'recipient')
  assert.equal(await app.create(s,'gem100',14900,'recipient'),null)
  assert.equal(await app.reserve('PAID1',id),false)
  assert.equal(await app.reserve(receipt,id),true)
  assert.equal(await app.reserve(receipt,'another'),false)
  assert.equal(await app.act({...s,sub:'other'},'submit',id,receipt,'recipient'),null)
  assert.equal(await app.act(s,'submit',id,receipt,'recipient'),true)
  assert.equal((await app.history(s,true))[0].id,id)
  assert.equal(await app.act(s,'approve',id),true)
  assert.equal(await app.act(s,'approve',id),false)
 }
 assert.equal(await app.ready(),true)
 assert.equal((await read()).balance,13)
 assert.equal((await read()).balance,13)
 assert.equal(await app.create(s,'gem1500',1,'recipient'),null)
 await fund('PACK1')
 const before=await read()
 assert.equal(before.balance,1513)
 lost=true
 await assert.rejects(buy(items[0],before),/lost response/)
 const end=Date.parse(state.premium_until)
 assert.ok(Math.abs(end-Date.now()-30*86400000)<30000)
 assert.equal((await read()).balance,13)
 assert.equal(Date.parse(state.premium_until),end)
 assert.equal(await buy(items[0],before),'changed')
 await fund('PACK2')
 const second=await read()
 assert.equal(await buy(items[0],second),'ok')
 assert.equal(Date.parse(state.premium_until)-end,30*86400000)
 await fund('PACK3')
 conflict=true
 assert.equal(await buy(items[0],await read()),'changed')
 assert.equal((await read()).balance,1513)
 assert.equal(await buy(items[0],await read()),'premium')
 let index=4
 for(const item of items.slice(1)){
  if((await read()).balance<item.cost)await fund('PACK'+index++)
  const start=await read()
  assert.equal(await buy(item,start),'ok')
  assert.equal((await read()).balance,start.balance-item.cost)
  assert.equal(await buy(item,await read()),'owned')
 }
 const wallet=await read()
 assert.equal(wallet.owned.length,18)
 assert.equal(Number((await db.query('select sum(change) as n from olmos.ledger')).rows[0].n),wallet.balance)
 await app.remove(s)
 assert.equal((await app.history(s)).length,0)
 console.log('PASS Neon: lesson cap, receipts, 18 items, Go recovery, renewal, Premium, ledger, deletion')
}
main().catch(e=>{console.error(e.message,e.stack?.slice(0,400));process.exitCode=1}).finally(()=>db.close())
