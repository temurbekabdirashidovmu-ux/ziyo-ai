const active=new Map(),hour=3600000
setInterval(()=>{for(const [k,v] of active)if(v.exp<=Date.now())active.delete(k)},600000).unref()
module.exports=function hearts({id,plan,stored,persist}){
 const paid=plan==='go'||plan==='premium'
 let record=active.get(id)
 if(!record&&stored?.kind==='fox-lives'&&stored.id===id&&stored.exp>Date.now())record=stored
 if(!record||record.exp<=Date.now())record={kind:'fox-lives',id,left:3,until:0,exp:Date.now()+30*86400000}
 if(record.until&&record.until<=Date.now())Object.assign(record,{left:3,until:0})
 if(!paid&&record.left<3)active.set(id,record)
 function status(){
  if(!paid&&record.until&&record.until<=Date.now())Object.assign(record,{left:3,until:0})
  return {plan:paid?plan:'free',left:paid?null:record.left,wait:paid?0:Math.max(0,record.until-Date.now())}
 }
 function miss(){
  if(paid)return status()
  record=active.get(id)||record
  if(status().left>0){
   record.left--
   if(!record.left)record.until=Date.now()+hour
   record.exp=Date.now()+30*86400000
   active.set(id,record);persist(record)
  }
  return status()
 }
 return {status,miss}
}
