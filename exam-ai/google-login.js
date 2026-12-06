import {clearReview} from './learning-review.js';
import {forgetLearningProfile} from './onboarding.js';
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
  if(config.name) {
    report('Hisob: '+config.name);
    enableDeletion();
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
    script.onerror=()=>report('Google kirish oynasi yuklanmadi.');
    script.onload=()=>{
      google.accounts.id.initialize({client_id:config.clientId,nonce:config.nonce,callback:async({credential})=>{
        try {
          const response=await fetch('/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})});
          const data=await response.json();
          if(!response.ok)throw Error(data.error||'Kirish tasdiqlanmadi. Sahifani yangilab qayta urinib ko‘ring.');
          if(deletion)history.replaceState(null,'','/privacy#account-deletion');
          location.reload();
        } catch(error) { report(error.message); }
      }});
      google.accounts.id.renderButton(container,{theme:'outline',size:'large',text:'signin_with'});
    };
    document.head.append(script);
  }
}catch(error){report(error.message);}
