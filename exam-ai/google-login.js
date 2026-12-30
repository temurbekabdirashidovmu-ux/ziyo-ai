import '/voice.js';
import {clearReview} from './learning-review.js';
import {setupProfile,readAloud,forgetLearningProfile} from './onboarding.js';
import {authStatus} from './auth-client.js';

const container=document.querySelector('#google-login');
const message=document.querySelector('#google-status');
const deletion=document.querySelector('#delete-account');

function report(text) {
  message.textContent=text;
}
function enableDeletion() {
  if(!deletion)return;
  deletion.hidden=false;
  deletion.onclick=async()=>{
    if(!window.confirm('Exam AI hisobingiz, obuna holati va natijalaringiz o‘chiriladi. Davom etasizmi?'))return;
    deletion.disabled=true;
    try {
      const response=await fetch('/auth/delete-account',{method:'POST'});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'Hisobni o‘chirib bo‘lmadi.');
      try { localStorage.removeItem('cefr-local-results'); } catch {}
      forgetLearningProfile();
      try{
       const key='examFox.v1:'+config.profileId
       for(const k of Object.keys(localStorage))if(k===key||k.startsWith(key+'.'))localStorage.removeItem(k)
      }catch{}
      clearReview();
      location.replace('/privacy?accountDeleted=1#account-deletion');
    } catch(error) {
      report(error.message);
      deletion.disabled=false;
    }
  };
}
try {
  const config=await authStatus();
  if(!config.allowed&&!config.plan&&document.querySelector('#fox-plan')){
    const ad=document.createElement('aside')
    ad.style.cssText='margin:10px auto;padding:9px 12px;border:1px solid #9786ed66;border-radius:15px;text-align:center'
    ad.innerHTML='<small>REKLAMA</small> · <a style="color:inherit;font-weight:700" href="/learn">Oq Bo‘ri bilan 5 ta fandan bilimingizni sinang →</a>'
    document.querySelector('#fox-plan').after(ad)
  }
  if(config.name) {
    report('Hisob: '+config.name);
    enableDeletion();
    if(config.profileId)setupProfile(config.profileId);
    const logout=document.createElement('button');
    logout.textContent='Chiqish';
    logout.onclick=async()=>{
      try {
        const response=await fetch('/auth/logout',{method:'POST'});
        if(!response.ok)throw Error();
        location.reload();
      }catch{report('Hisobdan chiqib bo‘lmadi. Qayta urinib ko‘ring.');}
    };
    container.append(logout);
  } else {
    if(new URL(location.href).searchParams.has('accountDeleted'))report('Exam AI hisobingiz va saqlangan natijalaringiz o‘chirildi.');
    else if(deletion)report('Hisobni o‘chirish uchun Google orqali kiring.');
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    const unavailable=()=>{
      report('Google tugmasi yuklanmadi. Sahifani Safari yoki Chrome brauzerida ochib ko‘ring.');
      const retry=document.createElement('button');
      retry.type='button';
      retry.textContent='Qayta yuklash';
      retry.onclick=()=>location.reload();
      container.replaceChildren(retry);
    };
    script.onerror=unavailable;
    script.onload=()=>{
      if(!window.google?.accounts?.id)return unavailable();
      google.accounts.id.initialize({client_id:config.clientId,nonce:config.nonce,callback:async({credential})=>{
        try {
          const response=await fetch('/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})});
          const data=await response.json();
          if(!response.ok)throw Error(data.error||'Kirish tasdiqlanmadi. Sahifani yangilab qayta urinib ko‘ring.');
          if(deletion)history.replaceState(null,'','/privacy#account-deletion');
          location.reload();
        } catch(error) { report(error.message); }
      }});
      google.accounts.id.renderButton(container,{theme:'outline',size:'large',text:'signin_with',width:Math.max(200,Math.min(300,document.documentElement.clientWidth-72))});
    };
    document.head.append(script);
  }
}catch(error){report(error.message);}


function voiceButtons(){
 for(const bubble of document.querySelectorAll('.ziyo-bubble.reply')){
  if(bubble.querySelector('[data-say]'))continue
  const b=document.createElement('button')
  b.dataset.say='';b.type='button';b.className='secondary';b.textContent='🔊 Tinglash'
  b.onclick=()=>readAloud(bubble.querySelector('p').textContent,b)
  bubble.append(b)
 }
}
if(document.querySelector('#app')){
 new MutationObserver(voiceButtons).observe(document.querySelector('#app'),{childList:true,subtree:true})
 voiceButtons()
 const dest=new URLSearchParams(location.search).get('page')
 if(['quiz','skills','history','ziyo'].includes(dest))document.querySelector('nav [data-page="'+dest+'"]')?.click()
}
