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
const advanced = {
  Matematika: [
    ['Narx 20% oshirilib, keyin yangi narxga chegirma berildi. Yakuniy narx dastlabkisidan 4% past. Chegirma necha foiz?', '20%', ['16%', '24%', '25%'], '1,20 × (1 − d) = 0,96, demak 1 − d = 0,8.'],
    ['Qutida 4 oq va 3 qora shar bor. Qaytarmasdan olingan ikki sharning kamida bittasi qora bo‘lish ehtimoli qancha?', '5/7', ['3/7', '4/7', '2/7'], 'Ikkalasi ham oq chiqish ehtimoli 4/7 × 3/6 = 2/7. Uni 1 dan ayiramiz.'],
    ['To‘g‘ri to‘rtburchak perimetri 34 sm, diagonali 13 sm. Yuzini toping.', '60 sm²', ['54 sm²', '65 sm²', '120 sm²'], 'a + b = 17 va a² + b² = 169. 2ab = 289 − 169 = 120.'],
    ['Ikki usta birga ishni 6 soatda bajaradi. Birinchi usta yolg‘iz 10 soatda bajaradi. Ikkinchi usta yolg‘iz ishning 2/5 qismini necha soatda bajaradi?', '6 soat', ['4 soat', '9 soat', '15 soat'], 'Ikkinchi ustaning tezligi 1/6 − 1/10 = 1/15 ish/soat. (2/5) × 15 = 6 soat.'],
    ['Arifmetik progressiyada a₃ + a₇ = 28 va a₂ = 5. Dastlabki 8 had yig‘indisini toping.', '100', ['88', '104', '112'], 'a₅ = 14, shuning uchun d = (14 − 5)/3 = 3. a₁ = 2, a₈ = 23 va S₈ = 4 × 25 = 100.']
  ],
  'SAT Math': [
    ['A model is given by P(t) = 800(1.12)^(t/3), where t is measured in years. By what percent does P increase over any six-year interval?', '25.44%', ['12%', '24%', '26.88%'], 'Six years correspond to two growth periods. The multiplier is 1.12² = 1.2544.'],
    ['The line y = 2x + 1 is tangent to y = x² − 4x + k. What is k?', '10', ['8', '9', '12'], 'Equating the expressions gives (x − 3)² + k − 10 = 0. Tangency requires exactly one real solution.'],
    ['A rectangle has perimeter 44 and area 105. What is the positive difference between its side lengths?', '8', ['4', '7', '16'], 'The sides sum to 22. Their squared difference is 22² − 4(105) = 64.'],
    ['Two groups have means 72 and 84. Their combined mean is 78. A score of 96 is added to the first group, raising its mean to 75. How many scores were in the two groups before the addition?', '14', ['7', '8', '16'], 'The original group sizes were equal because 78 is the midpoint. Solving 72n + 96 = 75(n + 1) gives n = 7.'],
    ['For what value of c does the system 3x − 2y = 8 and 6x − cy = 15 have no solution?', '4', ['2', '3', '8'], 'With c = 4, the second left side is twice the first. The right side would need to be 16 for the lines to coincide.']
  ],
  Fizika: [
    ['Jism yo‘lning teng uzunlikdagi ikki qismini 30 km/soat va 60 km/soat tezlikda bosib o‘tdi. O‘rtacha tezlikni toping.', '40 km/soat', ['45 km/soat', '42 km/soat', '50 km/soat'], 'Har bir qism d bo‘lsa, tezlik 2d/(d/30 + d/60) = 40 km/soat.'],
    ['Ideal 12 V manbaga 6 Ω va 3 Ω rezistorlar parallel ulandi. 3 Ω rezistor uzib qo‘yilganda manbadan o‘tadigan tok nechaga kamayadi?', '4 A', ['2 A', '6 A', '1 A'], 'Har bir tarmoqda 12 V bor. Uzilgan tarmoq toki 12/3 = 4 A edi.'],
    ['2 kg jism tinch holatdan 4 m yo‘l yurdi. Harakat yo‘nalishida 10 N, unga qarshi 6 N kuch ta’sir qildi. Oxirgi tezlik qancha?', '4 m/s', ['2 m/s', '8 m/s', '16 m/s'], 'Natijaviy ish (10 − 6) × 4 = 16 J. ½mv² = 16 dan v = 4 m/s.'],
    ['Kesim yuzasi bir xil ikkita idishda suv balandligi teng. Ulardan birining o‘rtasi kengaytirilgan va unda suv ko‘proq. Idishlar tubidagi suvning manometrik bosimi qanday?', 'Ikkalasida teng', ['Keng idishda katta', 'Tor idishda katta', 'Suv massasini bilmasdan aniqlanmaydi'], 'Tublardagi manometrik bosim ρgh ga bog‘liq. Suv zichligi va ustun balandligi bir xil.'],
    ['Jism avval 3 m/s tezlikda harakat qiladi. Tezligi 4 s davomida bir tekis ortib 11 m/s ga yetadi, keyin 2 s shu tezlikda qoladi. Jami yo‘l qancha?', '50 m', ['44 m', '56 m', '66 m'], 'Birinchi qismda o‘rtacha tezlik 7 m/s, yo‘l 28 m. Keyingi qism uzunligi 22 m.']
  ],
  'Ona tili va adabiyot — Milliy sertifikat': [
    ['«Uning fikrini rad etmadim, ammo dalil yetarli ekaniga ham ishona olmadim.» Gap asosida qaysi xulosa chiqadi?', 'So‘zlovchi fikr yuzasidan qat’iy hukmga kelmagan.', ['So‘zlovchi dalilni to‘liq qabul qilgan.', 'So‘zlovchi fikrni asossiz deb e’lon qilgan.', 'So‘zlovchi fikr bilan dalil o‘rtasida farq ko‘rmagan.'], 'Birinchi qism rad etilmaganini, ikkinchisi esa dalilga shubha saqlanganini bildiradi.'],
    ['«Nashr etilgan maqolani muallif qayta ko‘rib chiqdi.» Qaysi tahlil to‘g‘ri?', '«Nashr etilgan» aniqlovchi, «maqolani» vositasiz to‘ldiruvchi.', ['«Nashr etilgan» kesim, «maqolani» ega.', '«Muallif» vositali to‘ldiruvchi, «qayta» aniqlovchi.', '«Maqolani» aniqlovchi, «muallif» kesim.'], 'Sifatdosh maqolaning belgisini bildiradi. Tushum kelishigidagi «maqolani» fe’lning bevosita obyektidir.'],
    ['«Yomg‘ir yog‘sa ham, yo‘lga chiqdik.» Mazmuni saqlangan variantni toping.', 'Yomg‘irga qaramay yo‘lga chiqdik.', ['Yomg‘ir yog‘gani sababli yo‘lga chiqdik.', 'Yomg‘ir tinishi bilan yo‘lga chiqdik.', 'Yomg‘ir tinmaguncha yo‘lga chiqmadik.'], '«-sa ham» to‘siqsizlikni bildiradi: to‘siq bo‘lsa-da, harakat amalga oshgan.'],
    ['«Bog‘ jim edi. Faqat eski darvoza shamolga javob bergandek g‘ichirladi.» Ikkinchi gap birinchi gapga qanday ta’sir qiladi?', 'Yakka tovush orqali jimlikni yanada sezilarli qiladi.', ['Bog‘ juda gavjum ekanini ochib beradi.', 'Jimlik haqidagi fikrni butunlay bekor qiladi.', 'Darvozaning nima uchun eskirganini izohlaydi.'], '«Faqat» yagona tovushni ajratadi. Shu tovush atrofdagi sukunat bilan qarama-qarshi qo‘yilgan.'],
    ['«Har bir topshiriqni bajargan o‘quvchi rag‘batlantirildi.» Qaysi o‘zgarish «har bir»ning qaysi so‘zga tegishli ekanini o‘zgartiradi?', '«Topshiriqni bajargan har bir o‘quvchi rag‘batlantirildi.»', ['«Har bir vazifani bajargan o‘quvchi rag‘batlantirildi.»', '«Har bir topshiriqni bajargan o‘quvchi taqdirlandi.»', '«Har bitta topshiriqni bajargan o‘quvchi rag‘batlantirildi.»'], 'Birinchi shaklda miqdor topshiriqlarga, ko‘chirilgan shaklda o‘quvchilarga tegishli.']
  ],
  'Goethe / CEFR German': [
    ['„Die Bibliothek verlängerte ihre Öffnungszeiten. Trotzdem stieg die Zahl der Besuche kaum, da abends weniger Busse fuhren.“ Welche Folgerung ist am besten belegt?', 'Die Erreichbarkeit begrenzte offenbar den Nutzen der längeren Öffnungszeiten.', ['Die Bibliothek wurde wegen sinkender Besucherzahlen geschlossen.', 'Längere Öffnungszeiten führen grundsätzlich zu weniger Besuchen.', 'Die Besucherzahl stieg vor allem wegen zusätzlicher Busse.'], '„Trotzdem“ markiert den unerwarteten geringen Anstieg; der da-Satz nennt den Grund.'],
    ['Welche Umformulierung erhält die Bedeutung von „Ohne Ihre rechtzeitige Nachricht hätten wir den Termin verpasst“?', 'Wenn Sie uns nicht rechtzeitig informiert hätten, hätten wir den Termin verpasst.', ['Als Sie uns rechtzeitig informiert haben, haben wir den Termin verpasst.', 'Selbst wenn Sie uns informiert hätten, hätten wir den Termin verpasst.', 'Damit wir den Termin verpassen, hätten Sie uns informieren müssen.'], '„Ohne“ formuliert hier eine nicht eingetretene Bedingung in der Vergangenheit.'],
    ['„Die Arbeit im Homeoffice ist zwar flexibler; sie setzt jedoch voraus, dass Aufgaben eigenständig geplant werden.“ Was wird behauptet?', 'Die höhere Flexibilität geht mit einer Anforderung an die Selbstorganisation einher.', ['Wer im Homeoffice arbeitet, muss keine Aufgaben mehr planen.', 'Selbstständige Planung ist nur im Büro erforderlich.', 'Der Autor stellt die höhere Flexibilität grundsätzlich infrage.'], '„Zwar … jedoch“ räumt den Vorteil ein und stellt ihm eine Voraussetzung gegenüber.'],
    ['Welcher Satz drückt aus, dass der Verfasser lediglich eine fremde Aussage wiedergibt?', 'Die Sprecherin erklärte, der Versuch sei erfolgreich gewesen.', ['Der Versuch war nach unserer Auswertung erfolgreich.', 'Der Versuch muss erfolgreich gewesen sein.', 'Der Versuch wäre unter anderen Bedingungen erfolgreich gewesen.'], 'Der Konjunktiv I „sei“ kennzeichnet hier die indirekte Wiedergabe der Aussage.'],
    ['„Für die Anschaffung spricht der geringere Stromverbrauch. Dagegen fallen die Wartungskosten höher aus.“ Welche Überschrift passt am besten?', 'Ein Vorteil und ein Nachteil der Anschaffung', ['Ein eindeutiger Beleg für sinkende Gesamtkosten', 'Die Gründe gegen jede weitere Wartung', 'Ein Vergleich zweier Wartungsanbieter'], 'Der erste Satz nennt einen Vorteil, der zweite stellt diesem einen Nachteil gegenüber.']
  ],
  'English Reading': [
    ['A survey found that pupils who used the library more often had higher grades. Pupils chose how often to visit. Which conclusion does the survey support?', 'Library use and grades were associated in the sample.', ['Using the library caused the higher grades.', 'Higher grades caused pupils to visit the library more.', 'The association applies to every school.'], 'The comparison is observational, so it supports an association without establishing its direction or cause.'],
    ['“The results are promising, but the trial was too brief to tell whether the benefits will last.” What is the writer’s main reservation?', 'The duration of the benefit remains uncertain.', ['The trial detected no benefit.', 'The study lasted too long.', 'The researchers are certain the benefit is temporary.'], 'The contrast introduced by “but” limits the conclusion to initial promise.'],
    ['“Some residents objected to the new bus lane. The council nevertheless kept it, citing shorter journey times.” What does “nevertheless” signal?', 'The council’s decision went against what the objections might have led readers to expect.', ['The residents withdrew their objections before the decision.', 'The objections were the reason for shorter journeys.', 'The council reported the objections after removing the lane.'], '“Nevertheless” marks a contrast between the objections and the decision to retain the lane.'],
    ['“The software is free to install. An account is required only if users choose to sync files across devices.” What follows?', 'Users can use the software without an account if they do not sync across devices.', ['Every user must sign in before installing it.', 'Users who decline an account must pay for installation.', 'Having an account makes syncing mandatory.'], '“Only if” limits the account requirement to users who choose cross-device syncing.'],
    ['“The report gives detailed figures for weekdays. It mentions weekend traffic but provides no measurements for it.” Which statement is supported?', 'Weekend traffic is mentioned without quantitative evidence.', ['Weekend traffic was heavier than weekday traffic.', 'The authors found no weekend traffic.', 'The report contains equally detailed figures for both periods.'], 'The text distinguishes mentioning weekend traffic from measuring or reporting it quantitatively.']
  ]
};

