const biology=[
 ['Monoduragay chatishtirish', n=>[`Aa × Aa chatishtirildi. To‘liq dominantlikda ${8*n} avloddan nechtasida dominant fenotip kutiladi?`,6*n,[2*n,4*n,8*n],'Aa × Aa genotiplarining 3/4 qismi dominant fenotip beradi.']],
 ['Tahliliy chatishtirish', n=>[`AaBb × aabb chatishtirildi. Genlar mustaqil irsiylanadi. ${12*n} avloddan nechtasida faqat A belgisi dominant ko‘rinadi?`,3*n,[4*n,6*n,9*n],'A–bb uchun ehtimol 1/2 × 1/2 = 1/4.']],
 ['Chala dominantlik', n=>[`Qizil AA va oq aa gullar chatishtirilganda F₁ pushti bo‘ladi. F₁ duragaylari o‘zaro chatishtirildi. ${12*n} ta F₂ guldan nechtasi ota-onasidan boshqa rangda chiqishi kutiladi?`,6*n,[3*n,8*n,9*n],'F₂ da 1 qizil : 2 pushti : 1 oq nisbat kuzatiladi. Qizil va oq birga 1/2.']],
 ['DNK tarkibi', n=>[`Ikki zanjirli DNKda ${100*n} nukleotid bor. Adenin 30% bo‘lsa, guanin va sitozin juftlari nechta?`,20*n,[30*n,40*n,50*n],'A=T=30%, G=C=20%. Har bir G–C juftiga bitta G to‘g‘ri keladi.']],
 ['Vodorod bog‘lari', n=>[`DNK bo‘lagida ${30*n} juft asos bor. Juftlarning uchdan biri G–C bo‘lsa, jami nechta vodorod bog‘i bor?`,70*n,[60*n,80*n,90*n],'10n ta G–C juftida 3 tadan, 20n ta A–T juftida 2 tadan bog‘ bor.']],
 ['Meyoz', n=>[`Diploid hujayrada ${4*n} xromosoma bor. Meyoz II yakunida hosil bo‘lgan to‘rtta hujayradagi xromosomalar sonini qo‘shing.`,8*n,[2*n,4*n,16*n],'Har bir qiz hujayra gaploid bo‘lib, 2n ta xromosoma oladi.']],
 ['Ekologik kuzatuv', n=>[`Hududdagi ${5*n} o‘simlikdan ${2*n} tasi bir turga mansub. Ayni turdan yana ${n} tup, boshqa turlardan ${4*n} tup aniqlandi. O‘sha turning yangi ulushi necha foiz?`,30,[20,40,50],'Yangi hisobda o‘sha tur 3n tup, jami 10n tup.']],
 ['Qon aylanishi', n=>[`Yurak daqiqasiga 75 marta uradi va har urishda 80 ml qon haydaydi. ${n} daqiqada qancha litr qon haydaladi?`,6*n,[3*n,8*n,12*n],'75 × 80 = 6000 ml/min, ya’ni 6 l/min.']],
 ['Nafas olish', n=>[`Nafas hajmi 0,5 l, chastota daqiqasiga 16 ta. ${n} minut davomida nafas hajmi 0,75 l gacha oshib, chastota o‘zgarmasa, odatdagidan qancha ortiq havo kiradi (l)?`,4*n,[2*n,8*n,12*n],'Ortiqcha hajm har nafasda 0,25 l. Bu daqiqasiga 4 litr.']],
 ['Urug‘lanish', n=>[`Geterozigota ikki no‘xat chatishtirilganda ${16*n} avlod olindi. Nazariy jihatdan gomozigota dominant va gomozigota retsessiv avlodlar jami nechta?`,8*n,[4*n,12*n,16*n],'Aa × Aa nisbatida AA va aa har biri 1/4 ulushga ega.']]
];
const geography=[
 ['Xarita masshtabi', n=>[`1:250 000 xaritada yo‘l birinchi qismda ${n+2} sm, ikkinchi qismda ${n+4} sm. Haqiqiy jami masofa qancha (km)?`,5*n+15,[5*n+10,5*n+20,10*n+30],'1 sm = 2,5 km. Ikki kesma yig‘indisini 2,5 ga ko‘paytiring.']],
 ['Masshtabni almashtirish', n=>[`Yo‘l 1:200 000 xaritada ${n} sm. 1:500 000 xaritada shu yo‘l uzunligi qancha (sm)?`,0.4*n,[0.2*n,0.8*n,2.5*n],'Haqiqiy masofa o‘zgarmaydi. Yangi tasvir uzunligi eski uzunlikning 200000/500000 qismi.']],
 ['Mahalliy quyosh vaqti', n=>[`B nuqta A dan ${3*n}° sharqda. A da mahalliy quyosh vaqti 12:00. B da 12:00 dan necha daqiqa o‘tgan?`,12*n,[3*n,6*n,24*n],'Sharqda quyosh vaqti oldinda. Har 1° uzunlik farqi 4 daqiqa.']],
 ['Balandlik va harorat', n=>[`Vodiy harorati ${n+20} °C. Tog‘ nuqtasi undan 1500 m yuqori. Har 100 m da harorat 0,6 °C ga tushsa, u yerda necha °C?`,n+11,[n+5,n+14,n+29],'1500 m balandlik farqi haroratni 15 × 0,6 = 9 °C ga pasaytiradi.']],
 ['Aholi zichligi', n=>[`A tumanda ${12000*n} kishi va ${100*n} km², B tumanda ${6000*n} kishi va ${50*n} km² bor. Birlashtirilgan hudud zichligi qancha (kishi/km²)?`,120,[60,180,240],'Ikki tuman aholisi yig‘indisini umumiy maydonga bo‘ling.']],
 ['Migratsiya va tabiiy o‘sish', n=>[`Aholi ${1000*n} kishi. Bir yilda ${24*n} tug‘ilish, ${9*n} o‘lim, ${5*n} kelish va ${8*n} ketish qayd etildi. Aholining sof o‘sishi necha promille?`,12,[3,15,18],'Tabiiy o‘sish 15n, migratsiya saldosi −3n. Jami 12n/1000n.']],
 ['Daryo oqimi', n=>[`Daryo kesim maydoni ${3*n} m², o‘rtacha oqim tezligi 2 m/s. 5 s da kesimdan qancha suv o‘tadi (m³)?`,30*n,[6*n,15*n,60*n],'Suv sarfi maydon × tezlik. Hajmni topish uchun sarfni vaqtga ko‘paytiring.']],
 ['Yog‘in tahlili', n=>[`Hududda yillik yog‘in ${40*n} mm. Yillik yog‘inning 3/8 qismi bahorda, 1/4 qismi kuzda tushadi. Qolgan ikki faslga jami qancha yog‘in to‘g‘ri keladi (mm)?`,15*n,[10*n,20*n,25*n],'Bahor va kuz jami 5/8. Qolgan 3/8 × 40n = 15n mm.']],
 ['Nishablik', n=>[`Daryo ikki nuqta orasida ${30*n} m pastlaydi. O‘zan bo‘ylab masofa ${6*n} km. O‘rtacha nishablik qancha (m/km)?`,5,[2,6,30],'Balandlik farqini o‘zan bo‘ylab masofaga bo‘ling.']],
 ['Hosildorlik', n=>[`Birinchi daladan ${120*n} t hosil olindi, maydoni ${30*n} ga. Ikkinchi dalaning maydoni ${20*n} ga, hosildorligi 6 t/ga. Ikki dalaning umumiy hosildorligi qancha (t/ga)?`,'4,8',['4','5','6'],'Jami hosil 240n t, jami maydon 50n ga. Og‘irliklangan o‘rtacha 4,8.']]
];
const computing=[
 ['Ikkilik sanoq', n=>[`(${n.toString(2)})₂ + (${(n+3).toString(2)})₂ yig‘indisini o‘nlik sanoq tizimida toping.`,2*n+3,[2*n,2*n+2,2*n+4],'Ikkala sonni o‘nlikka o‘tkazib, qiymatlarini qo‘shing.']],
 ['Bit va bayt', n=>[`Qurilma har yozuv uchun 4 bayt ajratadi. ${n+20} yozuvga 16 bayt sarlavha qo‘shildi. Fayl necha bit?`,32*(n+24),[8*(n+24),32*(n+20),32*(n+36)],'Jami bayt 4 × yozuvlar soni + 16. Baytlarni 8 ga ko‘paytiring.']],
 ['Rastr tasvir', n=>[`Tasvir 160 × ${n*10} piksel va 4 bitli rang chuqurligiga ega. Sarlavhasiz, siqilmagan tasvir hajmi qancha (bayt)?`,800*n,[400*n,1600*n,6400*n],'Piksel sonini 4 bitga ko‘paytirib, 8 ga bo‘ling.']],
 ['Elektron jadval', n=>[`A1 katakda ${n}, A2 da ${n+2} yozilgan. B1 =A1*2, B2 formulasi B1 dan nusxalangan. SUM(B1:B2) qancha?`,4*n+4,[4*n,4*n+2,4*n+8],'Nisbiy manzil B2 da A2 ga o‘zgaradi. Ikki natija 2n va 2(n+2).']],
 ['Mantiqiy ifoda', n=>[`x butun va 1 ≤ x ≤ ${n+10}. (x > ${n}) AND (x ≤ ${n+5}) shartini nechta x qanoatlantiradi?`,5,[4,6,10],'Oraliq x = n+1 dan n+5 gacha.']],
 ['Sikl', n=>[`s = ${n}. i qiymati 1 dan 4 gacha ketma-ket o‘zgarganda s ga 2i qo‘shiladi. Yakuniy s qancha?`,n+20,[n+10,n+16,n+30],'Qo‘shilgan qiymatlar 2, 4, 6, 8.']],
 ['Qoldiq va bo‘linma', n=>[`Python dasturida x = ${7*n+3}. (x // 7) + (x % 7) ifodasi qiymatini toping.`,n+3,[n,n+7,7*n],'Butun bo‘linma n, qoldiq 3.']],
 ['Ma’lumot uzatish', n=>[`${n*2} MB fayl 4 Mbit/s tezlikda jo‘natiladi. Xizmat ma’lumotlarini hisobga olmaganda uzatish necha soniya davom etadi?`,4*n,[n,2*n,8*n],'Bir megabayt sakkiz megabit. Fayl hajmini megabitga aylantirib tezlikka bo‘ling.']],
 ['Qidirish', n=>[`Saralangan ro‘yxatda ${2**(Math.floor(n/2)+4)-1} element bor. Ikkilik qidiruvda elementni topish uchun eng ko‘pi bilan nechta taqqoslash kerak?`,Math.floor(n/2)+4,[Math.floor(n/2)+3,Math.floor(n/2)+5,Math.floor(n/2)+6],'Har taqqoslashdan so‘ng qolgan oraliq taxminan ikki baravar qisqaradi.']],
 ['Massiv', n=>[`Python ro‘yxati [${n}, ${n+3}, ${n+5}, ${n+9}]. a[-1] − a[1] nimaga teng?`,6,[3,4,9],'a[-1] oxirgi qiymat, a[1] esa ikkinchi qiymat.']]
];
function packs(families, label) {
  return Array.from({length:30},(_,pack)=>{
    return {
      title:label+' · '+(pack+1)+'-variant',
      questions:Array.from({length:5},(_,slot)=>{
        const [topic,make]=families[(pack%2)*5+slot];
        const n=2+pack;
        const [q,answer,distractors,why]=make(n);
        const show=x=>String(typeof x==='number'?Number(x.toFixed(2)):x).replace('.',',');
        const o=distractors.map(show);
        const a=(slot*3+pack)%4;
        o.splice(a,0,show(answer));
        return {q,o,a,why,syllabusTopic:topic};
      })
    };
  });
}
module.exports={Biologiya:packs(biology,'Biologiya amaliyoti'),Geografiya:packs(geography,'Geografiya amaliyoti'),Informatika:packs(computing,'Informatika amaliyoti')};
