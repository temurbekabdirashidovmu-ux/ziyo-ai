const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const lines=name=>readFileSync(join(__dirname,name),'utf8').trim().split(/\r?\n/);

function question(q,answer,distractors,why,index) {
  const options=[...distractors];
  const a=(index*3+1)%4;
  options.splice(a,0,answer);
  return {q,o:options,a,why};
}

const translations=lines('language-practice.txt').filter(line=>!line.startsWith('#')).map(line=>line.split('|'));
const languages=['Ingliz','Nemis','Ispan','Fransuz','Xitoy','Arab','Hind','Rus','Turk','O‘zbek'];
const expansion=Object.fromEntries(languages.map((language,column)=>{
  const answerColumn=column===9?0:9;
  const packs=[0,1].map(pack=>{
    const words=translations.slice(pack*12,(pack+1)*12);
    return {
      title:'Lug‘at mashqi '+(pack+1),
      questions:words.map((row,index)=>{
        const distractors=[2,5,9].map(offset=>words[(index+offset)%words.length][answerColumn]);
        const q='«'+row[column]+'» so‘zining '+(column===9?'inglizcha':'o‘zbekcha')+' tarjimasini tanlang.';
        return question(q,row[answerColumn],distractors,row[column]+' — '+row[answerColumn],index);
      })
    };
  });
  return [language+' tili — lug‘at',packs];
}));

const uzbekPacks=[];
for(const line of lines('uzbek-certificate.txt')){
  if(line.startsWith('# ')){uzbekPacks.push({title:line.slice(2),questions:[]});continue;}
  if(!line)continue;
  const [q,answer,a,b,c,why]=line.split('|');
  const {questions}=uzbekPacks.at(-1);
  questions.push(question(q,answer,[a,b,c],why,questions.length));
}
expansion['Ona tili va adabiyot — Milliy sertifikat']=uzbekPacks;
module.exports=expansion;