function advancedPack(bank, rows) {
  const titles = {
    Matematika: 'Foiz, ehtimollik va geometriya',
    'SAT Math': 'Multi-step reasoning',
    Fizika: 'Harakat, elektr va bosim tahlili',
    'Ona tili va adabiyot — Milliy sertifikat': 'Gap qurilishi va yashirin ma’no',
    'Goethe / CEFR German': 'B2 · Schlussfolgern und Umformulieren',
    'English Reading': 'B2 · Inference and evidence'
  };
  return {
    title: 'Murakkab · ' + titles[bank],
    questions: rows.map(([q, answer, distractors, explanation], index) =>
      question(q, answer, distractors, explanation, index))
  };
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

for (const [bank, questions] of Object.entries(advanced)) {
  (module.exports[bank] ??= []).push(advancedPack(bank, questions));
}

const examReading = [
  {
    title:'IELTS Reading · Evidence and limitations',
    passage:'In 2023 a small town began lending power meters through its libraries. Residents could borrow a meter for two weeks to measure the electricity used by individual appliances. The project’s first report described a fall in energy consumption among households that returned a questionnaire. However, borrowers chose whether to respond, and the researchers had no data from households that borrowed a meter but did not respond. The report also noted that electricity prices rose during the trial. A second project will recruit households before they borrow equipment and assign half of them to a waiting list. Both groups will submit meter readings on the same dates. The researchers will also check whether households retain new habits after returning the equipment.',
    rows:[
      ['Library visitors could borrow a meter for a fortnight.','True',['False','Not Given'],'The passage specifies a two-week loan.'],
      ['The first report included consumption figures for all borrowers.','False',['True','Not Given'],'The team lacked data from borrowers who did not return the questionnaire.'],
      ['The price increase was announced before the first loan.','Not Given',['True','False'],'The passage says prices rose during the trial. It gives no announcement date.'],
      ['What was a weakness of the first report?','Respondents may have differed from borrowers who did not respond.',['The two libraries used meters made by the same company.','The questions were sent before the loans began.','Researchers measured appliances instead of the prices households paid.'],'Borrowers chose whether to respond, so respondents may be a selective subset.'],
      ['Why will both groups submit readings on the same dates?','To make their results easier to compare under the same timing conditions.',['To ensure the members of both groups borrow a meter immediately.','To determine when electricity prices were first announced.','To encourage only households already saving energy to enrol.'],'Equal reporting dates reduce differences caused by the time of measurement.'],
      ['What future outcome concerns the researchers?','Whether behavioural changes persist after the loan.',['Whether libraries can sell meters at a profit.','Whether the waiting list will prevent questionnaires from being printed.','Whether appliances can be identified from their model numbers.'],'The last sentence explicitly addresses whether households keep the habits after the equipment is returned.']
    ]
  },
  {
    title:'Nemis Multilevel · Bedingungen und Schlussfolgerungen',
    passage:'Ab September testet ein Verkehrsverbund ein günstigeres Monatsticket. Die Ermäßigung gilt zunächst nur für Fahrgäste, die ihr Abonnement online abschließen und ihren Wohnsitz in einer der drei beteiligten Gemeinden haben. Wer bereits ein Abo besitzt, kann erst nach Ablauf des aktuellen Vertrags in den neuen Tarif wechseln. Parallel erweitert der Verbund den Abendfahrplan in zwei dieser Gemeinden. Nach drei Monaten will er die Fahrgastzahlen vergleichen. Die Auswertung soll dabei berücksichtigen, dass ein Anstieg in den Abendstunden auch auf die zusätzlichen Verbindungen zurückgehen könnte.',
    rows:[
      ['Welche Voraussetzungen gelten für die Ermäßigung?','Online-Abschluss und Wohnsitz in einer beteiligten Gemeinde.',['Ein bestehendes Abo und eine häufige Nutzung am Abend.','Ein Online-Abschluss unabhängig vom Wohnsitz.','Ein persönlicher Vertragsabschluss und ein Wohnsitz in einer Nachbargemeinde.'],'Beide Voraussetzungen stehen im zweiten Satz.'],
      ['Wann können Personen mit einem bestehenden Vertrag wechseln?','Wenn der aktuelle Vertrag abgelaufen ist.',['Sofort nach der ersten Fahrt am Abend.','Sobald die erste Monatsrate bezahlt ist.','Erst nachdem die Ergebnisse des Versuchs veröffentlicht wurden.'],'Der Text bindet den Wechsel an das Vertragsende.'],
      ['Was passiert gleichzeitig in zwei Gemeinden?','Es werden zusätzliche Abendverbindungen angeboten.',['Der günstigere Tarif wird abgeschafft.','Die Fahrgastzahlen werden nicht mehr erfasst.','Abonnements können nur noch bar bezahlt werden.'],'Der Verbund erweitert dort den Abendfahrplan.'],
      ['Welche Schlussfolgerung wäre verfrüht?','Ein Anstieg am Abend wäre allein auf den Ticketpreis zurückzuführen.',['Das Projekt läuft zunächst in ausgewählten Gemeinden.','Der Fahrplan ändert sich nicht in allen beteiligten Gemeinden.','Die Fahrgastzahlen sollen nach drei Monaten verglichen werden.'],'Ein dichterer Fahrplan ist eine alternative Erklärung für einen möglichen Anstieg.'],
      ['Warum ist der Abendfahrplan für die Auswertung relevant?','Er könnte das Fahrverhalten unabhängig vom Preis verändern.',['Er bestimmt, wann bestehende Abonnements enden.','Er zeigt, wie viele Personen online bezahlen können.','Er entscheidet, welche Gemeinde zum Pilotprojekt gehört.'],'Mehr Verbindungen können Fahrten attraktiver machen, selbst wenn der Tarif gleich bliebe.'],
      ['Über welche Information schweigt der Text?','Um wie viele Euro das Ticket günstiger wird.',['Wie viele Gemeinden beim Tarifversuch mitmachen.','Wie lange der Verbund bis zur Auswertung wartet.','Ob die Abendverbindungen in allen beteiligten Gemeinden erweitert werden.'],'Der Text nennt Gemeinden und Auswertungszeitpunkt, aber keinen Preisunterschied.']
    ]
  }
];
module.exports['Imtihon uslubi · Matn va dalil'] = examReading.map(({title,passage,rows})=>({
  title,passage,
  questions:rows.map(([q,answer,wrong,why],index)=>{
    const o=wrong.slice();
    const a=(index*5+1)%(o.length+1);
    o.splice(a,0,answer);
    return {q,o,a,why};
  })
}));
