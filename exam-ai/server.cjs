const atlas=require('./atlas-server.cjs');
const http = require('node:http');
const crypto = require('node:crypto');
const files = require('./assets.json');
const uiFs = require('node:fs');
const uiPath = require('node:path');
const uiZlib = require('node:zlib');
for (const [route, name, type] of [['/wolf-scenes.webp','wolf-scenes.webp','image/webp'],['/wolf-study.webp','wolf-study.webp','image/webp'],['/wolf-mobile.webp','wolf-mobile.webp','image/webp'],['/glass.css','glass.css','text/css; charset=utf-8'],...['atlas.js','atlas-bank.js','atlas.css','atlas-offline.html'].map(n=>['/'+n,n,(n.endsWith('.css')?'text/css':n.endsWith('.html')?'text/html':'text/javascript')+'; charset=utf-8']),['/voice.js','voice.js','text/javascript; charset=utf-8'],['/learn','learn.html','text/html; charset=utf-8'],['/olmos.js','olmos.js','text/javascript; charset=utf-8'],['/fox.js','fox.js','text/javascript; charset=utf-8'],['/fox-data.js','fox-data.cjs','text/javascript; charset=utf-8'],['/','claude-index.html','text/html; charset=utf-8'],['/weekly-questions.js','weekly-questions.js','text/javascript; charset=utf-8'],['/weekly-practice.js','weekly-practice.js','text/javascript; charset=utf-8'],['/free-practice.js','free-practice.js','text/javascript; charset=utf-8'],['/app.js','claude-app.js','text/javascript; charset=utf-8'],['/speaking-recorder.js','speaking-recorder.js','text/javascript; charset=utf-8'],['/privacy','privacy.html','text/html; charset=utf-8'],['/exam-tasks.js','exam-tasks.js','text/javascript; charset=utf-8'],['/auth-client.js','auth-client.js','text/javascript; charset=utf-8'],['/google.js','google-login.js','text/javascript; charset=utf-8'],['/manifest.json','manifest.json','application/manifest+json'],['/sw.js','sw.js','text/javascript; charset=utf-8'],['/install.js','install.js','text/javascript; charset=utf-8'],['/manual-orders.js','manual-orders.js','text/javascript; charset=utf-8'],['/mascot.js','mascot.js','text/javascript; charset=utf-8'],['/onboarding.js','onboarding.js','text/javascript; charset=utf-8'],['/learning-review.js','learning-review.js','text/javascript; charset=utf-8'],...[180,192,512].map(size=>['/icons/icon-'+size+'.png','icons/icon-'+size+'.png','image/png'])]) {
  files[route] = {type, body: uiZlib.brotliCompressSync(uiFs.readFileSync(uiPath.join(__dirname,name)),{params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:5}}).toString('base64')};
}
// One content-versioned academy script. Keep the original files for offline and legacy routes.
const academyScripts=['/fox-data.js','/atlas-bank.js','/atlas.js','/olmos.js','/fox.js'];
const academySource=academyScripts.map(route=>uiZlib.brotliDecompressSync(Buffer.from(files[route].body,'base64')).toString()).join('\n;\n');
files['/study.js']={type:'text/javascript; charset=utf-8',body:uiZlib.brotliCompressSync(Buffer.from(academySource),{params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:6}}).toString('base64')};
const lessons = [
  [
    "matematika",
    "Matematika",
    "math",
    "Foizlarni hisoblash",
    "200 000 so‘mning 15 foizi qancha?",
    "30 000 so‘m. 10 foiz 20 000, 5 foiz esa uning yarmi, ya’ni 10 000. Ikkalasini qo‘shamiz.",
    "Narx 20% ga oshib, keyin 20% ga tushdi. Dastlabki narx qaytdimi?",
    "Yo‘q. 100 so‘m avval 120 so‘m bo‘ladi. Endi 120 dan 24 ni ayiramiz. 96 so‘m qoladi, chunki ikkinchi foiz kattaroq summadan olindi."
  ],
  [
    "ingliz-tili",
    "Ingliz tili",
    "english",
    "Past Simple va Present Perfect",
    "She ___ (visit) Samarkand last year.",
    "She visited Samarkand last year. “Last year” tugagan vaqtni bildiradi. Past Simple uchun visit fe’liga -ed qo‘shiladi.",
    "I ___ (never / see) snow in my life.",
    "I have never seen snow in my life. Hozirgacha bo‘lgan tajriba haqida gapiryapmiz. I bilan have ishlatiladi, see fe’lining uchinchi shakli esa seen."
  ],
  [
    "nemis-tili",
    "Nemis tili",
    "german",
    "Akkusativda artikllar",
    "Ich sehe ___ Hund. (der Hund)",
    "Ich sehe den Hund. Men itni ko‘ryapman. Hund to‘g‘ridan to‘g‘ri to‘ldiruvchi bo‘lgani uchun der artikli den shakliga o‘tadi.",
    "Ich kaufe ___ Buch. (ein Buch)",
    "Ich kaufe ein Buch. Men kitob sotib olyapman. Buch o‘rta jinsdagi ot, shuning uchun Akkusativda ein o‘zgarmaydi."
  ],
  [
    "ona-tili",
    "Ona tili",
    "uzbek",
    "Kelishik qo‘shimchalari",
    "“Dilnoza ukasiga kitob berdi” gapida qaysi so‘z jo‘nalish kelishigida?",
    "Ukasiga. Kimga berdi? Ukasiga. Bu so‘z uka, egalik qo‘shimchasi -si va jo‘nalish kelishigi qo‘shimchasi -ga dan tuzilgan.",
    "“Ukasining kitobini oldim” gapida qaysi so‘z tushum kelishigida?",
    "Kitobini. Nimani oldim? Kitobini. Oxirgi -ni tushum kelishigini bildiradi. Ukasining so‘zidagi -ning esa qaratqich kelishigi qo‘shimchasi."
  ],
  [
    "mantiq",
    "Matn va mantiq",
    "mixed",
    "Matndan xulosa chiqarish",
    "Barcha finalchilar saralashdan o‘tdi. Ali saralashdan o‘tdi. Ali albatta finalchimi?",
    "Buni aniqlab bo‘lmaydi. Saralashdan o‘tganlar orasida yarim finalda yutqazganlar ham bo‘lishi mumkin.",
    "Har bir finalchi medal oldi. Lola medal olmadi. U finalchi bo‘lganmi?",
    "Yo‘q. Agar Lola finalchi bo‘lganida, u ham medal olgan bo‘lardi. Bu berilgan ma’lumotga zid."
  ]
];
const guides = [
  [
    "ielts-writing",
    "IELTS Writing",
    "english",
    "Fikrni misol bilan asoslash",
    "“Should schools give less homework?” mavzusida birinchi gapni qanday yozish mumkin?",
    "Avval aniq pozitsiya tanlang. Masalan, “Schools should set shorter homework tasks because students need time to review their mistakes.” Bu gapda qaror ham, uning sababi ham bor. Keyingi gapda qisqaroq vazifa qanday foyda berishini tushuntiring.",
    "Dalilni qanday rivojlantiramiz?",
    "“After solving five equations, a student can check each step and find where a sign changed. With twenty more equations to finish, the same student may repeat that mistake.” Misolda sabab va oqibat bog‘langan. Endi uy vazifasini saqlab qolish foydasiga ikki gap yozing. Oxirida har bir misol asosiy fikringizni qanday qo‘llashini tekshiring."
  ],
  [
    "cefr-speaking",
    "CEFR Speaking",
    "english",
    "Oddiy javobni kengaytirish",
    "“What do you do after school?” savoliga uch gapda javob bering.",
    "Javob, sabab va voqea ketma-ketligini sinang. “I usually play football after school. It helps me clear my head after a long day in class. Yesterday I played in goal and saved a penalty just before the final whistle.” So‘nggi gapni o‘zingiz boshdan kechirgan voqea bilan almashtiring.",
    "Bir xil so‘zlarni takrorlayotganingizni qanday bilasiz?",
    "30 soniya gapirib, ovozingizni yozing. Yozuvdan ikki marta ishlatgan umumiy sifatni toping. “It was good” o‘rniga “I felt more confident after that save” kabi aniq taassurot ayting. So‘ng yozuvga qaramay, savolga yana javob bering va ikkala javobni solishtiring."
  ],
  [
    "multilevel-reading",
    "Multilevel Reading",
    "english",
    "Matndan aniq dalil topish",
    "“The library normally closes at six. This Friday it will stay open two hours longer for the school exhibition.” Kutubxona shu juma soat nechada yopiladi?",
    "Soat 20:00 da. “Normally” odatiy vaqtni bildiradi. “This Friday” istisnoni ko‘rsatadi. “Two hours longer” degani odatdagi 18:00 ga ikki soat qo‘shish kerak. Savoldagi vaqtga mos jumlani ajratib oling.",
    "“The exhibition starts at six.” Bu fikrni matn tasdiqlaydimi?",
    "Boshlanish vaqti berilmagan. Soat olti kutubxonaning odatiy yopilish vaqti. Matnda tadbir tilga olingani uning qachon boshlanishini bildirmaydi. Mustaqil mashq uchun jadval haqidagi qisqa e’lonni tanlang. Undan ikkita tasdiqlangan ma’lumot va javobi berilmagan bitta savol yozing."
  ]
];
const pages = lessons.concat(guides);
const baseURL = 'https://exam-ai-temur.onrender.com';
const lessonPath = row => (guides.includes(row)?'/maqolalar/':'/testlar/') + row[0];
const library = require('./darslar.cjs');
const sections = Object.fromEntries(pages.map(row=>[row[0],{name:row[1],url:lessonPath(row)}]));
const home = uiZlib.brotliDecompressSync(Buffer.from(files['/'].body,'base64')).toString();
const lessonNav = pages.map(row => {
  const items = library.lessons.filter(item => item.group === row[0]).map(item => {
    const label = item.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    return '<li><a href="'+item.url+'">'+label+'</a></li>';
  });
  return '<details><summary>'+row[1]+'</summary><ul><li><a href="'+lessonPath(row)+'">'+row[3]+'</a></li>'+items.join('')+'</ul></details>';
}).join('');
const feedURL=baseURL+'/rss.xml';
const hubURL='https://pubsubhubbub.appspot.com/';
const feedLink='<link rel="alternate" type="application/rss+xml" title="Exam AI Temur RSS" href="'+feedURL+'">';
const navigation = `<div role="navigation" aria-label="Izohli mashqlar" class="lesson-directory">
  <h2>Darslar va izohli mashqlar</h2>
  <p>${library.menu} · <a href="/testlar/milliy-sertifikat-ona-tili-2">Ona tili va adabiyot · 2-variant</a></p>
  <div>${lessonNav}</div></div>`;
