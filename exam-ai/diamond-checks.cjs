// Local integration tests only. npm install --no-save @electric-sql/pglite
// No network or external database is used.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {PGlite}=require('@electric-sql/pglite')
const {items,packs,handle}=require('./diamonds.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,'migrations',name),'utf8')
async function check(db){
 const rows=async (sql,args=[])=>(await db.query(sql,args)).rows
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create table exam_accounts(user_sub text primary key,first_seen timestamptz default now(),premium_until timestamptz);
 create table exam_results(user_sub text not null, attempt_id uuid not null default gen_random_uuid(),bank text not null,
 score smallint,total smallint,created_at timestamptz not null default now(),primary key(user_sub,attempt_id));
 insert into exam_accounts(user_sub) values ('student'),('other');grant all on exam_accounts,exam_results to service_role;`)
 for(const f of ['001_account_deletion','002_subscription_plans','003_manual_orders','004_diamonds'])await db.exec(read(f+'.sql'))
 const q=async (sql,args)=>(await rows(sql,args))[0]
 const id='student'
 const gen=(await q("select session_generation from exam_accounts where user_sub='student'")).session_generation
 const state=async()=>(await q("select exam_diamond_wallet('student',$1) as w",[gen])).w
 const rpc=async (n,args)=>{
  assert.equal(n,'exam_diamond_use')
  return (await q('select exam_diamond_use($1,$2,$3,$4,$5,$6,$7) as action',Object.values(args))).action
 }
 async function purchase(item,revision,action='buy'){
  const req={method:'POST',headers:{origin:'test','x-fox-account':'abc'},async *[Symbol.asyncIterator](){yield JSON.stringify({item,revision,action,cost:0})}}
  return handle({req,session:{sub:id,generation:gen},id:'abc',owner:false,origin:'test',rpc,send:(status,body)=>({status,body})})
 }
 const order=async (plan,price,yes=true)=>{
  const o=await q("insert into exam_orders(user_sub,plan,amount_uzs,recipient_key,state,receipt) values('student',$1,$2,'test','pending',gen_random_uuid()::text) returning id",[plan,price])
  const approve=async()=>(await q('select exam_review_order($1,$2) as ok',[o.id,yes])).ok
  assert.equal(await approve(),true)
  assert.equal(await approve(),false)
 }
 await db.exec('set role service_role')
 assert.equal((await state()).balance,0)
 assert.equal((await purchase('go30',0)).status,409)
 const result=async(slot,u,score)=>rows("select exam_save_result('student',$1,gen_random_uuid(),$2,$3::smallint,6::smallint)",[gen,'Fox '+slot+' · Matematika · '+u,score])
 await result(1,1,4);await result(1,1,5);await result(2,1,6);await result(1,2,6);await result(1,3,6);await result(1,4,6)
 assert.equal((await state()).balance,13)
 assert.equal((await state()).today.length,3)
 await order('gem100',14900,false)
 assert.equal((await state()).balance,13)
 await assert.rejects(order('gem100',1))
 for(const [sku,cost] of Object.entries(packs))await order(sku,cost)
 const before=await state()
 assert.equal(before.balance,2913);assert.equal(before.until,null)
 const responses=await Promise.all([purchase('go30',before.revision),purchase('go30',before.revision)])
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409])
 let current=await state()
 assert.equal(current.balance,1413);assert.equal(current.plan,'go')
 assert(Math.abs(Date.parse(current.until)-Date.now()-30*86400000)<120000)
 await order('gem1500',packs.gem1500)
 assert.equal((await purchase('go30',(await state()).revision)).status,200)
 assert.equal(Date.parse((await state()).until)-Date.parse(current.until),30*86400000)
 await order('premium',99999)
 await order('gem1500',packs.gem1500)
 assert.equal((await purchase('go30',(await state()).revision)).status,409)
 assert.equal((await state()).plan,'premium')
 for(const i of items.filter(i=>i.kind!=='go')){
  if((await state()).balance<i.cost)await order('gem1500',packs.gem1500)
  const w=await state()
  assert.equal((await purchase(i.id,w.revision)).status,200)
  assert.equal((await state()).balance,w.balance-i.cost)
  assert.equal((await purchase(i.id,(await state()).revision)).status,409)
  if(i.kind!=='practice'){
    assert.equal((await state()).outfit[i.kind],i.id)
    assert.equal((await purchase(i.id,(await state()).revision,'off')).status,200)
    assert.equal((await state()).outfit[i.kind],undefined)
    assert.equal((await purchase(i.id,(await state()).revision,'wear')).status,200)
  }
 }
 const end=await state()
 assert.equal(end.owned.length,items.length-1)
 assert.equal(end.balance,Number((await q("select sum(change) total from exam_diamond_log where user_sub='student'")).total))
 assert.equal((await q("select exam_diamond_wallet('other',$1) as w",[gen])).w,null)
 console.log('PASS lesson limits, duplicate profiles, pack approvals, rejection, price checks, Go, renewal, Premium, stale requests, inventory and ledger')
}
if(require.main===module){
 const db=new PGlite()
 check(db).catch(err=>{console.error(err.message,err.detail,err.where,err.stack?.slice(0,340));process.exitCode=1}).finally(()=>db.close())
}
