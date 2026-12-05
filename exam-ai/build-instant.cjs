const fs=require('node:fs');
const {brotliDecompressSync}=require('node:zlib');
const files=require('./assets.json');
const output='exam-ai/instant-dist';
const hosted='https://exam-ai-temur.onrender.com/';
fs.mkdirSync(output,{recursive:true});
for(const [route,file] of Object.entries(files)){
  if(route.startsWith('/certificate') || route==='/google.js')continue;
  const name=route==='/'?'index.html':route.slice(1);
  if(!/^[\w.-]+$/.test(name))continue;
  let body=brotliDecompressSync(Buffer.from(file.body,'base64')).toString();
  if(name==='index.html'){
    body=body.replace('<div id="google-login"></div><p id="google-status" role="status"></p>','<strong>Tezkor kirish</strong><p>Test va AI mashqlarini shu yerda boshlang. Bu versiyada test natijalari shu brauzerda saqlanadi.</p><a href="'+hosted+'" style="color:#125b48;font-weight:700">Google hisobi, saqlangan natijalar va sertifikatlar</a>');
    body=body.replace('<script type="module" src="/google.js"></script>','');
  }
  if(name==='features.js'){
    body=body.replace("  const options=body===undefined?", "  if(path==='/api/results') throw Error('Hisobdagi natijalar uchun Google hisobi havolasini oching.');\n  const options=body===undefined?");
    body=body.replace("  const recorder=bindRecorder", "  button.hidden=true;\n  consent.closest('label').hidden=true;\n  const recorder=bindRecorder");
  }
  if(name==='app.js') body=body.replace("Bu ko‘chirilgan mustaqil mashq nusxasi. ","");
  fs.writeFileSync(output+'/'+name,body);
}
if(!fs.existsSync(output+'/index.html')||!fs.existsSync(output+'/app.js')) throw Error('Missing Exam AI static assets');
