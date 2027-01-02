let statusRequest;
export function authStatus() {
  statusRequest ??= fetch('/auth/status',{cache:'no-store',signal:globalThis.AbortSignal?.timeout?.(12000)}).then(async response=>{
    if(!response.ok)throw Error('Google orqali kirish hozircha mavjud emas.');
    return response.json();
  }).catch(error=>{statusRequest=undefined;throw error});
  return statusRequest;
}
