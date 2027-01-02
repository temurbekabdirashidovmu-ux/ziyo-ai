'use strict'
const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8').trim().replaceAll('\r', '')
const escape = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const catalog = '/darslar'
const exam = '/testlar/milliy-sertifikat-ona-tili'
const link = (href, label) => `<a href="${href}">${escape(label)}</a>`
const lessons = read('darslar.txt').split(/\n\n+/).map(block => {
  const [header, intro, rule, example, task, ...questions] = block.split('\n')
  const [slug, group, title] = header.split('|')
  const solution=questions[0]?.startsWith('=> ')?questions.shift().slice(3):''
  return {url:'/maqolalar/'+slug, group, title, intro, rule, example, task, solution, questions}
})
const questionCount = lessons.reduce((sum,lesson)=>sum+lesson.questions.length,0)
const catalogTitle = lessons.length+' ta qisqa dars va '+questionCount+' ta izohli savol'
const menu = link(catalog, catalogTitle) + ' · ' + link(exam, 'Milliy sertifikat mashqlari')
const variants = [
  ['taassurot','oltin qo‘llar','«Kitoblarimizni» so‘zidagi egalik','Qaysi so‘z yasama ot','«Aziza yangi daftar','«U bir oz kutdi','«Agar vaqt topsam','«Yulduzlar marvariddek','«Shum bola» muallifi','«Zebo kutubxonaga'],
  ['mas’uliyat','Qaysi juftlik shakldosh','«Uchovlon»','Qaysi sifat yasama','«Murod ukasiga','«U shoshildi','Qaysi gapda kirish so‘z','«Bir kuldim','«O‘tkan kunlar» muallifi','«Avval yer yumshatildi']
]
const bank = read('uzbek-certificate.txt').split('\n').filter(line => line.includes('|'))
// Reuse the reviewed practice bank, with a fallback if a prompt is reworded.
const selected = new Set()
const tests = variants.map(keys => keys.map(key => {
  const row = bank.find(line => line.includes(key) && !selected.has(line)) ||
    bank.find(line => !selected.has(line) && line.split('|').length === 6)
  selected.add(row)
  return row
}))
function filterLessons(){
  const box=document.getElementById('find-lesson')
  const status=document.getElementById('matches')
  const sections=Array.from(document.querySelectorAll('[data-group]'))
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[‘’ʻʼ`'“”«»]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  function update(){
    const tokens=normalize(box.value).split(' ').filter(Boolean)
    let count=0
    for(const section of sections){
      let matches=0
      const group=section.querySelector('h2').textContent
      for(const li of section.querySelectorAll('li')){
        const label=normalize(group+' '+li.textContent+' '+li.dataset.slug)
        li.hidden=!tokens.every(t=>label.includes(t))
        if(!li.hidden)matches++
      }
      section.hidden=!matches
      count+=matches
    }
    document.getElementById('subjects').hidden=!!tokens.length
    document.getElementById('certificate').hidden=!!tokens.length
    status.textContent=!tokens.length?'':count?count+' ta dars topildi.':'Dars topilmadi. Masalan, «foiz» yoki «kelishik» deb qidiring.'
  }
  box.parentElement.hidden=false
  box.addEventListener('input',update)
  box.addEventListener('keydown',event=>{if(event.key==='Escape'){box.value='';update()}})
  update()
}
const css = `
*{box-sizing:border-box}html{color-scheme:light;scroll-padding:18px}
body{margin:0;background:#f5f6ff;color:#1d2549;font:17px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
main,header,footer{width:min(92%,760px);margin:auto}
header,footer{display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;padding:23px 0}
footer{margin:22px auto;border-top:1px solid #d5daee}
a{color:#4930ae;text-underline-offset:4px;font-weight:650}
header a:first-child{display:inline-flex;align-items:center;gap:9px;color:#242655;text-decoration:none;margin-right:auto}
header img{border-radius:9px}h1,h2,h3{line-height:1.18;letter-spacing:-.025em;text-wrap:balance}
h1{font-size:clamp(1.7rem,5.6vw,2.65rem);margin:14px 0}h2{font-size:1.34rem;margin:30px 0 12px}p{margin:12px 0}
.hero{padding:clamp(18px,4vw,32px);border-radius:24px;background:linear-gradient(120deg,#312171,#5037b7);color:white}
.hero a,.hero small{color:#ffdf99}.hero p{margin-bottom:0;color:#f2efff}
.card,fieldset,.result{background:white;padding:clamp(14px,4vw,25px);margin:16px 0;border:1px solid #dedff2;border-radius:18px;min-width:0}
.card h2{margin-top:0}.card p:last-child{margin-bottom:0}.example{border-left:5px solid #08766a}
.kicker{font-size:.82rem;font-weight:750;color:#086e5d;letter-spacing:.045em;text-transform:uppercase}
.subjects{display:flex;flex-wrap:wrap;gap:9px;margin:18px 0}
.subjects a{padding:9px 14px;border-radius:24px;border:1px solid currentColor;text-decoration:none;font-size:.9rem}
.subjects a:hover{text-decoration:underline}
.subjects[hidden]{display:none}
#find-lesson{width:100%;height:48px;padding:10px 14px;font:inherit;border-radius:13px;border:1px solid currentColor;background:transparent;color:inherit}
#find-lesson::placeholder{color:inherit;opacity:.74}
#matches:empty{display:none}
.solution{border:1px solid currentColor;border-radius:14px;padding:0 16px}
.solution summary{padding:13px 0;line-height:1.35}
.solution[open] summary{border-bottom:1px solid currentColor}
.lessonTrail{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:.92rem;margin:0 0 16px}
.lessonTrail a{padding:4px 0}
.list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.list a{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:14px 18px;border:1px solid #dcdef2;border-radius:14px;background:white;text-decoration:none}
.list a:after{content:'→';font-size:1.25rem}.list a:hover,label:hover{background:#efedff}
legend{float:left;width:100%;font-weight:700;line-height:1.4;margin-bottom:14px;padding:0}legend+*{clear:both}
label{cursor:pointer;display:flex;align-items:baseline;gap:10px;padding:11px;border:1px solid #d7daea;border-radius:12px;margin:7px 0}
input{accent-color:#5439bd;flex:none;width:17px;height:17px;margin:0;align-self:center}
label:has(:checked){background:#f0edff;border-color:#6147cc}
button[hidden]{display:none}button,.cta{display:inline-block;cursor:pointer;background:#5033b6;color:white;font:inherit;font-weight:700;padding:12px 20px;border-radius:13px;border:0;text-decoration:none}
button:hover,.cta:hover{background:#342375}:focus-visible{outline:3px solid #dc7520;outline-offset:4px}
label.right{background:#e1fbef;border-color:#178461}label.wrong{background:#fff0ee;border-color:#c34e36}
details{margin-top:12px}summary{cursor:pointer;color:#48359c;font-weight:700}.result{border:2px solid #5033b6}.result h2{margin-top:0}
.bad{color:#a03225}.ok{color:#006451}.muted{color:#515879;font-size:.93rem}
@media print{header,footer,button,.cta{display:none}.hero,.hero p,.hero a{color:#17172f;background:white}fieldset,.card{break-inside:avoid}}
`
function gradeQuiz(){
  const form=document.querySelector('form')
  const result=document.getElementById('result')
  const items=Array.from(form.querySelectorAll('fieldset'))
  const action=form.querySelector('button')
  const meter=form.querySelector('output')
  const update=()=>{meter.textContent=items.filter(f=>f.querySelector(':checked')).length+' / '+items.length+' ta javob belgilandi'}
  form.addEventListener('change',update)
  update()
  form.addEventListener('submit',event=>{
    event.preventDefault()
    if(!result.hidden || !form.reportValidity())return
    let score=0
    const missed=[]
    items.forEach((field,index)=>{
      const chosen=field.querySelector(':checked')
      const answer=field.querySelector('[data-answer]')
      const ok=answer===chosen
      if(ok)score++
      else missed.push(index+1)
      field.querySelectorAll('input').forEach(el=>el.disabled=true)
      answer.parentElement.classList.add('right')
      if(!ok)chosen.parentElement.classList.add('wrong')
      const note=field.querySelector('summary')
      note.textContent=ok?'To‘g‘ri. Izohni o‘qing.':'Xato. To‘g‘ri javobni ko‘ring.'
      note.className=ok?'ok':'bad'
      field.querySelector('details').open=true
    })
    action.hidden=true
    result.querySelector('h2').textContent='Natija · '+score+' / '+items.length+' ('+Math.round(100*score/items.length)+'%)'
    const review=result.querySelector('p')
    review.textContent=missed.length?'Xatolarni ko‘rib chiqing. ':'Barcha javoblar to‘g‘ri!'
    for(const n of missed){
      const a=document.createElement('a')
      a.href='#q'+n
      a.textContent=n+'-savol'
      review.append(a,' ')
    }
    result.hidden=false
    result.focus()
  })
  result.querySelector('button').onclick=()=>{
    form.reset()
    for(const el of form.querySelectorAll('input'))el.disabled=false
    for(const label of form.querySelectorAll('label'))label.className=''
    for(const detail of form.querySelectorAll('details')){
      detail.open=false
      detail.querySelector('summary').textContent='Javob va izoh'
      detail.querySelector('summary').className=''
    }
    result.hidden=true
    action.hidden=false
    update()
    form.querySelector('input').focus()
  }
}
function quiz(rows,seed){
  const fields=rows.map((row,i)=>{
    const [q,answer,...other]=row.split('|')
    const why=other.pop()
    const choices=other.slice()
    choices.splice((seed+i*5+Math.floor(i/3))%(other.length+1),0,answer)
    return `<fieldset id="q${i+1}"><legend>${i+1}. ${escape(q)}</legend>
    ${choices.map((v,j)=>`<label><input type="radio" name="q${i}" value="${j}" required ${v===answer?'data-answer':''}>${escape(v)}</label>`).join('')}
    <details><summary>Javob va izoh</summary><p><b>${escape(answer)}</b></p><p>${escape(why)}</p></details></fieldset>`
  }).join('')
  return `<form autocomplete="off">${fields}<p class="muted"><output></output></p><button type="submit">Javoblarni tekshirish</button></form>
  <section class="result" id="result" tabindex="-1" hidden><h2></h2><p></p><button type="button">Qayta yechish</button></section>
  <script>(${gradeQuiz.toString()})()</script>`
}
const list=rows=>'<ul class="list">'+rows.map(r=>'<li data-slug="'+r.url.split('/').pop()+'">'+link(r.url,r.title)+'</li>').join('')+'</ul>'
function related(group){
  const rows=lessons.filter(r=>r.group===group)
  return '<section><h2>Mavzuni davom ettiring</h2>'+list(rows)+(group==='ona-tili'?'<p>'+link(exam,'Milliy sertifikat uchun ikki variant')+'</p>':'')+'</section>'
}
function build(base,sections,subjects=[]){
  const out=new Map()
  function page(url,title,description,category,content,article=false){
    const addr=base+url
    const ld={'@context':'https://schema.org','@type':article?'Article':'WebPage',name:title,description,url:addr,inLanguage:'uz'}
    if(article)Object.assign(ld,{headline:title,author:{'@type':'Organization',name:'Exam AI Temur',url:base+'/'}})
    out.set(url,Buffer.from(`<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escape(title)} | Exam AI Temur</title><link rel="canonical" href="${addr}"><meta name="description" content="${escape(description)}">
    <meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${addr}"><meta property="og:type" content="${article?'article':'website'}">
    <script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script><style>${css}</style></head>
    <body><header><a href="/"><img width="34" height="34" alt="" src="/icons/icon-192.png">Exam AI Temur</a>${link(catalog,'Darslar')} ${link(exam,'Sinov testi')}</header>
    <main><section class="hero"><small>${category}</small><h1>${escape(title)}</h1><p>${escape(description)}</p></section>${content}</main>
    <footer>${link('/','Bosh sahifa')} ${link(catalog,'Barcha darslar')} ${link('/privacy','Maxfiylik')}</footer></body></html>`))
  }
  const groups=Object.entries(sections)
  for(const {key,title,description,tip,demo,article,rows} of subjects){
    const group=sections[key]
    const examples=rows.map(([question,answer],i)=>
      `<section class="card"><h2>${i+1}. ${escape(question)}</h2>
       <details${article&&i===0?' open':''}><summary>Javob va izoh</summary><p>${escape(answer)}</p></details></section>`).join('')
    const browse=groups.filter(([id])=>id!==key).map(([,s])=>link(s.url,s.name)).join('')
    page(group.url,title,description,link(catalog,'Darslar')+' · 3 ta izohli mashq',
      `<article><section class="card example"><h2>Qanday yechiladi?</h2><p>${escape(tip)}</p></section>
       ${examples}</article>${related(key)}
       <a class="cta" href="/?demo=${demo}">${article?'Ingliz tili testini boshlash':'Bepul testni boshlash'} →</a>
       <h2>Boshqa yo‘nalishlar</h2><nav class="subjects" aria-label="Boshqa yo‘nalishlar">${browse}</nav>`,true)
  }
  const search=`<div hidden><h2 id="search-heading">Darsni qidiring</h2><input id="find-lesson" type="search" aria-labelledby="search-heading" placeholder="Masalan, foiz yoki IELTS"><p id="matches" role="status"></p></div>`
  const directory=groups.map(([key,s])=>`<section data-group id="${key}"><h2>${link(s.url,s.name)}</h2>${list(lessons.filter(r=>r.group===key))}</section>`).join('')
  const jumps='<nav id="subjects" class="subjects" aria-label="Fanni tanlang">'+groups.map(([key,s])=>link('#'+key,s.name)).join('')+'</nav>'
  page(catalog,catalogTitle,'Ona tili, matematika, ingliz va nemis tili, mantiq, IELTS, CEFR va Multilevel bo‘yicha bepul darslar. Har bir darsda misol, mustaqil mashq va namunaviy yechim bor.','Mustaqil tayyorgarlik',
    search+jumps+`<div id="certificate" class="card"><span class="kicker">Ona tili va adabiyot</span><h2>Milliy sertifikatga tayyorgarlik</h2><p>Ikki variant, har birida 10 ta savol. Xatolaringiz izoh bilan ko‘rsatiladi.</p><a class="cta" href="${exam}">1-variant →</a> <a class="cta" href="${exam}-2">2-variant →</a></div>`+directory+`<script>(${filterLessons.toString()})()</script>`)
  lessons.forEach((r,i)=>{
    const parent=sections[r.group]
    const next=lessons.filter(l=>l!==r&&l.group===r.group)
    const follow=next.length?list(next):'<p>'+link(parent.url,parent.name+' bo‘yicha yana ikki mashq')+'</p>'
    page(r.url,r.title,r.intro,link(parent.url,parent.name)+' · Mustaqil dars',
    `<nav class="lessonTrail" aria-label="Darslar bo‘limi">${link(catalog+'#'+r.group,parent.name+' darslari')} ${link('#mustaqil','Mustaqil mashq')} ${link('#sinov','Testni yechish')}</nav>
    <article><section class="card"><h2>Yechish usuli</h2><p>${escape(r.rule)}</p></section>
    <section class="card example"><span class="kicker">Ishlangan misol</span><p>${escape(r.example)}</p></section>
    <h2 id="mustaqil">Mustaqil mashq</h2><p>${escape(r.task)}</p>
    ${r.solution?'<details class="solution"><summary>Namunaviy yechimni ko‘rish</summary><p>'+escape(r.solution)+'</p></details>':''}</article>
    <h2 id="sinov">O‘zingizni sinang · ${r.questions.length} ta savol</h2>${quiz(r.questions,i)}
    <h2>Keyingi mashq</h2>${follow}${r.group==='ona-tili'?'<p>'+link(exam,'Milliy sertifikat sinovini yechish')+'</p>':''}`,true)
  })
  tests.forEach((rows,i)=>{
    const other=i?exam:exam+'-2'
    page(i?exam+'-2':exam,'Ona tili va adabiyot milliy sertifikat mashqi · '+(i+1)+'-variant',
      i?'Imlo, so‘z yasalishi, gap bo‘laklari, tinish belgilari va badiiy matn bo‘yicha 10 ta izohli savol.':'Imlo, egalik, gap tahlili, she’riy san’atlar va matnni tushunish bo‘yicha 10 ta izohli savol.',
      'Mustaqil sinov · Exam AI Temur',
      `<p class="muted">Bu norasmiy mashq. Har bir to‘g‘ri javob 1 ball. Natija rasmiy sertifikat balini anglatmaydi.</p>
      <p>${link(other,(i?1:2)+'-variantga o‘tish →')}</p>${quiz(rows,5+i*2)}<p>${link(other,'Boshqa variantni yechish →')}</p>${related('ona-tili')}`)
  })
  return out
}
module.exports={build,related,menu,lessons,tests,catalogTitle,questionCount}
