;(()=>{
 const cdn='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
 let ready,ctx,source,current,sequence=0,pendingGreeting
 const hint=t=>{for(const b of document.querySelectorAll('[data-voice-status]'))b.textContent=t}
 async function setup(){
 const [ort,frontend]=await Promise.all([import(cdn+'ort.wasm.min.mjs'),import('/voice/frontend.mjs')])
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths=cdn
 const model=await ort.InferenceSession.create('/voice/model.onnx',{executionProviders:['wasm']})
 return {ort,frontend,model}
 }
 function stop(){
 sequence++;current=null;pendingGreeting?.abort();pendingGreeting=null
 hint('')
 if(source){try{source.stop()}catch{}source=null}
 window.speechSynthesis?.cancel()
 document.querySelectorAll('.talking').forEach(el=>el.classList.remove('talking'))
 }
 function native(text,m,lang,guide){
 if(!window.speechSynthesis){hint('Ovoz bu brauzerda mavjud emas.');return}
 const l=new SpeechSynthesisUtterance(text)
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2)))
 const v=guide&&voices.length?voices[guide%voices.length]:voices.find(v=>/Madina|Sardor|Natural|Neural/i.test(v.name))||voices[0]
 if(v)l.voice=v
 l.lang=lang;l.rate=.91+(guide%4)*.025;l.pitch=1+([0,.1,-.09,.05][guide%4])
 l.onstart=()=>m?.classList.add('talking')
 l.onend=()=>m?.classList.remove('talking')
 l.onerror=()=>{l.onend();if(m?.isConnected&&l===current)hint('Ovoz ishlamadi. Qurilma tilini tekshiring.')}
 current=l
 hint('Qurilma ovozi')
 speechSynthesis.speak(l)
 }
 const unlock=()=>{if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}
 for(const event of ['pointerdown','touchend','click','keydown'])document.addEventListener(event,unlock,true)
 async function speak(text,guide=0,lang='uz-UZ'){
 stop()
 const id=sequence,m=document.querySelector('#wdGuide, #wdChat .wdBubble:not(.wdMine):last-child')||document.querySelector('main .fox')
 if(lang!=='uz-UZ')return native(text,m,lang,guide)
 text=text.replace(/\bXP\b/g,'tajriba balli').replace(/−/g,' minus ').replace(/×/g,' karra ').replace(/÷/g,' bo‘lingan ').replace(/→/g,', ').replace(/\bFox\b/g,'Foks')
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended')hint('Ovoz uchun ekranga teging')
 await ctx.resume()
 if(sequence!==id)return
 hint('Ovoz tayyorlanmoqda…')
 ready??=setup()
 const {ort,frontend,model}=await ready
 const scalar=x=>new ort.Tensor('float32',Float32Array.of(x),[1])
 const long=(x,dims)=>new ort.Tensor('int64',BigInt64Array.from(x,BigInt),dims)
 for(const sentence of frontend.splitSentences(text)){
 if(sequence!==id)return
 const input=frontend.phonemize(sentence)
 if(!input.ids.length)continue
 if(input.ids.length>512)throw Error()
 const dims=[1,input.ids.length]
 const out=await model.run({tokens:long(input.ids,dims),stress:long(input.stress,dims),voice:long([0],[1]),speed:scalar(.98+(guide%4)*.022),pitch_shift:scalar([.02,.105,-.09,.07][guide%4]),pitch_range:scalar(1.03+(guide%3)*.05)})
 if(sequence!==id)return
 const pcm=out.audio.data,buffer=ctx.createBuffer(1,pcm.length,24000)
 buffer.copyToChannel(pcm,0)
 source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination)
 hint('Ovoz TTS · o‘zbekcha');m?.classList.add('talking')
 await new Promise(resolve=>{source.onended=resolve;source.start()})
 }
 if(sequence===id){m?.classList.remove('talking');source=null}
 }catch{if(id===sequence){ready=null;native(text,m,lang,guide)}}
 }
 // Avoid fetching the neural voice and WASM runtime just to show the home page.
 function greet(text){
  stop()
  if(window.speechSynthesis?.getVoices().some(v=>/^uz(-|$)/i.test(v.lang))){
   native(text,document.querySelector('main .fox'),'uz-UZ',0)
   return
  }
  const controller=pendingGreeting=new AbortController()
  const play=e=>{
   if(!e.isTrusted)return
   controller.abort()
   pendingGreeting=null
   hint('')
   if(document.hidden||!document.querySelector('#welcome')||e.target?.closest?.('button,a,input,select,summary,textarea,[role="button"]'))return
   speak(text)
  }
  hint('Ovoz uchun ekranga teging')
  for(const event of ['click','keydown'])document.addEventListener(event,play,{capture:true,signal:controller.signal})
 }
 window.foxSpeech={speak,stop,greet}
})()