const glassLink = '<script>try{document.documentElement.dataset.theme=localStorage.getItem("exam-theme")==="light"?"light":"dark"}catch{}</script><link rel="stylesheet" href="/glass.css">';
const directoryStyle = `<style>
.lesson-directory{margin:24px auto;max-width:1000px;padding:0 18px;color:var(--ink)}
.lesson-directory h2{margin:0;font-size:1.3rem}
.lesson-directory a{color:inherit;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
.lesson-directory p{line-height:2;margin:6px 0 14px}
.lesson-directory>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;align-items:start}
.lesson-directory details{border-radius:14px;border:1px solid var(--line);background:var(--card)}
.lesson-directory summary{padding:12px 14px;cursor:pointer;font-weight:800}
.lesson-directory ul{padding:0 16px 10px 30px;margin:0;font-size:.94rem}
.lesson-directory li{padding:6px 0}
</style>`;
files['/'].body = uiZlib.brotliCompressSync(home.replace('</head>',directoryStyle+feedLink+glassLink+'</head>').replace('<footer>', navigation+'<footer>'),{params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:5}}).toString('base64');
const learnPage=uiZlib.brotliDecompressSync(Buffer.from(files['/learn'].body,'base64')).toString();
const learnStyle = directoryStyle.replace('var(--line)', 'var(--edge)').replace('var(--card)', 'var(--paper)').replace('margin:24px auto;', 'margin:24px auto 120px;');
// Only cache public assets whose URL matches this build. The offline bank is managed by sw.js.
const revisions=new Map();
function versionAssets(html) {
  return html.replace(/(src|href)="(\/(?:(?:atlas|glass)\.css|(?:install|voice|study|fox-data|atlas|fox)\.js))(?:\?[^"]*)?"/g,(_,attr,path)=>{
    const rev=crypto.createHash('sha256').update(files[path].body).digest('hex').slice(0,16);
    revisions.set(path,rev);
    return attr+'="'+path+'?rev='+rev+'"';
  });
}
// Pair each home example with the lesson that teaches that exact skill.
const sampleTopics={'ona-tili':'undalma-va-ega',matematika:'teskari-foiz','ingliz-tili':'since-va-for','nemis-tili':'nemis-dativ',mantiq:'ikki-toplam'};
const homeLessons=learnPage.replace(/<a href="\/testlar\/([a-z-]+)">[^<]+<\/a>/g,(anchor,group)=>{
  const sample=library.lessons.find(item=>item.group===group&&item.url==='/maqolalar/'+sampleTopics[group]);
  if(!sample)return anchor;
  const label=sample.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<a href="'+sample.url+'">'+label+' →</a><br>'+anchor;
});
const landing=homeLessons.replace('<style>', feedLink+learnStyle+'<style>').replace('<!--guides-->', navigation)
  .replace(/Barcha \d+ ta darsni ko‘rish/, 'Barcha '+library.lessons.length+' ta darsni ko‘rish')
  .replace(/<script src=/g,'<script defer src=');
