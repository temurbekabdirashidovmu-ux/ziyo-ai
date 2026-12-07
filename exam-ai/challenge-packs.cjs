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
