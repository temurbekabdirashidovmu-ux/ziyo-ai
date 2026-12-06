const {readFileSync}=require('node:fs');
const {join}=require('node:path');

const rows=name=>readFileSync(join(__dirname,name),'utf8').trim().split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>line.split('|'));
const vocab=[...rows('language-practice.txt'),...rows('vocabulary-extra.txt')];
const clues=rows('vocabulary-contexts.txt');
const events=rows('history-events.txt').map(([year,event])=>[Number(year),event]);
const literature=rows('literary-extracts.txt');
const devices=rows('literary-devices.txt');
const scenarios=rows('exam-scenarios.txt');

function question(q, answer, distractors, why, seed) {
  const o=distractors.map(String);
  const a=((seed*19)^(seed>>>2))&3;
  o.splice(a,0,String(answer));
  if(o.length!==4||new Set(o).size!==4)throw Error('Invalid options: '+q);
  return {q,o,a,why};
}
function rotate(index,step,length=30) {
  return (index+step+length)%length;
}
const languageBanks=[
 ['Ingliz','IELTS / CEFR English'],
 ['Nemis','Goethe / CEFR German'],
 ['Ispan','Spanish CEFR'],
 ['Fransuz','French CEFR'],
 ['Xitoy','Mandarin CEFR'],
 ['Arab','Arabic CEFR'],
 ['Hind','Hindi CEFR'],
 ['Rus','Russian CEFR'],
 ['Turk','Turkish CEFR'],
 ['O‘zbek','Uzbek CEFR']
];

function vocabItem(index,column,mode,pack,slot){
  const target=vocab[index];
  const clue=clues[index][column===9?0:1];
  const base=column===9?0:9;
  const set=[1,7,13].map(step=>rotate(index,step+mode));
  const next=rotate(index,11);
  const why=target[column]+' — '+target[base]+'. '+clue;
  const seed=pack*5+slot+column;
  if(mode===0)return question(clue+' Vaziyatga mos so‘zni toping.',target[column],set.map(j=>vocab[j][column]),why,seed);
  if(mode===1)return question('«'+target[column]+'» so‘zi qaysi vaziyatga mos?',clue,set.map(j=>clues[j][column===9?0:1]),why,seed);
  if(mode===2)return question(clue+' Bu yerda nazarda tutilgan tushunchani aniqlang.',target[base],set.map(j=>vocab[j][base]),why,seed);
  if(mode===3){
    const other=vocab[next];
    return question('«'+target[column]+'» va «'+other[column]+'» tarjimalari to‘g‘ri tartibda berilgan juftlikni tanlang.',
      target[base]+' / '+other[base],[other[base]+' / '+target[base],target[base]+' / '+vocab[set[0]][base],vocab[set[1]][base]+' / '+other[base]],why+' '+other[column]+' — '+other[base]+'.',seed);
  }
  const wrong=set.map(j=>'«'+target[column]+'» — '+vocab[j][base]);
  return question('E’lon tarjimasini tekshiring. '+clue,'«'+target[column]+'» — '+target[base],wrong,why,seed);
}
function vocabularyPacks(column,context){
  return Array.from({length:30},(_,pack)=>({
    title:(context?'Til amaliyoti':'Lug‘at va kontekst')+' · '+(pack+1)+'-variant',
    questions:Array.from({length:5},(_,slot)=>{
      const mode=(slot+(context?2:0))%5;
      const index=rotate(pack,slot*(context?7:11));
      return vocabItem(index,column,mode,pack,slot);
    })
  }));
}