files['/learn'].body=uiZlib.brotliCompressSync(Buffer.from(versionAssets(landing)),{params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:5}}).toString('base64');
const practice = {
 'matematika':[
   'Foizni qanday hisoblash mumkin? Sonning foizini toping, ketma-ket chegirmalarni solishtiring va narxdan dastlabki qiymatni hisoblang.',
   'Do‘konda 15% chegirmadan keyin kitob 68 000 so‘m bo‘ldi. Avvalgi narxni qanday topasiz?',
   'Dastlabki narxning 85 foizi qoldi. 68 000 ni 85 ga bo‘lsak, 1 foizga mos 800 so‘m chiqadi. 800 × 100 = 80 000 so‘m. Tekshirish uchun 80 000 dan uning 15 foizini, ya’ni 12 000 so‘mni ayiring.'
 ],
 'ingliz-tili':[
   'Past Simple va Present Perfect farqini uchta gapda tekshiring. Last year, never va since bilan to‘g‘ri zamonni tanlashni o‘rganing.',
   'We ___ (live) here since 2021. Oilamiz hali ham shu yerda yashaydi. Qaysi zamon mos keladi?',
   'We have lived here since 2021. Yashash 2021-yilda boshlangan va hozir ham davom etmoqda. Since boshlanish vaqtini ko‘rsatadi. Ko‘chib ketgan bo‘lsak, tugagan davrni Past Simple bilan ifodalaymiz. Masalan, “We lived there from 2021 to 2024.”'
 ],
 'nemis-tili':[
   'Nemis tilida Akkusativ artikllarini uchta misolda mashq qiling. Der, die va das bilan kelgan otlarni gapga qo‘yib, javobingizni tekshiring.',
   'Die Lehrerin sieht ___ Schüler und ___ Schülerin. Ikkala otga ham aniq artikl qo‘ying.',
   'Die Lehrerin sieht den Schüler und die Schülerin. O‘qituvchi kimlarni ko‘ryapti? Ikkala ot ham Akkusativda. Der Schüler birikmasida der o‘rniga den keladi. Die Schülerin birikmasida die saqlanadi.'
 ],
 'ona-tili':[
   'Jo‘nalish, tushum va qaratqich kelishiklarini gapda ajrating. Uchta izohli mashqda qo‘shimcha qaysi so‘zlarni bog‘layotganini tekshiring.',
   '“Ustozning daftarini kutubxonachiga berdim” gapida qaysi ikki ot bevosita fe’lga bog‘langan?',
   'Nimani berdim? Daftarini. Kimga berdim? Kutubxonachiga. Tushum va jo‘nalish kelishigidagi shu ikki ot “berdim” fe’liga bog‘langan. “Ustozning” esa “kimning daftarini?” savoliga javob berib, otga bog‘lanadi.'
 ],
 'mantiq':[
   'Matn va mantiq testlarida shartdan qanday xulosa chiqariladi? Uchta masalada teskari xulosa qachon xato bo‘lishini misollar bilan tekshiring.',
   'Barcha sardorlar yig‘ilishga keldi. Madina yig‘ilishga keldi. Uning sardor ekanini isbotlay olamizmi?',
   'Yo‘q. Yig‘ilishga sardorlar bilan birga murabbiylar ham kelgan bo‘lishi mumkin. Madina murabbiy bo‘lsa ham, berilgan ikki gap rost bo‘lib qoladi. Demak, uning sardorligi haqida ma’lumot yetarli emas.'
 ],
 'ielts-writing':[
   'IELTS Writing Task 2 uchun uy vazifasi mavzusida fikr bildiring. Inglizcha namunalar orqali dalil keltirishni va misolni asosiy fikrga bog‘lashni mashq qiling.',
   'Misoldan keyin xatboshini qanday yakunlash mumkin?',
   '“A shorter assignment can therefore help students notice and correct errors before those errors become habits.” Bu jumla beshta tenglama haqidagi misolni uy vazifasini qisqartirish fikriga bog‘laydi. Endi “more free time” sababini tanlab, unga mos boshqa misol va yakun yozing.'
 ],
 'cefr-speaking':[
   'CEFR Speaking savollariga inglizcha javob berishni mashq qiling. Maktabdan keyingi mashg‘ulot haqida sabab va shaxsiy misol bilan gapiring.',
   '“Do you prefer practising alone or with friends?” savoliga javobingizni qanday aniqlashtirasiz?',
   '“I prefer training with friends because they can point out things I miss. Last week, my teammate noticed that I was standing too far from the goal line.” Avval tanlov, keyin sabab va aniq voqea keldi. Ikkinchi gapni o‘zingiz bilan bo‘lgan voqeaga almashtirib, javobni yana ayting.'
 ],
 'multilevel-reading':[
   'Multilevel Reading mashqida kutubxona jadvalini o‘qing. Vaqtga oid iboralarni tahlil qilib, noto‘g‘ri fikr bilan matnda berilmagan ma’lumotni ajrating.',
   '“The library will close at 6 pm this Friday.” Bu fikr False yoki Not Given bo‘ladimi?',
   'False. E’londa odatdagi yopilish vaqti 18:00 ekani va aynan shu juma kutubxona yana ikki soat ochiq turishi aytilgan. Demak, 18:00 haqidagi da’voni matn rad etadi. Ko‘rgazmaning boshlanish vaqti esa berilmagan. U haqdagi da’vo Not Given bo‘ladi.'
 ]
}
function subjectLesson(row) {
  const [key,subject,demo,topic,q,a,q2,a2] = row;
  const article = guides.includes(row);
  const title = subject+(article?'':' testlari')+' — '+topic;
  const tip={
 'matematika':'Foiz masalasida 100% qaysi son ekanini yozing. Narx ikkinchi marta o‘zgarganda asos ham o‘zgaradi.',
 'ingliz-tili':'Avval vaqtni bildirgan so‘zlarni toping. Tugagan vaqt aniq ko‘rsatilgan bo‘lsa, Past Simple ishlating.',
 'nemis-tili':'Ot bilan birga uning artiklini ham yozib boring. Keyin gapdagi vazifasiga qarab kelishikni aniqlang.',
 'ona-tili':'Avval kesimni toping. Undan otga savol bering: kimga, kimni yoki kimdan? So‘ng qo‘shimchani tekshiring.',
 'mantiq':'Shartni teskarisiga o‘girib xulosa qilishdan oldin unga zid bitta misol topishga harakat qiling.',
 'ielts-writing':'Har bir asosiy fikrga sabab va misol qo‘shing. Misol fikringizni qanday isbotlashini bir jumlada yozing.',
 'cefr-speaking':'Javobingizni yozib oling. Ikkinchi urinishda bir xil so‘zni takrorlamasdan mazmunni saqlang.',
 'multilevel-reading':'Matndan javobingizga dalil bo‘ladigan jumlani belgilang. Matnda aytilmagan fikr bilan inkor etilgan fikrni ajrating.'
 }[row[0]]
 const [description,q3,a3]=practice[key];
 return {key,title,description,tip,demo,article,rows:[[q,a],[q2,a2],[q3,a3]]};
}
const pageCache = library.build(baseURL,sections,pages.map(subjectLesson));
// Reflect the public lesson hierarchy in search metadata.
const topics=new Map(library.lessons.map(row=>[row.url,row]));
for(const [path,bytes] of pageCache){
  const lesson=topics.get(path);
  let html=bytes.toString().replace('</style>','</style>'+glassLink).replace('<body>','<body class="glass-lesson">');
  if(path==='/darslar')html=html.replace('<title>'+library.catalogTitle, '<title>Imtihonga tayyorgarlik: '+library.lessons.length+' ta dars va '+library.questionCount+' ta savol');
  const heading=html.match(/<h1>([^<]+)<\/h1>/)?.[1];
  if(!heading)continue;
  const trail=[['Exam AI Temur','/']];
  if(path!=='/darslar')trail.push(['Darslar','/darslar']);
  if(lesson){
    const parent=sections[lesson.group];
    trail.push([parent.name,parent.url]);
    if(!heading.toLowerCase().includes(parent.name.toLowerCase()) && heading.length+parent.name.length<=52)
      html=html.replace('<title>', '<title>'+parent.name+' · ');
  }
  const section=pages.find(row=>lessonPath(row)===path);
  trail.push([section?section[1]:heading,path]);
  const data={'@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement:trail.map(([name,url],i)=>({'@type':'ListItem',position:i+1,
      name:name.replaceAll('&amp;','&').replaceAll('&quot;','"'),item:baseURL+url}))};
  const script='<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
  pageCache.set(path,Buffer.from(html.replace('<title>',feedLink+script+'<title>')));
}
const articlePaths = [...pageCache.keys()];
// These are content revision dates, independent of deploy time and request time.
const modified=new Map([['/','2027-01-02'],['/darslar','2027-01-02'],
  ...pages.map(row=>[lessonPath(row),'2027-01-02']),
  ...library.lessons.filter(r=>r.solution).map(r=>[r.url,'2027-01-02'])]);
