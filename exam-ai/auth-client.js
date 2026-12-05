let statusRequest;
export function authStatus() {
  statusRequest ??= fetch('/auth/status').then(async response=>{
    if(!response.ok)throw Error('Google orqali kirish hozircha mavjud emas.');
    return response.json();
  });
  return statusRequest;
}