function englishPacks(isAudio){
  return scenarios.map(([name,topic,oldRoom,room,reason],index)=>{
    const oldHour=9+index%3;
    const hour=oldHour+1+index%2;
    const minutes=15+index%3*5;
    const capacity=16+index;
    const topicLabel=topic.charAt(0).toUpperCase()+topic.slice(1);
    const text=isAudio
      ? 'This is a message from '+name+' about '+topic+'. We had planned to use '+oldRoom+', but '+reason+'. Please go to '+room+' instead. The session now starts at '+hour+' rather than '+oldHour+'. Arrive '+minutes+' minutes early. We have '+capacity+' places, so book in advance.'
      : topicLabel+' at '+name+' was first advertised for '+oldHour+':00 in '+oldRoom+'. Because '+reason+', it will take place in '+room+' at '+hour+':00. Participants should arrive '+minutes+' minutes early to sign in. The organisers have set a limit of '+capacity+' places and ask everyone to book beforehand. The new arrangements apply only to this session.';
    const otherRooms=['the reception desk','the outdoor stage','the town centre'];
    const qs=[
      ['Where should participants go?',room,[oldRoom,...otherRooms.slice(0,2)],'The updated venue is '+room+'.'],
      ['What is the new start time?',hour+':00',[oldHour+':00',(hour+1)+':00',(hour+2)+':00'],'The original time was replaced by '+hour+':00.'],
      ['Why was the arrangement changed?',reason,['the session was cancelled','no one booked a place','the organiser moved to another town'],'The reason given is that '+reason+'.'],
      ['How many minutes before the start should participants arrive?',minutes,[minutes-5,minutes+5,minutes+10],'Participants should arrive '+minutes+' minutes early.'],
      ['What should participants do before the session?', 'Book a place in advance',['Bring their own projector','Call after the session','Wait at the original venue'],'There are only '+capacity+' places, so advance booking is required.']
    ];
    const questions=qs.map(([q,a,o,why],slot)=>question(q,a,o,why,index*5+slot));
    return {title:name+' · '+topicLabel,questions,...(isAudio?{script:text,audio:'/audio/listening-'+(index+4)+'.mp3'}:{passage:text})};
  });
}
function historyPacks(){
  return events.map((_,index)=>{
    const entries=[0,1,2,3,4].map(step=>events[rotate(index,step)]).sort((a,b)=>a[0]-b[0]);
    const [first,second,middle,fourth,last]=entries;
    const passage=[middle,first,last,second,fourth].map(([year,event])=>year+' — '+event).join('\n');
    const gap=last[0]-first[0];
    return {
      title:'Tarixiy xronologiya · '+(index+1)+'-variant',passage,
      questions:[
        question('Qaysi voqea qolganlardan oldin sodir bo‘lgan?',first[1],[second[1],fourth[1],last[1]],'Eng kichik sana — '+first[0]+'.',index*5),
        question('Qaysi hodisa xronologik tartibda uchinchi?',middle[1],[second[1],fourth[1],last[1]],'Sanalarni tartiblaganda uchinchi sana '+middle[0]+' bo‘ladi.',index*5+1),
        question('Eng erta va eng kech voqealar o‘rtasida necha yil bor?',gap,[gap-1,gap+1,gap+2],last[0]+' − '+first[0]+' = '+gap+'.',index*5+2),
        question('Qaysi voqea '+middle[0]+'-yildan so‘ng, lekin '+last[0]+'-yildan oldin sodir bo‘lgan?',fourth[1],[first[1],second[1],last[1]],'Shu oraliqdagi sana — '+fourth[0]+'.',index*5+3),
        question('Qaysi juftlikda voqealar vaqt bo‘yicha to‘g‘ri tartibda berilgan?',first[1]+' → '+last[1],[last[1]+' → '+middle[1],fourth[1]+' → '+first[1],middle[1]+' → '+second[1]],'To‘g‘ri juftlikda '+first[0]+'-yildagi voqeadan keyin '+last[0]+'-yildagi voqea keladi.',index*5+4)
      ]
    };
  });
}
function literaturePacks(){
  const terms=['tashbeh','tazod','jonlantirish','mubolag‘a'];
  const explanations={tashbeh:'Tasvirda bir narsa boshqasiga ochiq o‘xshatilgan.',tazod:'Qarama-qarshi tushunchalar yonma-yon keltirilgan.',jonlantirish:'Jonsiz narsaga insonga xos harakat yoki holat berilgan.','mubolag‘a':'Tasvir ta’sirini kuchaytirish uchun hodisa bo‘rttirilgan.'};
  return literature.map(([passage,answer,a,b,c,why],index)=>{
    const [line,device]=devices[index];
    return {title:'Badiiy matn tahlili · '+(index+1)+'-variant',questions:[
      {...question('Parchadagi asosiy g‘oyaga eng mos javobni belgilang.',answer,[a,b,c],why,index*2),passage},
      {...question('Ushbu ifodada qaysi badiiy vosita ko‘proq ko‘zga tashlanadi?',device,terms.filter(x=>x!==device),explanations[device],index*2+1),passage:line}
    ]};
  });
}
module.exports={
  ...Object.fromEntries(languageBanks.flatMap(([language,bank],column)=>[
    [bank,vocabularyPacks(column,true)],
    [language+' tili — lug‘at',vocabularyPacks(column,false)]
  ])),
  Tarix:historyPacks(),
  Adabiyot:literaturePacks(),
  'English Reading':englishPacks(false),
  'English Listening':englishPacks(true)
};