const sitemapXML='<?xml version="1.0" encoding="UTF-8"?>\n'+
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
  ['/',...articlePaths].map(p=>'<url><loc>'+baseURL+p+'</loc>'+
    (modified.has(p)?'<lastmod>'+modified.get(p)+'</lastmod>':'')+'</url>').join('')+'</urlset>\n';
// Public pages only. Keep stable permalinks and signal edits even when the title stays unchanged.
const xmlText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function feedItem(path,html){
  const text=value=>xmlText(value.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&'));
  const title=html.match(/<title>([^<]+)<\/title>/i)?.[1] || 'Exam AI Temur';
  const summary=html.match(/<meta name="description" content="([^"]+)"/i)?.[1] || title;
  const url=xmlText(baseURL+path);
  const revision=crypto.createHash('sha256').update(html).digest('hex').slice(0,24);
  return `<item><title>${text(title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${text(summary)}</description><exam:revision>${revision}</exam:revision></item>`;
}
const rssXML=`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:exam="${baseURL}/rss/ns">
<channel><title>Exam AI Temur — darslar va testlar</title><link>${baseURL}/</link>
<description>Imtihonga tayyorgarlik uchun bepul darslar, testlar va izohli mashqlar.</description><language>uz</language>
<atom:link rel="self" href="${feedURL}" type="application/rss+xml"/>
<atom:link rel="hub" href="${hubURL}"/>
${articlePaths.map(path=>feedItem(path,pageCache.get(path).toString())).join('\n')}
${feedItem('/',versionAssets(landing))}
</channel></rss>`;
const rssBody=tagged(uiZlib.brotliCompressSync(Buffer.from(rssXML),{params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:4}}));

