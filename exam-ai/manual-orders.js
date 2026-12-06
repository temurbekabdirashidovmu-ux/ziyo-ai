import {call} from './features.js';

const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const label=plan=>plan==='go'?'Go':'Premium';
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

export async function showPlans(root,account){
  const config=await call('/api/order-prices');
  const orders=account?.name?await call('/api/orders'):[];
  const open=orders.find(item=>['draft','pending'].includes(item.state));
  const offers=['go','premium'].map((plan,index)=>'<article><h3>'+label(plan)+'</h3><p><strong>'+(config.enabled?money(config.prices[plan]):'$'+(index===0?'5':'10'))+'</strong> / 30 kun</p><p>'+(plan==='go'?'Paketlarning yarmi. Har bir yo‘nalishda kamida bitta paket ochiq. Ziyo bilan kuniga 10 ta savol.':'Barcha paketlar. Ziyo bilan kuniga 30 ta savol.')+'</p>'+(config.enabled&&account?.name&&!account.unlimited&&!open?'<button type="button" data-order-plan="'+plan+'">Buyurtma ochish</button>':'')+'</article>').join('');
  root.innerHTML='<section><h2>Obunalar</h2><p>Bir martalik to‘lov. Obuna tasdiqlangach 30 kunga ochiladi.</p>'+(!config.enabled?'<p>To‘lov uchun karta va so‘mdagi narxlar hali sozlanmagan.</p>':!account?.name?'<p>Buyurtma ochish uchun Google hisobingizga kiring.</p>':'')+'<p role="status" id="order-message"></p></section><div class="grid">'+offers+'</div>';
  const status=root.querySelector('#order-message');
  const reload=()=>showPlans(root,account);
  for(const button of root.querySelectorAll('[data-order-plan]'))button.onclick=()=>mutation(button,()=>call('/api/orders',{action:'create',plan:button.dataset.orderPlan}),status,reload);
  if(open){
    const section=document.createElement('section');
    section.innerHTML='<h3>'+label(open.plan)+' · '+money(open.amount_uzs)+'</h3><p>'+states[open.state]+'</p><p>Buyurtma <code>'+esc(open.id)+'</code></p>';
    if(open.state==='draft'){
      section.innerHTML+=(open.card?'<p>Bank ilovasida shu kartaga o‘tkazing va chekdagi tranzaksiya raqamini yuboring.</p><p><code>'+esc(open.card.replace(/(.{4})(?!$)/g,'$1 '))+'</code></p>':'<p>To‘lov kartasi bu buyurtma uchun hozir ko‘rsatilmayapti. Avvalgi o‘tkazma uchun chek raqamini yuborish mumkin.</p>')+'<form><label>Chekdagi tranzaksiya raqami<input name="receipt" required maxlength="80" autocomplete="off"></label><button type="submit">Chek raqamini yuborish</button></form><button type="button" class="secondary" data-cancel>Buyurtmani bekor qilish</button><p role="status"></p>';
      const orderStatus=section.querySelector('[role=status]');
      const form=section.querySelector('form');
      form.onsubmit=event=>{
        event.preventDefault();
        void mutation(form.querySelector('button'),()=>call('/api/orders',{action:'submit',id:open.id,receipt:form.elements.receipt.value}),orderStatus,reload);
      };
      const cancel=section.querySelector('[data-cancel]');
      cancel.onclick=()=>{
        if(confirm('Pul o‘tkazmagan bo‘lsangiz, buyurtmani bekor qiling. Davom etasizmi?'))
          void mutation(cancel,()=>call('/api/orders',{action:'cancel',id:open.id}),orderStatus,reload);
      };
    }
    root.append(section);
  }
  const history=orders.filter(order=>order!==open);
  if(history.length){
    const section=document.createElement('section');
    section.innerHTML='<h3>Oxirgi buyurtmalar</h3><ul>'+history.map(row=>'<li>'+label(row.plan)+' · '+money(row.amount_uzs)+' · '+states[row.state]+(row.approved_until?' · '+date(row.approved_until)+' gacha':'')+'</li>').join('')+'</ul>';
    root.append(section);
  }
}

export async function showOrders(root){
  const queue=await call('/api/admin/orders');
  root.innerHTML='<h2>To‘lov buyurtmalari</h2><p>Summani va tranzaksiya raqamini bank ilovasidagi kirim bilan solishtiring.</p>';
  if(!queue.length)root.insertAdjacentHTML('beforeend','<p>Tasdiq kutilayotgan buyurtma yo‘q.</p>');
  for(const row of queue){
    const card=document.createElement('article');
    card.innerHTML='<h3>'+label(row.plan)+' · '+money(row.amount_uzs)+'</h3><p>'+esc(row.exam_accounts?.email||'')+'</p><p>Buyurtma <code>'+esc(row.id)+'</code></p><p>Chek <code>'+esc(row.receipt)+'</code> · '+date(row.created_at)+'</p><div class="actions"><button type="button" data-decision="approve">Tasdiqlash</button><button type="button" class="secondary" data-decision="reject">Rad etish</button></div><p role="status"></p>';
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
