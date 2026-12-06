const physics=[
 ['Harakat', n=>[`Avtomobil tinch holatdan 2 m/s² tezlanish bilan ${n} s yurdi, so‘ng erishgan tezligini yana 4 s saqladi. Jami yo‘l necha metr?`,n*n+8*n,[n*n,2*n*n+8*n,n*n+4*n],`Birinchi yo‘l at²/2 = ${n*n} m, ikkinchisi vt = ${8*n} m.`]],
 ['Dinamika', n=>[`Massasi ${n} kg jismga gorizontal ${5*n} N kuch ta’sir qiladi. Ishqalanish kuchi ${2*n} N. Jism tinch holatdan ${n+2} s da qanday tezlikka erishadi (m/s)?`,3*(n+2),[5*(n+2),2*(n+2),6*(n+2)],'Natijaviy kuch 3m ga teng. Tezlanishni m/s² da topib vaqtga ko‘paytiring.']],
 ['Energiya', n=>[`Massasi 2 kg jism ${n*5} m balandlikdan tinch holatda tushadi. Yo‘lda mexanik energiyaning 20% i yo‘qolsa, yerga yetish oldidagi kinetik energiya necha J? g = 10 m/s².`,80*n,[100*n,20*n,120*n],'Kinetik energiya boshlang‘ich mgh ning 80 foizi.']],
 ['Impuls', n=>[`${n} kg aravacha 8 m/s tezlikda yurib, tinch turgan ${3*n} kg aravachaga yopishdi. To‘qnashuvdan keyin qancha kinetik energiya yo‘qoladi (J)?`,24*n,[8*n,32*n,16*n],'Impuls saqlanishidan umumiy tezlik 2 m/s. Energiya kamayishi 32m − 8m.']],
 ['Suyuqliklar', n=>[`Hajmi ${n} litr jism suvga to‘liq botirilgan. Uning og‘irligi ${15*n} N bo‘lsa, tinch turishi uchun yuqoriga qancha qo‘shimcha kuch kerak (N)? Suv zichligi 1000 kg/m³, g = 10 m/s².`,5*n,[10*n,15*n,25*n],'Bir litrga 10 N Arximed kuchi to‘g‘ri keladi. Qo‘shimcha kuch og‘irlikdan ko‘tarish kuchini ayirish orqali topiladi.']],
 ['Elektr zanjiri', n=>[`${n} Ω va ${2*n} Ω rezistorlar parallel, ularga ${n} Ω rezistor ketma-ket ulangan. Manba kuchlanishi ${10*n} V. Birinchi parallel rezistordan o‘tadigan tok qancha (A)?`,4,[2,6,10],'Parallel qism qarshiligi 2n/3, jami 5n/3. Umumiy tok 6 A, parallel qism kuchlanishi 4n V.']],
 ['Kalorimetriya', n=>[`Harorati 80 °C bo‘lgan ${n} kg suvga harorati 20 °C bo‘lgan ${2*n} kg suv qo‘shildi. Aralashma keyin 5 °C ga sovidi. Yakuniy harorat nechaga teng (°C)? Issiqlik almashishida idish ta’sirini hisobga olmang.`,35,[40,45,55],'Massalar nisbati 1:2, aralashma harorati (80 + 2 × 20)/3 = 40 °C. So‘ng 5 °C ayiriladi.']],
 ['Optika', n=>[`Yig‘uvchi linzaning fokus masofasi ${n} sm. Buyum linzadan ${3*n} sm uzoqlikda va balandligi 8 sm. Hosil bo‘lgan tasvirning balandligi necha sm?`,4,[2,8,12],'Linza tenglamasi tasvir masofasini 3f/2 ga teng beradi. Masofalar nisbati 1/2.']],
 ['To‘lqinlar', n=>[`Tovush manbai ${n*10} Hz chastotada ishlaydi. Tovush tezligi 340 m/s. ${n*34} m yo‘lda nechta to‘liq to‘lqin uzunligi joylashadi?`,n*n,[n*n+n,n*n+2*n,n*n+3*n],'To‘lqin uzunligi 340/(10n) = 34/n m. Yo‘lni to‘lqin uzunligiga bo‘ling.']],
 ['Yadro fizikasi', n=>[`Radionuklidning yarim yemirilish davri ${n} soat. Boshlang‘ich faolligi 960 Bq bo‘lsa, ${4*n} soatdan keyin qolgan faollik qancha (Bq)?`,60,[30,120,240],'To‘rtta yarim yemirilish davri o‘tgan, faollik 16 marta kamayadi.']]
];
const chemistry=[
 ['Eritmalar', n=>[`${100*n} g 24% li eritmaga suv qo‘shilib, konsentratsiyasi 15% ga tushirildi. Necha gramm suv qo‘shilgan?`,60*n,[40*n,90*n,160*n],'Eriydigan modda 24n g bo‘lib qoladi. Yakuniy massa 24n/0,15 = 160n g.']],
 ['Aralashma konsentratsiyasi', n=>[`${100*n} g 12% li va ${200*n} g 30% li bir xil modda eritmalarini aralashtirib, ${100*n} g suv qo‘shildi. Yakuniy massa foizini toping.`,18,[20,24,36],'Eriydigan modda 12n + 60n = 72n g. Yakuniy massa 400n g.']],
 ['Molyar konsentratsiya', n=>[`${200*n} ml 0,8 mol/l eritma suv bilan ${500*n} ml gacha suyultirildi. Yakuniy molyar konsentratsiya qancha (mol/l)?`,'0,32',['0,16','0,40','2,0'],'Moddaning mol soni o‘zgarmaydi. C₂ = 0,8 × 200/500.']],
 ['Izotoplar', n=>[`Elementning ikki izotopi massalari 35 va 37. O‘rtacha atom massasi ${(35+n/10).toFixed(1)} bo‘lsa, og‘ir izotopning ulushi necha foiz?`,5*n,[5*n+5,5*n-5,10*n],'35(1 − x) + 37x tenglamasidan og‘ir izotop ulushi topiladi.']],
 ['Cheklovchi reagent', n=>[`2H₂ + O₂ → 2H₂O tenglamasiga ko‘ra ${3*n} mol H₂ va ${2*n} mol O₂ reaksiyaga kirishsa, qancha O₂ ortib qoladi (mol)?`,n/2,[n,1.5*n,2*n],'H₂ cheklovchi reagent. Unga 1,5n mol O₂ sarflanadi.']],
 ['Ionlar', n=>[`${n} mol Al₂(SO₄)₃ va ${2*n} mol Na₂SO₄ to‘liq dissotsiyalandi. Hosil bo‘lgan sulfat ionlarining miqdori qancha (mol)?`,5*n,[3*n,4*n,7*n],'Har mol Al₂(SO₄)₃ uch mol, Na₂SO₄ esa bir mol sulfat beradi.']],
 ['Gazlar', n=>[`Bir xil sharoitda ${2*n} litr O₂ va ${3*n} litr N₂ aralashtirildi. Bu aralashmada O₂ ning massa ulushi qaysi ifodaga teng? M(O₂)=32, M(N₂)=28.`,'16/37',['2/5','21/37','8/15'],'Hajmlar mol nisbatini beradi. Massa ulushi (2×32)/(2×32 + 3×28).']],
 ['Reaksiya unumi', n=>[`${100*n} g CaCO₃ dan CaCO₃ → CaO + CO₂ tenglamasi bo‘yicha 75% unumda CaO hosil bo‘ladi. M(CaCO₃)=100, M(CaO)=56. CaO massasini toping (g).`,42*n,[14*n,56*n,75*n],'Nazariy CaO massasi 56n g. Amalda shuning 75 foizi olinadi.']],
 ['Kislota va asos', n=>[`${100*n} ml 0,3 mol/l H₂SO₄ ni to‘liq neytrallash uchun 0,5 mol/l NaOH eritmasidan necha ml kerak?`,120*n,[60*n,150*n,300*n],'1 mol H₂SO₄ ga 2 mol NaOH kerak. 0,06n mol NaOH ni 0,5 mol/l ga bo‘ling.']],
 ['Kristallogidrat', n=>[`${250*n} g CuSO₄·5H₂O eritilib, jami eritma massasi ${800*n} g ga yetkazildi. M(CuSO₄)=160, M(CuSO₄·5H₂O)=250. Suvsiz CuSO₄ massa ulushini foizda toping.`,20,[25,31.25,32],'Kristallogidratda 160n g suvsiz tuz bor. 160n/800n × 100 = 20%.']]
];

function buildPacks(families,sample) {
  return Array.from({length:30},(_,pack)=>({
    title:'Milliy sertifikatga tayyorgarlik · '+(pack+1)+'-variant',
    questions:Array.from({length:5},(_,index)=>{
      const [topic,make]=families[(pack*5+index)%families.length];
      const n=2+Math.floor(pack/2);
      const [prompt,answer,wrong,why]=make(n);
      const source=String(prompt).replace(/([0-9])\.([0-9])/g,'$1,$2');
      const options=wrong.map(String).map(option=>option.replace('.',','));
      const a=(pack*3+index)%4;
      options.splice(a,0,String(answer).replace('.',','));
      return {q:source,o:options,a,why,syllabusTopic:topic};
    }),
    sample
  }));
}
module.exports={
  Fizika:buildPacks(physics,'https://www.uzbmb.uz/upload/file/pdf/mtt/spetsifikatsiya/Fizika_2024.pdf'),
  Kimyo:buildPacks(chemistry,'https://uzbmb.uz/upload/file/pdf/mtt/spetsifikatsiya/Kimyo-MS2025.pdf')
};
