async function database(path,options={}) {
  const key=process.env.EXAM_SUPABASE_KEY;
  const base=process.env.EXAM_SUPABASE_URL;
  if(!key||!base)throw Error('Database unavailable');
  const response=await fetch(new URL('/rest/v1/'+path,base),{
    ...options,
    signal:AbortSignal.timeout(8000),
    headers:{
      apikey:key,
      ...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),
      'Content-Type':'application/json',
      ...options.headers
    }
  });
  if(!response.ok)throw Object.assign(Error('Database unavailable'),{status:response.status});
  const body=await response.text();
  return body?JSON.parse(body):null;
}
const rpc=(name,args)=>database('rpc/'+name,{method:'POST',body:JSON.stringify(args)});
module.exports={database,rpc};
