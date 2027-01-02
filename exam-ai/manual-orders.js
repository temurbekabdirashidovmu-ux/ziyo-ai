import {call} from './features.js';

const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const isPack=plan=>/^gem(100|400|900|1500)$/.test(plan);
const label=plan=>isPack(plan)?plan.slice(3)+' olmos':plan==='go'?'Go':'Premium';
const product=plan=>label(plan)+(isPack(plan)?'':' · 30 kun');
const money=value=>new Intl.NumberFormat('uz-UZ').format(value)+' so‘m';
const states={draft:'To‘lov kutilmoqda',pending:'Tasdiqlash kutilmoqda',approved:'Obuna tasdiqlandi',rejected:'Tasdiqlanmadi',cancelled:'Bekor qilindi'};
const date=value=>new Date(value).toLocaleDateString('uz-UZ',{timeZone:'Asia/Tashkent'});

function mutation(button,action,status,done){
  button.disabled=true;
  status.textContent='Yuborilmoqda…';
  return Promise.resolve().then(action).then(done).catch(error=>{
    status.textContent=error.message;
    button.disabled=false;
  });
}

const plans=['go','premium'];
const descriptions={
  go:'Har bir yo‘nalishda kamida bitta paket. Ziyo AI bilan kuniga 10 ta savol.',
  premium:'Barcha test paketlari. Ziyo AI bilan kuniga 30 ta savol.'
};
function setPlan(plan){
  const url=new URL(location.href);
  if(plan)url.searchParams.set('tarif',plan);
  else url.searchParams.delete('tarif');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function focusStep(root){
  if(!root.isConnected)return;
  root.tabIndex=-1;
  root.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
function retry(root,message){
  root.innerHTML='<section class="paymentStep"><h2>Obunalar</h2><p role="alert"></p><button type="button">Qayta yuklash</button></section>';
  root.querySelector('p').textContent=message;
  root.querySelector('button').onclick=()=>location.reload();
}
export async function showPlans(root,account){
  if(!root.isConnected)return;
  root.className='subscriptions';
  if(!account)return retry(root,'Hisobni tekshirib bo‘lmadi. Sahifani qayta yuklang.');
  const owner=account.unlimited;
  const signedIn=Boolean(account.name);
  let config,orders;
  try{
    let timer;
    try{
      [config,orders]=await Promise.race([
        Promise.all([call('/api/order-prices'),signedIn&&!owner?call('/api/orders'):[]]),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Ulanish cho‘zildi. Internetni tekshirib, qayta urinib ko‘ring.')),12000)})
      ]);
    }finally{clearTimeout(timer)}
    if(!config||!Array.isArray(orders)||config.enabled&&!plans.every(p=>Number.isSafeInteger(config.prices?.[p])&&config.prices[p]>0)){
      throw Error('Tariflar haqida to‘liq ma’lumot olinmadi.');
    }
  }catch(error){
    return retry(root,error.message||'Buyurtmalarni yuklab bo‘lmadi.');
  }
  if(!root.isConnected)return;
  const open=orders.find(item=>['draft','pending'].includes(item.state));
  const available=config.enabled;
  const packPrices=Object.fromEntries(Object.entries(config.packs||{}).filter(([id,cost])=>isPack(id)&&Number.isSafeInteger(cost)&&cost>0));
  const activePremium=account.plan==='premium'&&Date.parse(account.premiumUntil)>Date.now();
  const reload=async()=>{
    if(!root.isConnected)return;
    setPlan(null);
    await showPlans(root,account);
    focusStep(root);
  };
  const selected=new URLSearchParams(location.search).get('tarif');
  const details=(plan)=>{
    setPlan(plan);
    const bundle=isPack(plan);
    const price=bundle?packPrices[plan]:config.prices[plan];
    const detailText=bundle?'Bir martalik xarid. To‘lov tekshirilgach, olmoslar umumiy hisobga qo‘shiladi. Bu obuna emas.':descriptions[plan];
    const blocked=plan==='go'&&activePremium;
    const message=owner?'Loyiha egasi sifatida barcha imkoniyatlar sizda ochiq. To‘lov kerak emas.':
      blocked?'Premium obunangiz faol. Go tarifiga uning muddati tugagach o‘tishingiz mumkin.':
      !signedIn?'Buyurtma ochish uchun Google hisobingizga kiring. Tanlangan tarif saqlanadi.':
      'Buyurtmani ochgach, karta raqami ko‘rinadi. Bank ilovasida pul o‘tkazing, so‘ng chekdagi tranzaksiya raqamini shu yerga kiriting.';
    const canOrder=signedIn&&!owner&&!blocked;
    root.innerHTML='<section class="paymentStep"><div class="payLabel">EXAM AI · '+(owner?'TARIF':'TO‘LOV')+'</div><h2>'+product(plan)+'</h2><strong class="payAmount">'+money(price)+'</strong><p>'+detailText+'</p><p class="payNote">'+message+'</p>'+
      (bundle?'<p><a href="/#olmos">Olmos do‘koniga qaytish</a> · Go 30 kun uchun bevosita narx '+money(config.prices.go)+'.</p>':'')+
      (canOrder?'<p>Buyurtma ochilganda pul yechilmaydi. '+(bundle?'Faqat tanlangan paket uchun bir marta to‘lang.':'Obuna to‘lov tasdiqlangach boshlanadi.')+'</p>':'')+
      '<p role="status"></p><div class="payActions">'+(canOrder?'<button type="button" data-order-plan="'+plan+'">Buyurtma ochish</button>':'')+
      (!signedIn&&!owner?'<button type="button" data-login-step>Google orqali kirishga o‘tish</button>':'')+
      '<button type="button" class="secondary" data-back>← Tariflarga qaytish</button></div></section>';
    const login=root.querySelector('[data-login-step]');
    if(login)login.onclick=()=>{
      const box=document.querySelector('#google-login');
      const target=box?.querySelector('iframe,button');
      const status=root.querySelector('[role=status]');
      status.textContent=target?'':'Google tugmasi yuklanmadi. Internetni tekshiring yoki sahifani qayta yuklang.';
      if(target){
        target.scrollIntoView({block:'center'});
        target.focus({preventScroll:true});
      }else{
        const refresh=document.createElement('button');
        refresh.type='button';refresh.textContent='Qayta yuklash';
        refresh.onclick=()=>location.reload();
        status.append(' ',refresh);
      }
    };
    const back=root.querySelector('[data-back]');
    back.onclick=()=>{setPlan(null);list();focusStep(root)};
    const order=root.querySelector('[data-order-plan]');
    if(order)order.onclick=()=>{
      back.disabled=true;
      void mutation(order,()=>call('/api/orders',{action:'create',plan,...(bundle?{amount:price}:{})}),root.querySelector('[role=status]'),reload)
        .finally(()=>{back.disabled=false});
    };
    focusStep(root);
  };
  function list(){
    const offers=plans.map(plan=>'<article><h3>'+label(plan)+'</h3><p><strong>'+money(config.prices[plan])+'</strong> / 30 kun</p><p>'+descriptions[plan]+'</p><button type="button" data-pick="'+plan+'">'+label(plan)+(owner?' haqida':'ni tanlash')+' →</button></article>').join('');
    root.innerHTML='<section><h2>Obunalar</h2><p>'+(owner?'Siz loyiha egasisiz. Premium imkoniyatlari bepul ochiq.':'Bir martalik to‘lov. Obuna tasdiqlangach 30 kun amal qiladi.')+'</p><p role="status" id="order-message"></p></section><div class="grid">'+offers+'</div><p><a href="/#olmos">Olmos do‘koni →</a></p>';
    for(const button of root.querySelectorAll('[data-pick]'))button.onclick=()=>details(button.dataset.pick);
    showHistory();
  }
  if(open){
    setPlan(null);
    root.replaceChildren();
    const section=document.createElement('section');
    section.className='paymentStep';
    section.innerHTML='<div class="payLabel">'+states[open.state]+'</div><h2>'+product(open.plan)+'</h2><strong class="payAmount">'+money(open.amount_uzs)+'</strong><p>Buyurtma <code>'+esc(open.id)+'</code></p>';
    if(open.state==='draft'){
      section.innerHTML+=(open.card?'<p>Bank ilovasida quyidagi kartaga bir marta pul o‘tkazing.</p><code class="payCard">'+esc(open.card.replace(/(.{4})(?!$)/g,'$1 '))+'</code>':'<p>Karta hozir ko‘rsatilmayapti. Pul o‘tkazgan bo‘lsangiz, chek raqamini yuboring.</p>')+
        '<form><label>Chekdagi tranzaksiya raqami<input name="receipt" required maxlength="80" autocomplete="off" spellcheck="false"></label><p>Karta raqami, PIN yoki SMS kodni kiritmang.</p><div class="payActions"><button type="submit">Chek raqamini yuborish</button><button type="button" class="secondary" data-cancel>Buyurtmani bekor qilish</button></div></form><p role="status"></p>';
      const status=section.querySelector('[role=status]');
      const form=section.querySelector('form');
      const submit=form.querySelector('[type=submit]');
      const cancel=section.querySelector('[data-cancel]');
      const send=(button,other,data)=>{
        if(button.disabled||other.disabled)return;
        other.disabled=true;
        void mutation(button,()=>call('/api/orders',{...data,id:open.id}),status,reload).finally(()=>{other.disabled=false});
      };
      form.onsubmit=event=>{
        event.preventDefault();
        send(submit,cancel,{action:'submit',receipt:form.elements.receipt.value});
      };
      cancel.onclick=()=>{
        if(confirm('Faqat pul o‘tkazmagan bo‘lsangiz bekor qiling. Davom etasizmi?'))send(cancel,submit,{action:'cancel'});
      };
    }else{
      section.innerHTML+='<p class="payNote">Chek qabul qilindi. To‘lov tekshirilmoqda. Qayta pul o‘tkazmang.</p><button type="button">Holatni yangilash</button>';
      section.querySelector('button').onclick=()=>location.reload();
    }
    root.append(section);
    showHistory();
  }else if(!available){
    retry(root,'Hozircha to‘lov qabul qilinmayapti. Keyinroq urinib ko‘ring.');
    showHistory();
   }else if(isPack(selected)&&!Object.hasOwn(packPrices,selected)){
    root.innerHTML='<section class="paymentStep"><h2>Olmos do‘koni</h2><p>Hozir paket sotib olib bo‘lmaydi. Pul o‘tkazmang.</p><a href="/#olmos">Do‘konga qaytish</a></section>';
  }else if(plans.includes(selected)||Object.hasOwn(packPrices,selected))details(selected);
  else list();

  function showHistory(){
    const history=orders.filter(order=>order!==open);
    if(!history.length)return;
    const section=document.createElement('section');
    section.innerHTML='<h3>Oxirgi buyurtmalar</h3><ul>'+history.map(row=>'<li>'+label(row.plan)+' · '+money(row.amount_uzs)+' · '+(isPack(row.plan)&&row.state==='approved'?'Olmoslar qo‘shildi · <a href="/#olmos">Hamyon</a>':states[row.state])+(row.approved_until?' · '+date(row.approved_until)+' gacha':'')+'</li>').join('')+'</ul>';
    root.append(section);
  }
}
export async function showOrders(root){
  const queue=await call('/api/admin/orders');
  root.innerHTML='<h2>To‘lov buyurtmalari</h2><p>Summani va tranzaksiya raqamini bank ilovasidagi kirim bilan solishtiring.</p>';
  if(!queue.length)root.insertAdjacentHTML('beforeend','<p>Tasdiq kutilayotgan buyurtma yo‘q.</p>');
  for(const row of queue){
    const card=document.createElement('article');
    card.innerHTML='<h3>'+product(row.plan)+' · '+money(row.amount_uzs)+'</h3><p>'+esc(row.exam_accounts?.email||(isPack(row.plan)?'Olmos hamyoni':''))+'</p><p>Buyurtma <code>'+esc(row.id)+'</code></p><p>Chek <code>'+esc(row.receipt)+'</code> · '+date(row.created_at)+'</p><div class="actions"><button type="button" data-decision="approve">Tasdiqlash</button><button type="button" class="secondary" data-decision="reject">Rad etish</button></div><p role="status"></p>';
    for(const button of card.querySelectorAll('button'))button.onclick=()=>{
      const action=button.dataset.decision;
      if(action==='approve'&&!confirm('Bank ilovasida to‘lov tushganini tasdiqlaysizmi?'))return;
      const other=Array.from(card.querySelectorAll('button')).find(item=>item!==button);
      other.disabled=true;
      void mutation(button,async()=>{
        try{return await call('/api/admin/orders',{id:row.id,action});}
        catch(error){other.disabled=false;throw error;}
      },card.querySelector('[role=status]'),()=>showOrders(root));
    };
    root.append(card);
  }
}
