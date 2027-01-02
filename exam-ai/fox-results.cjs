const courses=require('./fox-data.cjs')
const crypto=require('node:crypto')
const limitFor=plan=>['go','premium'].includes(plan)?10:2
const bank=(slot,c,u)=>'Fox '+slot+' · '+courses[c].name+' · '+(u+1)
const lookup=new Map()
for(let slot=1;slot<=10;slot++)courses.forEach((x,c)=>x.units.forEach((_,u)=>lookup.set(bank(slot,c,u),{slot,c,u})))
async function results({req,session,plan,database,rpc,send,sign,board}){
 const limit=limitFor(plan)
 try{
 if(board&&req.method==='GET'){
 const period=new URL(req.url||'/','http://localhost').searchParams.get('period')
 const now=Date.now()
 const start=period==='day'?Math.floor((now+18000000)/86400000)*86400000-18000000:
   period==='week'?require('./atlas-server.cjs').weekStart(now):now-604800000
 const q=new URLSearchParams({select:'user_sub,bank,score',bank:'like.Fox *',created_at:'gte.'+new Date(start).toISOString(),order:'created_at.desc',limit:1000})
 const rows=await database('exam_results?'+q),scores=new Map()
 for(const r of rows){
 const entry=lookup.get(r.bank);if(!entry)continue
 const alias=sign('fox-board:'+r.user_sub+':'+entry.slot).slice(0,8)
 if(!scores.has(alias))scores.set(alias,new Map())
 const best=scores.get(alias);best.set(r.bank,Math.max(best.get(r.bank)||0,r.score))
 }
 const sorted=Array.from(scores,([id,best])=>({id,score:[...best.values()].reduce((a,b)=>a+b,0)}))
   .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
 sorted.forEach((row,i)=>row.rank=i&&row.score===sorted[i-1].score?sorted[i-1].rank:i+1)
 const mine=session?Array.from({length:limit},(_,i)=>sign('fox-board:'+session.sub+':'+(i+1)).slice(0,8)):[]
 const positions=mine.map(id=>sorted.find(row=>row.id===id)||null)
 return send(200,{list:sorted.slice(0,20),mine,positions})
 }
 if(!session)return send(401,{})
 if(req.method==='GET'){
 const q=new URLSearchParams({select:'bank,score,created_at',user_sub:'eq.'+session.sub,bank:'like.Fox *',order:'created_at.desc',limit:1000})
 const rows=await database('exam_results?'+q)
 return send(200,{limit,rows:rows.filter(r=>lookup.get(r.bank)?.slot<=limit).map(r=>({...lookup.get(r.bank),score:r.score,date:r.created_at}))})
 }
 let raw=''
 for await(const b of req){raw+=b;if(raw.length>4096)return send(413,{})}
 let data
 try{data=JSON.parse(raw)}catch{return send(400,{})}
 const {slot,c,u,answers}=data||{}
 if(!Number.isInteger(slot)||slot<1||slot>limit)return send(403,{})
 if(!Number.isInteger(c)||!Number.isInteger(u)||!courses[c]?.units[u]||!Array.isArray(answers)||answers.length!==6)return send(400,{})
 const score=courses[c].units[u].rows.filter((r,i)=>answers[i]===r.a).length
 const saved=await rpc('exam_save_result',{p_sub:session.sub,p_generation:session.generation,p_attempt:crypto.randomUUID(),p_bank:bank(slot,c,u),p_score:score,p_total:6})
 return send(saved?200:401,{saved:!!saved,score})
 }catch{return send(503,{})}
}
module.exports={results,limitFor}
