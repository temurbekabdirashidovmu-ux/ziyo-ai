const subjects=[
 ['Matematika',(n)=>[`Narx ${n*10000} so‘m. Avval 20% oshirildi, keyin 15% kamaytirildi. Oxirgi narx qancha?`,10200*n,[10500*n,8500*n,12000*n],'Ikki o‘zgarishning ko‘paytuvchilari 1,20 × 0,85 = 1,02.']],
 ['Matematika',n=>[`Xonada ${n} nafar o‘quvchining o‘rtacha bali 64. Yana bir o‘quvchi qo‘shilganda o‘rtacha 65 bo‘ldi. Yangi o‘quvchining bali qancha? (Ball shkalasi cheklanmagan.)`,65+n,[64+n,65,65+2*n],`Jami ballardagi farq: 65 × (${n}+1) − 64 × ${n}.`]],
 ['Matematika',n=>[`To‘g‘ri to‘rtburchak tomonlari x va x + ${n}. Perimetri ${6*n+8} sm. Yuzini toping.`,(n+2)*(2*n+2),[(n+1)*(2*n+1),(n+2)*(2*n+3),(n+3)*(2*n+3)],`Yarim perimetr ${3*n+4}. 2x + ${n} = ${3*n+4}; x = ${n+2}.`]],
 ['Matematika',n=>[`Arifmetik progressiyada a₂ = ${n+3}, a₅ = ${n+12}. Dastlabki 6 had yig‘indisi qancha?`,6*n+45,[6*n+36,6*n+42,6*n+48],'Ayirma 3. Birinchi va oltinchi hadning yig‘indisi 2n + 15; shu yig‘indidan uch juft bor.']],
 ['Matematika',n=>[`x² − ${2*n+5}x + ${(n+1)*(n+4)} = 0. Katta ildiz kichik ildizdan necha birlik katta?`,3,[1,4,5],`Ildizlar ${n+1} va ${n+4}; ko‘paytma va yig‘indi tenglama koeffitsiyentlariga mos.`]],
 ['Matematika',n=>[`Bir usta ishni ${3*n} soatda, ikkinchisi ${6*n} soatda bajaradi. Ular birga ishning yarmiga qancha vaqtda yetadi?`,n,[2*n,3*n,6*n],`Birgalikdagi tezlik 1/${3*n} + 1/${6*n} = 1/${2*n}. Uning yarmi uchun ${n} soat ketadi.`]],
 ['Matematika',n=>[`Qutida ${n} oq va ${n+1} qora shar bor. Ikkita shar qaytarmasdan olinadi. Ikkalasi ham qora chiqish ehtimoli qancha?`,`(${n+1}/${2*n+1}) × (${n}/${2*n})`,[`(${n+1}/${2*n+1})²`,`(${n}/${2*n+1}) × (${n-1}/${2*n})`,`${n+1}/${2*n+1}`],'Birinchi qora shardan keyin qora shar soni va jami sharlar soni bittadan kamayadi.']],
 ['Matematika',n=>[`f(x)=${n+2}x−${n}, g(x)=2x+3. f(g(4)) − g(f(4)) nechaga teng?`,4*n+3,[3*n+3,4*n,5*n+3],'f(g(4)) = 10n + 22, g(f(4)) = 6n + 19. Ularning farqi 4n + 3.']],
 ['Matematika',n=>[`Do‘konda 3 ta daftar va 2 ta ruchka jami ${13*n} ming so‘m. 1 ta daftar va 2 ta ruchka ${7*n} ming so‘m. 2 ta daftar va 1 ta ruchka qancha turadi?`,8*n,[7*n,9*n,10*n],'Tenglamalar ayirmasidan daftar narxi 3n, so‘ng ruchka narxi 2n chiqadi.']],
 ['Matematika',n=>[`Sug‘orish idishida ${7*n} litr suv bor. Har daqiqada ${n} litr oqib chiqadi, so‘ng qoldiqning uchdan biri boshqa idishga quyiladi. Dastlab 4 daqiqa oqizilsa, asosiy idishda qancha suv qoladi?`,2*n,[n,3*n,4*n],'Oqizilgandan keyin 3n litr qoladi. Shundan n litr olib tashlanadi.']],
 ['Fizika',n=>[`Tinch holatdagi ${n} kg jismga 5 m/s² tezlanish berildi. Jism 10 m yurganda natijaviy kuch bajargan ish qancha?`,50*n,[5*n,10*n,25*n],'F = ma, ish esa W = Fs. Demak W = 50n J.']],
 ['Fizika',n=>[`Ideal ${6*n} V manbaga 3 Ω va 6 Ω rezistorlar parallel ulangan. 6 Ω tarmoq uzilsa, umumiy tok necha amperga kamayadi?`,n,[2*n,3*n,6*n],'Parallel tarmoqdagi kuchlanish manba kuchlanishiga teng. Uzilgan tarmoq toki V/6.']],
 ['IELTS Reading',n=>[`A library lent ${4*n} tablets in March and ${5*n} in April. The report records loans, but does not identify repeat borrowers. Which conclusion is supported?`,'The number of loans increased.',['The number of borrowers rose by 25%.','Every March borrower returned in April.','The number of repeat borrowers fell.'],'Loan totals can establish a change in loans, but do not establish a change in unique borrowers.']],
 ['IELTS Reading',n=>[`A town opened ${n} shaded waiting areas. Average surface temperatures fell there. No passenger counts were recorded. Which finding is NOT GIVEN?`,'Whether more people used public transport.',['Whether shade was introduced.','Whether average surface temperatures fell.','How many shaded areas opened.'],'The passage describes installation and temperature, with no information about passenger use.']],
 ['IELTS Reading',n=>[`Of ${4*n} study places, a quarter are quiet seats. Half of all remaining places are reserved until noon. How many non-quiet places can be used before noon without a reservation?`,`${3*n/2} places`,[`${n} places`,`${2*n} places`,`${3*n} places`],'After removing the quiet seats, half of the remaining 3n places are unreserved.']],
 ['IELTS Reading',n=>[`In week ${n}, a school offered optional morning practice. The volunteers later scored higher than classmates who chose not to attend. Which design change best tests whether the practice caused the difference?`,'Randomly assign comparable students to practice and comparison groups.',['Add another observation only for volunteers.','Ask volunteers whether they enjoyed the sessions.','Compare volunteer scores to the same classmates after another week without random assignment.'],'Random assignment helps account for differences that existed before the practice.']],
 ['Nemis Multilevel',n=>[`„Der Kurs hat ${n+14} Plätze. Wer bis Dienstag bezahlt, hat Vorrang. Spätere Anmeldungen werden berücksichtigt, wenn noch Plätze frei sind.“ Was gilt für eine Person, die erst am Mittwoch zahlt?`,'Sie kann teilnehmen, sofern Plätze frei bleiben.',['Sie erhält auch bei voller Belegung einen Platz.','Sie wird grundsätzlich abgelehnt.','Sie erhält denselben Vorrang wie Frühzahlende.'],'Die späte Anmeldung ist möglich, aber von freien Plätzen abhängig.']],
 ['Nemis Multilevel',n=>[`„In der ersten Woche wurden ${n+20} Räder ausgeliehen, in der zweiten ${n+15}. Die Zahl der unterschiedlichen Nutzer wurde nicht erfasst.“ Welche Aussage stimmt?`,'Die Zahl der Ausleihen ist gesunken.',['Genau fünf Personen nutzten das Angebot nicht mehr.','Alle Personen liehen in beiden Wochen ein Rad aus.','Die Zahl der Nutzer blieb gleich.'],'Erfasst wurden Ausleihen und nicht einzelne Personen.']],
 ['Nemis Multilevel',n=>[`„Der Vortrag beginnt in Raum ${n+10}. Bei mehr als 30 Gästen wird er in die Aula verlegt. Die Entscheidung fällt erst 15 Minuten vor Beginn.“ Welche Aussage trifft zu?`,'Der ursprüngliche Raum ist bis zur Entscheidung nur vorläufig.',['Der Vortrag findet sicher in der Aula statt.','Genau 30 Gäste lösen einen Raumwechsel aus.','Über den Raum wird erst nach Beginn entschieden.'],'Die angekündigte Änderung hängt von einer Besucherzahl über 30 ab.']],
 ['Nemis Multilevel',n=>[`„Für den Workshop in Woche ${n} muss man sich nur anmelden, wenn man selbst ein Gerät ausprobieren will. Das Zuschauen ist kostenlos.“ Welche Schlussfolgerung ist belegt?`,'Zuschauer müssen sich nicht anmelden.',['Alle Teilnehmer müssen eine Gebühr zahlen.','Wer ein Gerät ausprobieren will, darf sich nicht anmelden.','Geräte dürfen kostenlos mit nach Hause genommen werden.'],'Die Anmeldepflicht ist ausdrücklich auf das Ausprobieren begrenzt.']]
];
const bank='1000 savol · Aralash mashq';
const labels=['Oddiy','Go','Premium'];
const counts={free:10,go:30,premium:50};
const packs=Array.from({length:50},(_,index)=>{
 const tier=index<10?0:index<30?1:2;
 const questions=Array.from({length:subjects.length},(_,slot)=>{
  const [topic,make]=subjects[(slot+index*7)%subjects.length];
  const n=(index+4+tier*12)*2;
  const [q,answer,wrong,why]=make(n);
  const o=wrong.map(String);
  const a=(index*3+slot*7+Math.floor(slot/4))%4;
  o.splice(a,0,String(answer));
  if(new Set(o).size!==4)throw Error('Duplicate choices: '+q);
  const explanation=why.replace(/\bn\b/g,String(n)).replace(/\b(\d+)n\b/g,(_,coefficient)=>coefficient+' × '+n);
  return {q,o,a,why:explanation,topic};
 });
 return {title:(index+1)+'-paket · '+labels[tier],questions};
});
module.exports={bank,counts,packs};

