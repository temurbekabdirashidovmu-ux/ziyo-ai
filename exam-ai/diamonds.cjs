'use strict'
const packs={gem100:14900,gem400:54900,gem900:109900,gem1500:169900}
const items=[
 ['go30','go',1500,'Go · 30 kun','Cheksiz jonlar, reklamasiz darslar va kuniga 10 ta Ziyo AI so‘rovi.'],
 ['lagoon','sky',180,'Moviy laguna','Moviy va zumrad rangli bosh sahifa.'],
 ['dawn','sky',240,'Samarqand tongi','Shaftoli va binafsha rangli osmon.'],
 ['cosmos','sky',320,'Yulduzli tun','Oq Bo‘ri ortida yulduzlar yog‘dusi.'],
 ['spring','sky',260,'Tog‘ bahori','Yashil va moviy rangli tog‘ manzarasi.'],
 ['penguin','avatar',120,'Pingvin','🐧'],['turtle','avatar',180,'Toshbaqa','🐢'],['otter','avatar',160,'Suvsar','🦦'],['falcon','avatar',210,'Lochin','🦅'],['whale','avatar',270,'Kit','🐋'],
 ['ice','frame',150,'Muz halqasi','Profil belgisiga moviy hoshiya.'],
 ['sun','frame',220,'Quyosh toji','Profil belgisiga oltin hoshiya.'],
 ['iris','frame',300,'Kamalak','Profil belgisiga rangli hoshiya.'],
 ['reader','title',90,'Kitobsevar','Profil va bosh sahifa uchun unvon.'],
 ['dream','title',140,'Orzular izidan','Profil va bosh sahifa uchun unvon.'],
 ['summit','title',250,'Cho‘qqi sari','Profil va bosh sahifa uchun unvon.'],
 ['lightning','practice',280,'Tezkor beshlik','45 soniyada 5 ta aralash savol.'],
 ['marathon','practice',420,'Fanlar marafoni','Besh fandan 2 tadan savol. Vaqt cheklanmagan.'],
 ['master','practice',360,'Bir mavzu ustasi','Tanlangan fandan bitta mavzuga oid 8 ta mashq.']
].map(([id,kind,cost,name,description])=>({id,kind,cost,name,description}))
const errors={low:'Olmos yetarli emas.',premium:'Premium tugagach Go olish mumkin.',pending:'Avval ochiq tarif buyurtmasini yakunlang.',owned:'Sizda bu buyum bor.',changed:'Balans o‘zgardi. Hamyonni yangilang.',invalid:'Tanlovni tekshiring.',account:'Hisobga qayta kiring.'}
async function wallet(rpc,session){
 return rpc('exam_diamond_wallet',{p_sub:session.sub,p_generation:session.generation})
}
async function handle({req,session,owner,origin,id,send,rpc}){
 if(!['GET','POST'].includes(req.method))return send(405,{})
 if(!session)return req.method==='GET'?send(200,{guest:true,items,packs}):send(401,{error:'Hisobga kiring.'})
 if(req.headers['x-fox-account']!==id)return send(401,{error:errors.account})
 try{
 if(req.method==='GET'){
  const state=await wallet(rpc,session)
  if(!state)return send(401,{error:errors.account})
  return send(200,{items,packs,state,owner})
 }
 if(!origin||req.headers.origin!==origin)return send(403,{})
 let body
 try{
  let raw=''
  for await(const chunk of req){raw+=chunk;if(raw.length>1024)return send(413,{})}
  body=JSON.parse(raw)
 }catch{return send(400,{error:errors.invalid})}
 const item=items.find(i=>i.id===body?.item)
 if(!item||!Number.isSafeInteger(body.revision)||body.revision<0||!['buy','wear','off'].includes(body.action))return send(400,{error:errors.invalid})
 if(owner&&item.kind==='go')return send(409,{error:'Sizda barcha imkoniyatlar ochiq.'})
 const result=await rpc('exam_diamond_use',{p_sub:session.sub,p_generation:session.generation,p_revision:body.revision,p_action:body.action,p_item:item.id,p_kind:item.kind,p_cost:item.cost})
 if(result!=='ok')return send(409,{error:errors[result]||errors.changed})
 return send(200,{ok:true})
  }catch{
  if(req.method==='GET')return send(200,{unavailable:true,items,packs,owner})
  return send(503,{error:'Olmos hamyoniga ulanib bo‘lmadi. Balansni qayta tekshiring.'})}
}
module.exports={items,packs,handle,wallet}
