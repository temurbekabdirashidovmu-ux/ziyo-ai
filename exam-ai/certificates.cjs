const {createHmac,timingSafeEqual}=require('node:crypto');

const attemptPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const digest=(key,input)=>createHmac('sha256',key).update(input).digest('base64url');
const nameKey=(key,id,name)=>digest(key,'holder:'+id+':'+name.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase());
function same(a,b){
  const left=Buffer.from(a);
  const right=Buffer.from(b);
  return left.length===right.length&&timingSafeEqual(left,right);
}

function issueCertificate(row,name,key) {
  const details={id:row.attempt_id,bank:row.bank,score:row.score,total:row.total,date:row.created_at};
  const body=Buffer.from(JSON.stringify({v:1,...details,holder:nameKey(key,details.id,name)})).toString('base64url');
  return {...details,name,code:body+'.'+digest(key,'certificate:'+body)};
}
function verifyCertificate(code,name,key) {
  if(typeof code!=='string'||code.length>900||!/^[-\w]+\.[-\w]{43}$/.test(code)) return null;
  const [body,signature]=code.split('.');
  if(!same(signature,digest(key,'certificate:'+body))) return null;
  try {
    const {v,id,bank,score,total,date,holder}=JSON.parse(Buffer.from(body,'base64url'));
    if(v!==1||!attemptPattern.test(id)||typeof holder!=='string') return null;
    return {id,bank,score,total,date,...(name?{nameMatches:same(holder,nameKey(key,id,name))}:{})};
  }catch{return null;}
}

module.exports={attemptPattern,issueCertificate,verifyCertificate};