const reasoningSubjects=[
 ['Matematika',n=>[`Jamg‘armaga dastlab ${n*1000} so‘m qo‘yildi. Birinchi oy 10%, ikkinchi oy yangi summadan yana 20% daromad olindi. Qo‘shilgan jami summa qancha?`,320*n,[300*n,220*n,1320*n],'Daromad o‘sish ko‘paytuvchilaridan topiladi: 1,10 × 1,20 − 1 = 0,32.']],
 ['Matematika',n=>[`Ikki sinfda mos ravishda ${n} va ${2*n} o‘quvchi bor. O‘rtacha ballar 72 va 84. Ikkala sinfning umumiy o‘rtacha bali qancha?`,80,[78,76,82],'Ikkinchi sinf ikki marta katta: (72 + 2 × 84) ÷ 3 = 80.']],
 ['Matematika',n=>[`Kutubxonadagi ${12*n} kitobning 25 foizi badiiy. Badiiy kitoblarning uchdan biri o‘zbek tilida. Badiiy kitoblar orasida o‘zbek tilida bo‘lmaganlari nechta?`,2*n,[n,3*n,4*n],`Badiiy kitoblar ${3*n} ta. Ularning uchdan biri ${n} ta, qoldiq ${2*n} ta.`]],
 ['Matematika',n=>[`Ikki xizmat uchun tariflar A = ${3*n} + 4x va B = ${n} + 6x, bu yerda x — xizmat soni. Nechta xizmatdan boshlab A qat’iy arzon bo‘ladi?`,n+1,[n-1,n,2*n],'Narxlar x = n da teng. A ning birlik narxi kichik, shuning uchun birinchi arzon qiymat n + 1.']],
 ['Matematika',n=>[`Do‘kon dushanba kuni ${n} buyurtma oldi. Keyingi ikki kunning har birida son ikki baravar ko‘paydi. Uch kun jami nechta buyurtma qabul qilingan?`,7*n,[4*n,6*n,8*n],'Kunlar bo‘yicha n, 2n va 4n yig‘indisi 7n ga teng.']],
 ['Matematika',n=>[`Qutida ${2*n} qizil va ${n} ko‘k shar bor. Ikkita shar qaytarib solish sharti bilan olinadi. Faqat bittasi ko‘k bo‘lish ehtimoli qancha?`,'4/9',['2/9','1/3','5/9'],'Ko‘k–qizil va qizil–ko‘k tartiblarining har biri 1/3 × 2/3 = 2/9.']],
 ['Matematika',n=>[`Ma’lumotlar: ${n}, ${n+2}, ${n+4}, ${n+6}, ${n+28}. Eng katta son olib tashlansa median necha birlikka kamayadi?`,1,[0,2,3],'Dastlab median uchinchi qiymat. To‘rt son qolgach, ikkinchi va uchinchi qiymatning o‘rtachasi olinadi.']],
 ['Matematika',n=>[`Xaritada 1 sm ${n} km ga teng. Sayohatchi xaritada 3,5 sm va 2,5 sm bo‘lgan ikki yo‘l bo‘lagini bosib o‘tdi. 3 soatda o‘rtacha tezlik qancha?`,2*n,[n,3*n,6*n],'Yo‘l 6n km. Tezlik yo‘lni 3 soatga bo‘lish orqali topiladi.']],
 ['Fizika',n=>[`Velosipedchi birinchi ${n} minut 6 m/s, keyingi ${2*n} minut 3 m/s tezlikda yurdi. O‘rtacha tezlik qancha?`,'4 m/s',['4,5 m/s','3 m/s','5 m/s'],'Ikkinchi tezlikda ikki baravar uzoq yurilgan. Vaqt bo‘yicha o‘rtacha (6 + 2 × 3)/3 = 4.']],
 ['Fizika',n=>[`Bir xil kuchlanishda bir lampadan ${n} A, ikkinchisidan ${2*n} A tok o‘tadi. Ikkinchi lampaning qarshiligi birinchisiga nisbatan qanday?`,'Ikki marta kichik',['Ikki marta katta','To‘rt marta kichik','Bir xil'],'Bir xil kuchlanishda R = U/I. Tok ikki marta oshsa, qarshilik ikki marta kamayadi.']],
 ['Fizika',n=>[`Ideal richagning chap tomonida tayanchdan ${2*n} sm uzoqda 30 N kuch ta’sir qiladi. O‘ng tomonda tayanchdan ${3*n} sm uzoqda muvozanat uchun qancha kuch kerak?`,'20 N',['15 N','30 N','45 N'],'Kuch momentlari teng: 30 × 2n = F × 3n.']],
 ['Fizika',n=>[`Suv oqimi har sekundda ${n} litr. Birinchi daqiqa oqim o‘zgarmadi, keyingi ikki daqiqada oqim yarmiga tushdi. Idishga jami necha litr tushdi?`,120*n,[60*n,90*n,180*n],'Birinchi daqiqa 60n litr. Keyingi 120 sekundda (n/2) × 120 = 60n litr.']],
 ['IELTS Reading',n=>[`The reading room gained ${2*n} seats, yet the average waiting period was unchanged. The survey included weekdays only. Which claim goes beyond the evidence?`,'Weekend waiting periods were unchanged.',['The room gained seats.','The average measured waiting period did not change.','The survey did not cover weekends.'],'The weekday measurements do not establish what happened at weekends.']],
 ['IELTS Reading',n=>[`The council tested ${n} automated meters. In the first month, staff collected old and new readings in parallel. Only after the meters agreed did the council stop collecting the old readings. What was the purpose of recording both?`,'To compare the new readings with the established method.',['To increase demand for meters.','To study how weather affects electricity use.','To estimate the price of replacing the meters.'],'Keeping both methods temporarily allowed the council to check their agreement.']],
 ['Nemis Multilevel',n=>[`„Von ${n} Anmeldungen wurden nur die vollständig ausgefüllten berücksichtigt. Wer Unterlagen nachreicht, wird erst in der nächsten Runde geprüft.“ Was gilt für eine unvollständige Anmeldung mit später nachgereichten Unterlagen?`,'Sie wird erst in der nächsten Runde geprüft.',['Sie zählt automatisch zur laufenden Runde.','Sie wird endgültig abgelehnt.','Sie erhält Vorrang vor vollständigen Anmeldungen.'],'Nachgereichte Unterlagen führen zur Prüfung in der nächsten Runde.']],
 ['Nemis Multilevel',n=>[`„Nach ${n} Testtagen lag der Verbrauch niedriger. Allerdings war das Gebäude in dieser Zeit nur teilweise geöffnet.“ Welche Einschränkung ist für die Auswertung zentral?`,'Der geringere Verbrauch könnte mit der eingeschränkten Nutzung zusammenhängen.',['Das Gebäude war während des Tests vollständig geschlossen.','Der Verbrauch wurde erst nach der Wiedereröffnung gemessen.','Die eingeschränkte Nutzung beweist, dass der Verbrauch steigen wird.'],'Die teilweise Öffnung ist eine mögliche alternative Erklärung.']]
];
const expandedBank='Murakkab mashqlar · Kengaytirilgan to‘plam';
const allSubjects=[...subjects,...reasoningSubjects];
const expandedPacks=Array.from({length:152},(_,index)=>{
 const n=800+index*2;
 const size=index===151?12:20;
 const questions=Array.from({length:size},(_,slot)=>{
  const template=(index*11+slot*7)%allSubjects.length;
  const [topic,make]=allSubjects[template];
  const [q,answer,wrong,why]=make(n);
  const a=Math.floor((index*17+slot*137+template*31)%37)%4;
  const o=wrong.map(String);
  o.splice(a,0,String(answer));
  if(o.length!==4||new Set(o).size!==4)throw Error('Duplicate options: '+q);
  const explanation=why.replace(/\bn\b/g,String(n)).replace(/\b(\d+)n\b/g,(_,coefficient)=>coefficient+' × '+n);
  return {q,o,a,why:explanation,topic};
 });
 return {title:(index+1)+'-paket · '+(index<76?'Go':'Premium'),questions};
});
Object.assign(module.exports,{expandedBank,expandedPacks});

