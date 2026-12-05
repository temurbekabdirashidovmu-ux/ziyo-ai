const button=document.querySelector('#install-app');
let installPrompt;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  button.hidden=false;
});
button.onclick=async()=>{
  if(!installPrompt)return;
  const prompt=installPrompt;
  installPrompt=null;
  button.hidden=true;
  try {await prompt.prompt();} catch {}
};
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  button.hidden=true;
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
