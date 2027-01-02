const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const f=require('./atlas-bank.js')
for(let c=0;c<5;c++){
 let questions=new Set()
 for(let i=0;i<1200;i++){
 const q=f(c,i)
 assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4)
 assert.ok(q.choices.includes(q.a)&&q.why&&!JSON.stringify(q).includes('undefined'))
 const a=2+Math.floor(i/5)%20,b=2+Math.floor(i/100)
 if(c===2)assert.equal(+q.a,[a*b+b,a,20*a*b*5/100,2*a+2*b,a*(a-b)][i%5])
 if(c===4)assert.equal(+q.a,[a+b*4,a+1+b,a*b,(a+b)%24,2*(a+b)+b][i%5])
 if(c===3)assert.equal(q.topic,['Qaratqich','Tushum','Jo‘nalish','O‘rin-payt','Chiqish'][i%5])
 questions.add(q.q)
 }
 assert.equal(questions.size,1200)
}
const {weekStart,validEndpoint,handler}=require('./atlas-server.cjs')
assert.equal(new Date(weekStart(Date.parse('2026-12-20T19:00:00Z'))).toISOString(),'2026-12-20T19:00:00.000Z')
assert(!validEndpoint('https://other.example.com/'))
const courseData=require('./fox-data.cjs')
assert.equal(courseData.flatMap(c=>c.units.flatMap(x=>x.rows)).length,300)
const elements=new Map(),storage=new Map()
function fake(){return {setAttribute(){},addEventListener(){},focus(){},scrollIntoView(){},append(...v){this.children.push(...v)},children:[],classList:{add(){}},style:{},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){},isConnected:true}}
let env={navigator:{onLine:true},window:{addEventListener(){}},document:{getElementById(id){return elements.get("#"+id)||null},createElement:fake,head:fake(),querySelector(q){if(!elements.has(q))elements.set(q,fake());return elements.get(q)},addEventListener(){},body:{classList:{toggle(){}}}},setInterval(){},clearInterval(){},queueMicrotask(){},setTimeout(){},scrollTo(){},localStorage:{setItem(k,v){storage.set(k,v)},getItem(k){return storage.get(k)||null}},console,assert}
const ctx=vm.createContext(env)
for(const p of ['fox-data.cjs','atlas-bank.js','atlas.js','fox.js'])vm.runInContext(fs.readFileSync(p,'utf8').replace(/refreshLife\(true\)\s*$/,''),ctx)
vm.runInContext(`
life={plan:'free',left:3};identity='guest';started=true;party=()=>{};beep=()=>{};paint=()=>{};save();Atlas.hub();Atlas.map();Atlas.awards();Atlas.stories();Atlas.pronounce();Atlas.dialog();Atlas.cancel()
for(let cc=0;cc<5;cc++){
 p.c=cc;course=courses[cc];Atlas.begin(1)
 for(let j=0;j<10;j++){
 const box=$('#axoptions');assert.equal(box.children.length,4);box.children[0].onclick();box.children=[];Atlas.ask()
 }
 assert(main.innerHTML.includes('Natija'))
}
`,ctx)
handler({session:{sub:'x'},req:{method:'POST',async *[Symbol.asyncIterator](){yield JSON.stringify({slot:1,codes:[],action:'league'})}},limit:2,sign:()=> '1234567890123456',database:async()=>[{user_sub:'x',bank:'Fox 1 · a',created_at:new Date().toISOString(),score:5}],send:(s,t)=>({s,t})}).then(({s,t})=>{assert.equal(s,200);assert.equal(t.stats[0][0],5);console.log('PASS 6000 exercises, 300 core, 5 diagnostic flows, week rollover, guest UI, league mock')})

