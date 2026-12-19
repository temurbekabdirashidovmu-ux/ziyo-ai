const crypto=require('node:crypto'),courses=require('./fox-data.cjs'),rooms=new Map()
const mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){let j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
setInterval(()=>{for(const [code,r] of rooms)if(Date.now()>r.until)rooms.delete(code)},60000).unref()
module.exports=async(req,send,creating=false,lives)=>{
 try{
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>512)return send(413,{})}
 let {create,join,code,token,choice,step}=JSON.parse(raw)
 if(creating){create=Number(create);if(!Number.isInteger(create)||!courses[create])return send(422,{})}
 if(Number.isInteger(create)&&courses[create]){
 if(rooms.size>=500)return send(429,{})
 do{code=crypto.randomBytes(4).toString('hex').toUpperCase()}while(rooms.has(code))
 const c=courses[create],qs=mix(c.units.flatMap(u=>u.rows)).slice(0,6).map(r=>{
 const choices=mix([...new Set(c.units[Math.floor(r.id/6)].rows.map(x=>x.a))].filter(x=>x!==r.a))
 return {q:r.q,a:r.a,options:mix([r.a,...choices.slice(0,3)])}})
 rooms.set(code,{c:create,qs,players:new Map(),until:Date.now()+600000});join=true
 }
 const r=rooms.get(code)
 if(!r||Date.now()>r.until)return send(404,{})
 if(join===true){
 if(r.players.size>=8)return send(409,{})
 token=crypto.randomBytes(20).toString('hex')
 r.players.set(token,{id:r.players.size+1,score:0,step:0})
 }
 const player=r.players.get(token)
 if(!player)return send(403,{})
 if(Number.isInteger(choice)&&choice>=0&&choice<4&&player.step===step&&step<6){
 const item=r.qs[player.step++]
 if(item.options[choice]===item.a)player.score++;else lives?.miss()
 }
 const current=r.qs[player.step]
 return send(200,{life:lives?.status(),code,token,c:r.c,me:player.id,players:[...r.players.values()],step:player.step,q:current?.q||null,options:current?.options||[]})
 }catch{return send(400,{})}
}
