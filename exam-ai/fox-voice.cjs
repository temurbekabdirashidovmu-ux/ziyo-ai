const origin='https://huggingface.co/ali10x/ovoz-tts-v1/resolve/6db443b3c1984bcdf5a8f026af08c02c19206851/'
const items={
 '/voice/frontend.mjs':['uz-frontend.mjs','text/javascript; charset=utf-8'],
 '/voice/model.onnx':['ovoz-tts-v1.onnx','application/octet-stream'],
 '/voice/LICENSE':['LICENSE','text/plain; charset=utf-8']
}
const cache=new Map()
async function load(name){
 const res=await fetch(origin+name,{signal:AbortSignal.timeout(45000)})
 if(!res.ok)throw Error('asset '+res.status)
 const bytes=Buffer.from(await res.arrayBuffer())
 if(bytes.length>40000000||bytes.length<100||bytes.subarray(0,40).toString().includes('<html'))throw Error('asset invalid')
 if(name.endsWith('.mjs')&&!bytes.includes('phonemize'))throw Error('frontend invalid')
 return bytes
}
module.exports=async(path,res,head)=>{
 const [name,type]=items[path]
 try{
 if(!cache.has(name))cache.set(name,load(name))
 const bytes=await cache.get(name)
 res.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,'Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'})
 res.end(head?undefined:bytes)
 }catch(e){cache.delete(name);console.warn('Fox voice',name,e.message.slice(0,45));res.writeHead(503);res.end()}
}
module.exports.items=items