// Wait until Render has switched traffic to this release. Never publish from a preview or request handler.
async function announceFeed(){
  if(process.env.RENDER_EXTERNAL_URL!==baseURL)return;
  const marker=uiPath.join(require('node:os').tmpdir(),'exam-ai-websub-last');
  try{if(uiFs.readFileSync(marker,'utf8')===rssBody.tag)return}catch{}
  for(const delay of [12000,25000,60000]){
    await new Promise(resolve=>setTimeout(resolve,delay));
    try{
      const live=await fetch(feedURL,{redirect:'error',signal:AbortSignal.timeout(10000)});
      if(!live.ok || await live.text()!==rssXML)continue;
      const response=await fetch(hubURL,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
        body:new URLSearchParams({'hub.mode':'publish','hub.url':feedURL})});
      console.info('ExamWebSub publish',response.status,feedURL,articlePaths.length+1);
      if(response.ok){
        try{uiFs.writeFileSync(marker,rssBody.tag)}catch{}
        return;
      }
      if(response.status<500)return;
    }catch(err){console.warn('ExamWebSub unavailable',err.name)}
  }
  console.warn('ExamWebSub publication unconfirmed');
}

const assets = new Map();
function serveCached(req,res,body,type,compressed=false,versioned=false) {
  const cachePolicy = versioned ? 'public, max-age=31536000, immutable' :
    type === 'image/webp' ? 'public, max-age=86400' : 'no-cache';
  const headers = {'Content-Type':type,'Cache-Control':cachePolicy};
  if(compressed){
    headers.Vary='Accept-Encoding';
    const encodings=new Map((req.headers['accept-encoding']||'').toLowerCase().split(',').map(entry=>{
      const [name,q='1']=entry.trim().split(/\s*;\s*q\s*=\s*/);
      return [name,Number(q)];
    }));
    if((encodings.get('br')??encodings.get('*')??0)>0)headers['Content-Encoding']='br';
    else if((encodings.get('gzip')??encodings.get('*')??0)>0 && /^(text\/|application\/(?:.*json|rss\+xml))/i.test(type)){
      body.gzip??=tagged(uiZlib.gzipSync(uiZlib.brotliDecompressSync(body.bytes)));
      headers['Content-Encoding']='gzip';
      body=body.gzip;
    }
    else if((encodings.get('identity')??(encodings.get('*')===0?0:1))>0){
      try{body.plain??=tagged(uiZlib.brotliDecompressSync(body.bytes))}
      catch{res.writeHead(500,{"Cache-Control":"no-store"});return res.end()}
      body=body.plain;
    }else{res.writeHead(406,{'Vary':'Accept-Encoding'});return res.end()}
  }
  headers.ETag=body.tag;
  const unchanged = req.headers['if-none-match']===body.tag;
  if(!unchanged)headers['Content-Length']=body.bytes.length;
  res.writeHead(unchanged?304:200,headers);
  res.end(unchanged||req.method==='HEAD'?undefined:body.bytes);
}
function tagged(bytes) {
  return {bytes,tag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'};
}
for(const [path,bytes] of pageCache) pageCache.set(path,tagged(uiZlib.brotliCompressSync(bytes,{
  params:{[uiZlib.constants.BROTLI_PARAM_QUALITY]:4}
})));
function assetBody(path,file) {
  if(!assets.has(path)) assets.set(path,tagged(Buffer.from(file.body,'base64')));
  return assets.get(path);
}
const feature = require('./features.cjs');
const manualOrders = require('./manual-orders.cjs');
const {database,rpc} = require('./database.cjs');
const olmosDb=process.env.EXAM_NEON_URL?require('./neon-olmos.cjs').connect(database):null;
const {banksFor, questionsFor, canPlayAudio, summary} = require('./practice-data.cjs');
const freeChallenge = banksFor('free');
const practiceBanks = Object.fromEntries(['go','premium'].map(plan=>[plan,JSON.stringify(banksFor(plan))]));
const photos = new Map(uiFs.readdirSync(uiPath.join(__dirname,'photos')).filter(name=>/^\d+\.webp$/.test(name)).map(name=>[
  '/photos/'+name,uiFs.readFileSync(uiPath.join(__dirname,'photos',name))
]));
const audioDirectory=uiPath.join(__dirname,'audio');
const audioFiles = new Map(uiFs.readdirSync(audioDirectory)
  .filter(name=>/^listening-\d+\.mp3$/.test(name))
  .map(name=>['/audio/'+name,uiFs.readFileSync(uiPath.join(audioDirectory,name))]));
const androidCertificate=(process.env.EXAM_ANDROID_CERT_SHA256||'').trim().toUpperCase();
const androidAssociation=/^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(androidCertificate)?[{
  relation:['delegate_permission/common.handle_all_urls'],
  target:{namespace:'android_app',package_name:'uz.examaitemur.app',sha256_cert_fingerprints:[androidCertificate]}
}]:null;
const clientId = process.env.GOOGLE_CLIENT_ID;
const origin = process.env.RENDER_EXTERNAL_URL || process.env.APP_ORIGIN;
const secret = process.env.EXAM_SESSION_KEY ? crypto.createHash('sha256').update(process.env.EXAM_SESSION_KEY).digest() : crypto.randomBytes(32);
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
const dbAccounts=(path='',options)=>database('exam_accounts'+path,options);
async function findAccount(sub) {
 const filter=new URLSearchParams({user_sub:'eq.'+sub,select:'role,first_seen,premium_until,session_generation,subscription_plan',limit:'1'});
 const [row]=await dbAccounts('?'+filter);
 return row;
}
async function registerAccount(account) {
 await dbAccounts('?on_conflict=user_sub',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({user_sub:account.sub,email:account.email})});
 const row=await findAccount(account.sub);
 if(!row)throw Error('Account unavailable');
 return row;
}
function permissionsFor(account,row) {
 const info={...accountInfo(account),profileId:sign('learn:'+account.sub)};
 if(info.unlimited)return {...info,allowed:true,plan:'premium'};
 const now=Date.now();
 const paid=Date.parse(row.premium_until)>now;
 const firstSeen=Date.parse(row.first_seen);
 const legacyTrialDeadline=firstSeen+7*86400000;
 const legacyTrial=firstSeen<=Date.parse('2026-12-05T16:10:29Z')&&legacyTrialDeadline>now;
 const trialEnds=legacyTrial?new Date(legacyTrialDeadline).toISOString():null;
 const plan=paid?(row.subscription_plan||'premium'):(legacyTrial?'premium':null);
 return {...info,role:row.role,trialEnds,premiumUntil:row.premium_until,allowed:Boolean(plan),plan};
}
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
if(process.env.EXAM_SUPABASE_KEY&&process.env.EXAM_SUPABASE_URL)require('./fox-cloud.cjs').ready().then(()=>console.info('Exam Fox cloud ready')).catch(e=>console.warn('Exam Fox cloud offline',e.message.slice(0,45)))
http.createServer(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Permissions-Policy','camera=(self), microphone=(self), geolocation=()')
  res.setHeader('X-Frame-Options','SAMEORIGIN')
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
  res.setHeader('Content-Security-Policy',"object-src 'none'; base-uri 'self'; frame-ancestors 'self'")
  let url
  try{url=new URL(req.url,'http://localhost')}catch{res.writeHead(400);return res.end()}
  const path=url.pathname==='/'&&!['hub','ziyo','plans','mock','challenge','demo','plan','benchmark','accountDeleted','login','page'].some(k=>url.searchParams.has(k))?'/learn':url.pathname;
  if(['GET','HEAD'].includes(req.method)&&Object.hasOwn(require('./fox-voice.cjs').items,path))return require('./fox-voice.cjs')(path,res,req.method==='HEAD')
  if (['GET','HEAD'].includes(req.method) && path==='/rss.xml'){
    res.setHeader('Link','<'+feedURL+'>; rel="self", <'+hubURL+'>; rel="hub"');
    return serveCached(req,res,rssBody,'application/rss+xml; charset=utf-8',true);
  }
  if (['GET','HEAD'].includes(req.method) && pageCache.has(path))
    return serveCached(req,res,pageCache.get(path),'text/html; charset=utf-8',true);
  if ((req.method === 'GET' || req.method === 'HEAD') &&
      (path === '/robots.txt' || path === '/sitemap.xml')) {
    const robots = path === '/robots.txt';
    const body = robots
      ? 'User-agent: *\nAllow: /\nSitemap: https://exam-ai-temur.onrender.com/sitemap.xml\n'
      : sitemapXML;
    res.writeHead(200, {
      'Content-Type': (robots ? 'text/plain' : 'application/xml') + '; charset=utf-8',
      'Cache-Control': 'public, max-age=300'
    });
    return res.end(req.method === 'HEAD' ? undefined : body);
  }
  const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')));

  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  let session=unpack(cookies['__Host-session']||'');
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  if(req.method==='GET'&&path==='/.well-known/assetlinks.json'){
    return androidAssociation?send(200,androidAssociation):send(404,{});
  }
  if(req.method==='GET'&&path==='/auth/status'){
    if(session?.generation){
      try{
        const row=await findAccount(session.sub);
        if(row?.session_generation===session.generation)return send(200,permissionsFor(session,row));
      }catch{return send(503,{error:'Hisob bazasi vaqtincha mavjud emas.'});}
    }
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
      if (!account.email) return send(401,{});
      let row;
      try { row = await registerAccount(account); } catch { return send(503,{error:'Hisob bazasi vaqtincha mavjud emas.'}); }
      res.setHeader('Set-Cookie',[cookie('session',envelope({...account,generation:row.session_generation,exp:Date.now()+3600000}),3600),cookie('nonce','',0)]);
      return send(200,permissionsFor(account,row));
    } catch {return send(401,{});}
  }
  if(path==='/auth/delete-account'&&req.method==='POST'){
    if(!origin||req.headers.origin!==origin)return send(403,{});
    if(!session?.generation)return send(401,{error:'Avval Google hisobingizga kiring.'});
    try{
      const current=await findAccount(session.sub)
      if(!current||current.session_generation!==session.generation)return send(401,{})
      await require('./fox-cloud.cjs').remove(session.sub)
      if(olmosDb)await olmosDb.remove(session)
      const deleted=await rpc('exam_delete_account',{p_sub:session.sub,p_generation:session.generation});
      if(!deleted)return send(401,{error:'Sessiya tugagan. Qayta kiring.'});
      res.setHeader('Set-Cookie',[cookie('session','',0),cookie('nonce','',0)]);
      return send(200,{deleted:true});
    }catch{return send(503,{error:'Hisobni o‘chirish xizmati vaqtincha mavjud emas.'});}
  }
  const orderRoute=['/api/orders','/api/admin/orders','/api/order-prices'].includes(path);
  const foxApi=['/api/fox-status','/api/fox-miss','/api/fox-room','/api/fox-room/create'].includes(path);
  const foxResults=path==='/api/fox-results'||path==='/api/fox-board'
  const accountApi=path==='/api/diamonds'||path==='/api/atlas'||path==="/api/fox-cloud"||foxResults||foxApi||(orderRoute&&path!=='/api/order-prices')||['/api/ziyo-chat','/api/weekly-progress','/api/admin/accounts','/api/results','/api/evaluate','/api/certificates','/api/banks','/api/bank-package'].includes(path)||audioFiles.has(path);
  let accountRow;
  if(accountApi&&session){
    if(session.generation){
      try{accountRow=await findAccount(session.sub);}
      catch{return send(503,{error:'Hisob bazasi vaqtincha mavjud emas.'});}
    }
    if(!accountRow||accountRow.session_generation!==session.generation)session=null;
  }
  if(path==='/api/diamonds')return require('./diamonds.cjs').handle({
    req,session,owner:session?.email===ownerEmail,origin,id:session?sign('learn:'+session.sub):null,send,rpc:olmosDb?olmosDb.forSession(session):rpc
  });
  if(path==='/api/atlas'){
    if(!origin||req.headers.origin!==origin)return send(403,{})
    if(!session||req.headers['x-fox-account']!==sign('learn:'+session.sub))return send(401,{})
    const limit=require('./fox-results.cjs').limitFor(permissionsFor(session,accountRow).plan)
    return atlas.handler({req,session,send,sign,database,limit})
  }
  if(path==='/api/fox-cloud'){
   if(!session||req.headers['x-fox-account']!==sign('learn:'+session.sub))return send(401,{})
   if(!['GET','POST'].includes(req.method))return send(405,{})
   if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{})
   const limit=require('./fox-results.cjs').limitFor(permissionsFor(session,accountRow).plan)
   return require('./fox-cloud.cjs').handler({req,send,session,limit,check:async()=>{
     const row=await findAccount(session.sub)
     return row?.session_generation===session.generation&&require('./fox-results.cjs').limitFor(permissionsFor(session,row).plan)>=limit
   }})
  }
  if(foxResults){
    if(path==='/api/fox-results'&&(!session||req.headers['x-fox-account']!==sign('learn:'+session.sub)))return send(401,{})
    if(!['GET','POST'].includes(req.method)||(path==='/api/fox-board'&&req.method!=='GET'))return send(405,{})
    if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{})
    const plan=session?permissionsFor(session,accountRow).plan:null
    return require('./fox-results.cjs').results({req,session,plan,database,rpc,send,sign,board:path==='/api/fox-board'})
  }
  if(foxApi){
    if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{});
    const plan=session?permissionsFor(session,accountRow).plan:null;
    const id=session?sign('learn:'+session.sub):'guest';
    const name='fox-'+id.slice(0,18);
    const stored=unpack(cookies['__Host-'+name]||'');
    const lives=require('./hearts.cjs')({
      id:session?id:'guest:'+(stored?.kind==='fox-lives'?stored.id.slice(6):crypto.randomUUID()),
      plan,stored,persist:data=>res.setHeader('Set-Cookie',cookie(name,envelope(data),2592000))
    });
    if(path==='/api/fox-status'&&req.method==='GET')return send(200,{...lives.status(),profileId:id,limit:require("./fox-results.cjs").limitFor(plan)});
    if(req.method!=='POST')return send(405,{});
    if(path==='/api/fox-miss')return send(200,lives.miss());
    if(lives.status().left===0)return send(423,lives.status());
    return require('./fox-room.cjs')(req,send,path.endsWith('/create'),lives);
  }
  if(path==='/api/ziyo-chat'&&['GET','POST'].includes(req.method)){
    if(!session)return send(401,{error:'Avval Google hisobingizga kiring.'});
    if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{});
    return feature.ziyoChat(req,session,send);
  }
  if(path==='/api/weekly-progress'&&['GET','POST'].includes(req.method)){
    if(!session)return send(401,{error:'Google hisobingizga kiring.'});
    if(req.method==='POST'&&(!origin||req.headers.origin!==origin))return send(403,{});
    try{
      const filter=new URLSearchParams({user_sub:'eq.'+session.sub,select:'pack_id,progress'});
      if(req.method==='GET'){
        const rows=await database('exam_weekly_progress?'+filter);
        return send(200,{plans:Object.fromEntries(rows.map(row=>[row.pack_id,row.progress]))});
      }
      let raw='';
      for await(const chunk of req){
        raw+=chunk;
        if(raw.length>2048)return send(413,{error:'Javoblar hajmi katta.'});
      }
      let data;
      try{data=JSON.parse(raw);}catch{return send(400,{error:'Javoblar noto‘g‘ri.'});}
      const {packId,day,answers}=data||{};
      const [{freePacks,dailyQuestions},{weeklySession,completeWeeklySession,practiceDay}]=await Promise.all([
        import('./free-practice.js'),import('./weekly-practice.js')
      ]);
      const pack=freePacks.find(item=>item.packId===packId);
      if(!pack||!Number.isInteger(day)||day<1||day>7||!Array.isArray(answers))return send(400,{error:'Mashq ma’lumotlari noto‘g‘ri.'});
      filter.set('pack_id','eq.'+packId);
      const [row]=await database('exam_weekly_progress?'+filter);
      const plan=row?.progress||{days:[],missed:[]};
      if(plan.days.length!==day-1)return send(409,{error:'Reja boshqa qurilmada yangilangan.'});
      const current=weeklySession(pack,dailyQuestions.find(q=>q.packId===packId),plan);
      if(answers.length!==current.qs.length||!answers.every((answer,index)=>Number.isInteger(answer)&&answer>=0&&answer<current.qs[index].o.length)){
        return send(400,{error:'Barcha savollarga javob bering.'});
      }
      current.answers=answers;
      const score=current.qs.filter((q,index)=>q.a===answers[index]).length;
      const updated=completeWeeklySession(plan,current,score,practiceDay());
      if(!updated)return send(409,{error:'Bugungi mashq saqlangan. Keyingi mashq ertaga ochiladi.'});
      const saved=await rpc('exam_save_weekly_progress',{p_sub:session.sub,p_generation:session.generation,p_pack:packId,p_previous:day-1,p_progress:updated});
      if(!saved)return send(409,{error:'Reja yoki sessiya yangilangan. Rejani qayta oching.'});
      return send(200,{ok:true});
    }catch{return send(503,{error:'Rejani hisobga saqlash xizmati vaqtincha mavjud emas.'});}
  }
  if(orderRoute)return manualOrders(req,path,session,accountRow,session?.email===ownerEmail,origin,send,olmosDb);
  if(path==='/api/admin/accounts' && ['GET','POST'].includes(req.method)){
    if(session?.email!==ownerEmail)return send(403,{});
    try{
      if(req.method==='GET')return send(200,await dbAccounts('?select=user_sub,email,role,first_seen,premium_until,subscription_plan&user_sub=neq.'+encodeURIComponent(session.sub)+'&limit=100'));
      if(!origin||req.headers.origin!==origin)return send(403,{});
      let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)return send(413,{});}
      const {sub,role,premiumDays,plan}=JSON.parse(body);
      if(typeof sub!=='string'||!/^\d{1,40}$/.test(sub)||sub===session.sub)return send(400,{error:'Hisob noto‘g‘ri.'});
      const changes = {};
      if (role !== undefined) {
        if (!['user','admin'].includes(role)) return send(400,{error:'Rol noto‘g‘ri.'});
        changes.role = role;
      }
      if (premiumDays !== undefined) {
        if (!Number.isInteger(premiumDays) || premiumDays < 0 || premiumDays > 365) return send(400,{error:'Kun soni 0–365 bo‘lishi kerak.'});
        if(premiumDays&&!['go','premium'].includes(plan))return send(400,{error:'Go yoki Premium tarifini tanlang.'});
        if(premiumDays)changes.subscription_plan=plan;
        changes.premium_until = premiumDays ? new Date(Date.now() + premiumDays * 86400000).toISOString() : null;
      }
      if (!Object.keys(changes).length) return send(400,{error:'Yangilanish kiritilmadi.'});
      const updated = await dbAccounts('?user_sub=eq.'+encodeURIComponent(sub),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(changes)});
      if (!updated?.length) return send(404,{error:'Hisob topilmadi.'});
      return send(200,{ok:true});
    }catch{return send(503,{error:'Account database unavailable'});}
  }
  if (req.method === 'GET' && path === '/api/challenge/free') return send(200,freeChallenge);
  if (req.method === 'GET' && path === '/api/catalog') return send(200, summary);
  let plan;
  const practiceRead = ['GET','HEAD'].includes(req.method) && (path === '/api/banks' || path === '/api/bank-package' || audioFiles.has(path));
  const practiceWrite = req.method === 'POST' && ['/api/results','/api/evaluate'].includes(path);
  if (practiceRead || practiceWrite) {
    if (practiceWrite && (!origin || req.headers.origin !== origin)) return send(403,{});
    if (!session?.email) return send(401,{error:'Mashqlarni ochish uchun Google hisobiga kiring.'});
    const permissions=permissionsFor(session,accountRow);
    if (!permissions.allowed) return send(403,{error:'Mashqlarni ochish uchun faol Go yoki Premium obunasi kerak.'});
    plan=permissions.plan;
    if(path==='/api/bank-package'){
      const bank=url.searchParams.get('bank');
      const batch=url.searchParams.get('batch');
      if(!bank||!/^\d{1,4}$/.test(batch??''))return send(400,{error:'Paket ma’lumoti noto‘g‘ri.'});
      const questions=questionsFor(bank,Number(batch),plan);
      return questions.length?send(200,{questions}):send(404,{error:'Bu paket ochiq emas.'});
    }
    if (path === '/api/banks') {
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
      return res.end(req.method === 'HEAD' ? undefined : practiceBanks[plan]);
    }
    if (audioFiles.has(path)) {
      if(!canPlayAudio(path,plan))return send(403,{error:'Bu audio Premium tarifida mavjud.'});
      const audio = audioFiles.get(path);
      const headers = {'Content-Type':'audio/mpeg','Cache-Control':'private, no-store','Accept-Ranges':'bytes'};
      const range = req.headers.range;
      if (!range) {
        res.writeHead(200,{...headers,'Content-Length':audio.length});
        return res.end(req.method === 'HEAD' ? undefined : audio);
      }
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      const start = match?.[1] ? Number(match[1]) : Math.max(0,audio.length - Number(match?.[2]));
      const end = !match?.[1] || !match[2] ? audio.length - 1 : Math.min(audio.length - 1,Number(match[2]));
      if (!match || (!match[1] && !match[2]) || start > end) {
        res.writeHead(416,{...headers,'Content-Range':'bytes */'+audio.length});
        return res.end();
      }
      res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+audio.length,'Content-Length':end-start+1});
      return res.end(req.method === 'HEAD' ? undefined : audio.subarray(start,end+1));
    }
  }
  if (['GET','HEAD'].includes(req.method) && photos.has(path)) {
    const photo=photos.get(path);
    res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'public, max-age=86400','Content-Length':photo.length});
    return res.end(req.method==='HEAD'?undefined:photo);
  }
  if (path === '/banks.js') return send(404,{});
  if ((path==='/api/certificates' && req.method==='GET') || (path==='/api/certificates/verify' && req.method==='POST') || (path==='/api/results' && ['GET','POST'].includes(req.method)) || (path==='/api/evaluate' && req.method==='POST')) {
    if (req.method==='POST' && (!origin || req.headers.origin!==origin)) return send(403,{});
    return feature(req,path,session,send,plan);
  }
  const file=Object.hasOwn(files,path)?files[path]:null;
  if(!file||!['GET','HEAD'].includes(req.method))return send(404,{});
  return serveCached(req,res,assetBody(path,file),file.type,true,
    revisions.has(path) && url.search==='?rev='+revisions.get(path));
}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>{announceFeed().catch(err=>console.warn('ExamWebSub error',err.name))});
