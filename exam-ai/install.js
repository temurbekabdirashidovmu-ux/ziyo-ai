const button=document.querySelector('#install-app');
let installPrompt;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(button&&ios&&!standalone)button.hidden=false;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  if(button)button.hidden=false;
});
if(button)button.onclick=async()=>{
  if(!installPrompt){if(ios&&!standalone)window.alert('Safari brauzerida Ulashish (Share) tugmasini bosing, so‘ng Add to Home Screen (Bosh ekranga qo‘shish) ni tanlang.');return;}
  const prompt=installPrompt;
  installPrompt=null;
  if(button)button.hidden=true;
  try {await prompt.prompt();} catch {}
};
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  if(button)button.hidden=true;
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
