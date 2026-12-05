const http = require('node:http');
const crypto = require('node:crypto');
const files = require('./assets.json');
const uiFs = require('node:fs');
const uiPath = require('node:path');
const uiZlib = require('node:zlib');
for (const [route, name, type] of [['/','claude-index.html','text/html; charset=utf-8'],['/app.js','claude-app.js','text/javascript; charset=utf-8']]) {
  files[route] = {type, body: uiZlib.brotliCompressSync(uiFs.readFileSync(uiPath.join(__dirname,name))).toString('base64')};
}
const feature = require('./features.cjs');
const clientId = process.env.GOOGLE_CLIENT_ID;
const origin = process.env.RENDER_EXTERNAL_URL || process.env.APP_ORIGIN;
const secret = crypto.randomBytes(32);
const b64 = value => Buffer.from(value).toString('base64url');
const sign = value => crypto.createHmac('sha256', secret).update(value).digest('base64url');
const envelope = data => { const body=b64(JSON.stringify(data)); return body+'.'+sign(body); };
function unpack(value) {
  try {
    const [body, signature] = value.split('.');
    const expected = Buffer.from(sign(body));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return;
    const data = JSON.parse(Buffer.from(body,'base64url'));
    if (data.exp > Date.now()) return data;
  } catch {}
}
const ownerEmail = 'temurbekabdirashidovmu@gmail.com';
const accountInfo = account => ({name:account.name,role:account.email===ownerEmail?'superadmin':'user',unlimited:account.email===ownerEmail});
const cookie = (name, value, age) => '__Host-'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
let keys, keyExpiry=0;
async function validate(token, nonce) {
  const parts=token.split('.');
  if(parts.length!==3) throw Error();
  const [header,payload,signature]=parts;
  const {alg,kid}=JSON.parse(Buffer.from(header,'base64url'));
  const claims=JSON.parse(Buffer.from(payload,'base64url'));
  const now=Date.now()/1000;
  if(alg!=='RS256'||claims.aud!==clientId||!['accounts.google.com','https://accounts.google.com'].includes(claims.iss)||!(claims.exp>now)||claims.nonce!==nonce||typeof claims.sub!=='string') throw Error();
  if(!keys || keyExpiry<Date.now()){
    const response=await fetch('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(5000)});
    if(!response.ok) throw Error();
    keys=(await response.json()).keys;
    keyExpiry=Date.now()+300000;
  }
  const jwk=keys.find(k=>k.kid===kid && k.kty==='RSA');
  if(!jwk||!crypto.verify('RSA-SHA256',Buffer.from(header+'.'+payload),crypto.createPublicKey({key:jwk,format:'jwk'}),Buffer.from(signature,'base64url'))) throw Error();
  return {sub:claims.sub,email:claims.email_verified===true&&typeof claims.email==='string'?claims.email.toLowerCase():null,name:typeof claims.name==='string'?claims.name.slice(0,100):'Google foydalanuvchisi'};
}
http.createServer(async (req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')));
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  if(req.method==='GET'&&path==='/auth/status'){
    const session=unpack(cookies['__Host-session']||'');
    if(session) return send(200,accountInfo(session));
    if(!clientId||!origin) return send(503,{});
    const nonce=crypto.randomBytes(24).toString('base64url');
    res.setHeader('Set-Cookie',cookie('nonce',envelope({nonce,exp:Date.now()+600000}),600));
    return send(200,{clientId,nonce});
  }
  if(req.method==='POST'&&['/auth/google','/auth/logout'].includes(path)){
    if(!origin||req.headers.origin!==origin) return send(403,{});
    if(path==='/auth/logout'){
      res.setHeader('Set-Cookie',cookie('session','',0));
      return send(200,{});
    }
    const nonce=unpack(cookies['__Host-nonce']||'')?.nonce;
    if(!clientId||!nonce) return send(401,{});
    try {
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>16000)return send(413,{});}
      const {credential}=JSON.parse(body);
      if(typeof credential!=='string')return send(400,{});
      const account=await validate(credential,nonce);
      res.setHeader('Set-Cookie',[cookie('session',envelope({...account,exp:Date.now()+3600000}),3600),cookie('nonce','',0)]);
      return send(200,accountInfo(account));
    } catch {return send(401,{});}
  }
  if ((path==='/api/certificates' && req.method==='GET') || (path==='/api/certificates/verify' && req.method==='POST') || (path==='/api/results' && ['GET','POST'].includes(req.method)) || (path==='/api/evaluate' && req.method==='POST')) {
    if (req.method==='POST' && (!origin || req.headers.origin!==origin)) return send(403,{});
    return feature(req,path,unpack(cookies['__Host-session']||''),send);
  }
  const file=Object.hasOwn(files,path)?files[path]:null;
  if(!file||req.method!=='GET')return send(404,{});
  res.writeHead(200,{'Content-Type':file.type,'Content-Encoding':'br'});
  res.end(Buffer.from(file.body,'base64'));
}).listen(Number(process.env.PORT||3000),'0.0.0.0');