const largePackSize=20;
const largePacksPerBank=500;
const largeBanks=Array.from({length:9},(_,index)=>'Kengaytirilgan mashqlar · '+(index+1)+'-to‘plam');
const largeBankIndex=new Map(largeBanks.map((name,index)=>[name,index]));
function largeQuestions(bank,batch){
 const collection=largeBankIndex.get(bank);
 if(collection===undefined||!Number.isInteger(batch)||batch<0||batch>=largePacksPerBank)return [];
 const sequence=collection*largePacksPerBank+batch;
 const n=1200+sequence*2;
 return Array.from({length:largePackSize},(_,slot)=>{
  const family=(sequence*11+slot*7)%allSubjects.length;
  const [topic,make]=allSubjects[family];
  const [q,answer,wrong,why]=make(n);
  const a=((sequence*17+slot*137+family*31)%37)%4;
  const o=wrong.map(String);
  o.splice(a,0,String(answer));
  if(o.length!==4||new Set(o).size!==4)throw Error('Duplicate options: '+q);
  const explanation=why.replace(/\bn\b/g,String(n)).replace(/\b(\d+)n\b/g,(_,coefficient)=>coefficient+' × '+n);
  return {q,o,a,why:explanation,topic};
 });
}
Object.assign(module.exports,{largeBanks,largeBankIndex,largeQuestions,largePacksPerBank,largePackSize});
