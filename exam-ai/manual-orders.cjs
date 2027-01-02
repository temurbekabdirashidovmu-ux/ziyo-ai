const {createHash}=require('node:crypto');
const {database,rpc}=require('./database.cjs');
const {packs,wallet}=require('./diamonds.cjs');
const card=(process.env.EXAM_TRANSFER_CARD||'').replace(/[ -]/g,'');
const amount=value=>/^\d{1,9}$/.test(value||'')?Number(value):0;
const prices={go:amount(process.env.EXAM_GO_PRICE_UZS),premium:amount(process.env.EXAM_PREMIUM_PRICE_UZS)};
const enabled=/^\d{16}$/.test(card)&&prices.go>0&&prices.premium>prices.go;
const recipientKey=enabled?createHash('sha256').update(card).digest('hex'):null;
const select='id,plan,amount_uzs,state,receipt,created_at,approved_until';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const orders=(filter,options)=>database('exam_orders?'+new URLSearchParams(filter),options);
const update=(filter,data)=>orders({...filter,select},{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(data)});

async function readBody(req) {
  let size=0;
  const chunks=[];
  for await(const chunk of req){
    size+=chunk.length;
    if(size>2048)throw Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

async function manualOrders(req,path,session,account,owner,origin,send){
  const admin=path==='/api/admin/orders';
  if(req.method==='GET'&&path==='/api/order-prices'){
    let ready=false;
    if(enabled){
      try{ready=Array.isArray(await database('exam_diamonds?select=balance&limit=0'));}catch{}
    }
    return send(200,{enabled,prices:enabled?prices:null,packs:ready?packs:null});
  }
  if(!['GET','POST'].includes(req.method))return send(405,{});
  if(admin&&!owner)return send(403,{error:'Bu bo‘lim faqat loyiha egasi uchun.'});
  if(!session)return send(401,{error:'Google hisobingizga kiring.'});
  if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{});
  const user_sub='eq.'+session.sub;
  try{
    if(req.method==='GET'){
      if(admin)return send(200,await orders({select:select+',exam_accounts(email)',state:'eq.pending',order:'created_at.asc',limit:'100'}));
      const rows=await orders({select:select+',recipient_key',user_sub,order:'created_at.desc',limit:'10'});
      return send(200,rows.map(({recipient_key,...row})=>({...row,card:row.state==='draft'&&enabled&&recipient_key===recipientKey?card:undefined})));
    }
    let body;
    try{body=await readBody(req);}catch{return send(400,{error:'Buyurtma so‘rovi noto‘g‘ri.'});}
    if(!body||typeof body!=='object')return send(400,{error:'Buyurtma so‘rovi noto‘g‘ri.'});
    if(admin){
      if(typeof body.id!=='string'||!uuid.test(body.id)||!['approve','reject'].includes(body.action))return send(400,{error:'Tasdiqlash so‘rovi noto‘g‘ri.'});
      const reviewed=await rpc('exam_review_order',{p_id:body.id,p_approve:body.action==='approve'});
      return reviewed?send(200,{ok:true}):send(409,{error:'Buyurtma ko‘rib chiqilgan yoki faol Premium obunasi bilan mos kelmaydi.'});
    }
    if(body.action==='create'){
      if(!enabled)return send(503,{error:'To‘lov sozlamalari hali tayyor emas.'});
      const bundle=typeof body.plan==='string'&&Object.hasOwn(packs,body.plan);
      if(!bundle&&(typeof body.plan!=='string'||!Object.hasOwn(prices,body.plan)))return send(400,{error:'Tarifni tanlang.'});
      if(bundle){
        if(body.amount!==packs[body.plan])return send(409,{error:'Paket narxini qayta tekshiring.'});
        const state=await wallet(rpc,session);
        if(!state||!Number.isInteger(state.balance))return send(503,{error:'Hamyon tayyor emas. To‘lov qilmang.'});
      }
      if(owner)return send(400,{error:'Loyiha egasining kirish huquqi faol.'});
      if(body.plan==='go'&&Date.parse(account.premium_until)>Date.now()&&account.subscription_plan!=='go')return send(409,{error:'Go buyurtmasini Premium muddati tugagach oching.'});
      const row={plan:body.plan,user_sub:session.sub,amount_uzs:bundle?packs[body.plan]:prices[body.plan],recipient_key:recipientKey};
      const findOpen=()=>orders({select,user_sub,state:'in.(draft,pending)',limit:'1'});
      if((await findOpen()).length)return send(409,{error:'Ochiq buyurtmangiz bor.'});
      try{
        const [order]=await orders({select},{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(row)});
        return send(201,order);
      }catch(error){
        if((await findOpen()).length)return send(409,{error:'Ochiq buyurtmangiz bor.'});
        throw error;
      }
    }
    if(typeof body.id!=='string'||!uuid.test(body.id))return send(400,{error:'Buyurtma raqami noto‘g‘ri.'});
    const filter={user_sub,id:'eq.'+body.id,state:'eq.draft'};
    if(body.action==='cancel'){
      const [order]=await update(filter,{state:'cancelled'});
      return order?send(200,order):send(409,{error:'Buyurtma holati o‘zgargan.'});
    }
    const receipt=typeof body.receipt==='string'?body.receipt.trim().replace(/[ -]/g,'').toUpperCase():'';
    if(body.action!=='submit'||!/^[A-Z0-9]{5,64}$/.test(receipt))return send(400,{error:'Bank chekidagi tranzaksiya raqamini kiriting.'});
    try{
      const [order]=await update(filter,{state:'pending',receipt});
      return order?send(200,order):send(409,{error:'Buyurtma holati o‘zgargan.'});
    }catch(error){
      if(error.status===409)return send(409,{error:'Bu chek raqami avval yuborilgan.'});
      throw error;
    }
  }catch{
    return send(503,{error:'Buyurtmalar xizmati vaqtincha mavjud emas.'});
  }
}
module.exports=manualOrders;