// Initial visit: no neural model, even where autoplay is allowed.
{
 const calls=[],events={}
 const synth={getVoices:()=>[],speak:s=>calls.push(s.lang),cancel(){}}
 const host={AbortController,SpeechSynthesisUtterance:class{},speechSynthesis:synth,
 window:{speechSynthesis:synth,AudioContext:class{constructor(){calls.push('audio')}resume(){return new Promise(()=>{})}}},
 document:{addEventListener(k,fn,o){if(o?.signal)events[k]={fn,signal:o.signal}},querySelectorAll:()=>[],querySelector:()=>null}}
 vm.runInNewContext(fs.readFileSync('voice.js','utf8'),host)
 const voice=host.window.foxSpeech
 voice.greet('Salom')
 assert.deepEqual(calls,[])
 voice.stop()
 assert.ok(events.click.signal.aborted)
 host.document.querySelector=q=>q==='#welcome'?{}:null
 voice.greet('Salom')
 events.click.fn({isTrusted:true,target:{closest:()=>true}})
 assert.deepEqual(calls,[])
 voice.greet('Salom')
 events.click.fn({isTrusted:true,target:{closest:()=>false}})
 assert.deepEqual(calls,['audio'])
 synth.getVoices=()=>[{lang:'uz-UZ',name:'Uzbek'}]
 voice.greet('Salom')
 assert.deepEqual(calls,['audio','uz-UZ'])
 console.log('PASS lightweight greeting, mute, controls, first interaction and native Uzbek')
}

// Run the actual daily selector without adding a public test API.
{
 const source=fs.readFileSync('atlas.js','utf8').replace('return {focusPanel,focusPlan,hub','return {dailyQueue,focusPanel,focusPlan,hub')
 const {dailyQueue}=vm.runInNewContext(source+'\nAtlas',{atlasBank:f,window:{addEventListener(){}},document:{addEventListener(){}}})
 for(let c=0;c<5;c++)for(const day of [20630,20631,20637])for(let weak=-1;weak<5;weak++){
  const state={seen:[],due:weak<0?[]:[weak],recent:weak<0?[]:[{t:weak,good:false}]}
  const ids=dailyQueue(c,day,[],state)
  assert.equal(ids.length,30)
  assert.equal(new Set(ids.map(i=>f(c,i).q)).size,30)
  for(let t=0;t<5;t++){
   const n=ids.filter(i=>i%5===t).length
   assert(weak<0?n===6:t===weak?n>6:n>=4)
  }
  if(weak>=0)assert(ids.includes(weak))
  if(c<2)assert.equal(new Set(ids.map(i=>f(c,i).t+'|'+f(c,i).why.split(' — ')[0])).size,30)
  assert.deepEqual(dailyQueue(c,day,ids.slice(0,15).map(i=>[i,f(c,i).a]),state),ids)
 }
 console.log('PASS adaptive selection, balance, vocabulary and resume')
}
async function checkBoards(){
 const {results}=require('./fox-results.cjs')
 const bank='Fox 1 · '+courseData[0].name+' · 1'
 for(const period of ['day','week']){
  let from
  const response=await results({board:true,req:{method:'GET',url:'/api/fox-board?period='+period},session:{sub:'a'},plan:'free',
   database:async path=>{
    from=new Date(new URL(path,'https://example.org').searchParams.get('created_at').slice(4))
    return [['a',4],['a',6],['b',6],['c',2]].map(([user_sub,score])=>({bank,user_sub,score}))
   },sign:value=>require('node:crypto').createHash('sha256').update(value).digest('hex'),send:(status,body)=>({status,body})})
  assert.equal(response.status,200)
  assert.equal(from.getTime(),period==='week'?weekStart(Date.now()):Math.floor((Date.now()+18000000)/86400000)*86400000-18000000)
  assert.deepEqual(response.body.list.map(x=>[x.rank,x.score]),[[1,6],[1,6],[3,2]])
  assert.equal(response.body.positions[0].score,6)
  assert.equal(response.body.positions[1],null)
  assert(!JSON.stringify(response.body).includes('user_sub'))
 }
 console.log('PASS daily and weekly ranking, best lesson scores, ties and own place')
}
checkBoards().catch(err=>{console.error(err);process.exitCode=1})
