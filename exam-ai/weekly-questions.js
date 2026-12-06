const rows = {
  mixed: [
    ['Dalil','Ko‘chatlar muntazam sug‘orilganda tezroq o‘sdi. Qaysi ma’lumot bu xulosani eng yaxshi tekshiradi?',['Bir xil navdagi sug‘orilgan va sug‘orilmagan ko‘chatlarning o‘sishi','Bog‘ maydoni','Yomg‘ir tomchisining kattaligi'],0,'Bir xil navdagi ikki guruh o‘sishini solishtirish sug‘orish bilan bog‘liq farqni ko‘rsatadi.'],
    ['Ketma-ketlik','3, 7, 15, 31, … ketma-ketligida oldingi son ikki baravar qilinib, 1 qo‘shiladi. Keyingi son qaysi?',['47','62','63'],2,'31 × 2 + 1 = 63.'],
    ['Jadval','Poyezd 09:40 da jo‘naydi. Bekatgacha 25 daqiqa yo‘l va bekatda 15 daqiqa zaxira kerak. Eng kech qachon chiqish mumkin?',['09:00','09:15','09:25'],0,'Jami 40 daqiqa kerak. 09:40 dan 40 daqiqa ayirilsa, 09:00 bo‘ladi.'],
    ['Mantiqiy shart','Barcha to‘garak rahbarlari ustoz. Nigora ustoz. Ushbu ikki gapdan qaysi xulosa kelib chiqadi?',['Nigora rahbar','Nigora rahbar emas','Nigora rahbar ekanini aniqlab bo‘lmaydi'],2,'Ustoz bo‘lish rahbar bo‘lish uchun berilgan shartni bildiradi. Har bir ustoz rahbar ekani aytilmagan.'],
    ['Ma’lumotlarni solishtirish','A guruhda 12 o‘quvchidan 9 tasi, B guruhda 20 o‘quvchidan 14 tasi topshiriqni tugatdi. Qaysi guruhda ulush yuqori?',['A guruhda','B guruhda','Ulushlar teng'],0,'A guruhda 9/12 = 75%, B guruhda 14/20 = 70%.'],
    ['Matndan tafsilot topish','Muzeyga kirish bepul, lekin chorshanba kuni oldindan joy band qilish kerak. Chorshanba kuni tashrif uchun nima qilish kerak?',['Chipta sotib olish','Joy band qilish','Qo‘shimcha to‘lov qilish'],1,'Chorshanba uchun alohida shart — oldindan joy band qilish.'],
    ['Zarur ma’lumot','Kutubxonada o‘tgan oy 100 kishi, bu oy 120 kishi ro‘yxatdan o‘tdi. Nimani aniq aytish mumkin?',['Kitob o‘qish vaqti oshdi','Ro‘yxatdan o‘tish soni 20% oshdi','Har o‘quvchi ikki kitob oldi'],1,'120 − 100 = 20. Bu dastlabki 100 ning 20 foizi.'],
    ['Ehtimol','Xaltada 2 ta ko‘k va 3 ta oq belgi bor. Tasodifiy bitta belgi olinsa, oq chiqish ehtimoli qancha?',['2/5','1/2','3/5'],2,'Jami 5 belgidan 3 tasi oq, shuning uchun ehtimol 3/5.']
  ],
  english: [
    ['First conditional','If you ___ early, we’ll start on time.',['arrive','arrived','will arrive'],0,'First conditional gapida if dan keyin odatda Present Simple ishlatiladi: “If you arrive”.'],
    ['Passive voice','The new timetable ___ yesterday.',['published','was published','has published'],1,'Jadvalning o‘zi e’lon qiladi degan ma’no yo‘q. Past Simple majhul nisbat — “was published”.'],
    ['Matndagi tafsilot','Tickets are free for children under 12. Twelve-year-olds pay half price. What does a 12-year-old pay?',['Nothing','Full price','Half price'],2,'“Under 12” 12 yoshdan kichiklarni bildiradi. 12 yosh uchun yarim narx ko‘rsatilgan.'],
    ['Relative clauses','The student ___ essay won the contest is in my class.',['whose','which','whom'],0,'“Whose” egalikni bildiradi. Bu yerda insho o‘quvchiga tegishli.'],
    ['Kontekstdagi so‘z ma’nosi','In “The two routes overlap for three kilometres”, what does “overlap” mean?',['End at the same time','Share part of the same route','Go in opposite directions'],1,'Ikkala yo‘nalish uch kilometr davomida bir xil yo‘ldan o‘tadi.'],
    ['Modals','You ___ bring a laptop. Computers are provided.',['must','mustn’t','don’t have to'],2,'“Don’t have to” majburiy emas degani. “Mustn’t” esa taqiqni bildiradi.'],
    ['Miqdor ifodasi','Only ___ students missed the session, so almost everyone attended.',['a few','a little','much'],0,'“Students” sanaladigan ko‘plik ot. “A few” oz sonni anglatadi.'],
    ['Reported speech','Mia said, “I will call tomorrow.” Which sentence reports it correctly later?',['Mia said she calls tomorrow.','Mia said she would call the next day.','Mia said she will called tomorrow.'],1,'Orqaga surilgan nutqda “will” → “would” va “tomorrow” → “the next day” bo‘ladi.']
  ],
  german: [
    ['Akkusativ predlogi','Wir warten auf ___ Bus.',['dem','den','der'],1,'“Warten auf” Akkusativ bilan keladi. “Der Bus” → “den Bus”.'],
    ['Dativ ko‘plik','Ich spreche mit ___ Kindern.',['die','den','dem'],1,'“Mit” Dativ talab qiladi. Ko‘plik Dativ artikli “den”.'],
    ['Gap tartibi','Welche Variante ist richtig?',['Morgen ich besuche meine Oma.','Morgen meine Oma ich besuche.','Morgen besuche ich meine Oma.'],2,'“Morgen” birinchi o‘rinda bo‘lsa, tuslangan fe’l ikkinchi o‘rinda keladi: “Morgen besuche ich”.'],
    ['Lesen','Der Kurs beginnt erst am Donnerstag. Die Anmeldung ist am Mittwoch geschlossen. Wann beginnt der Kurs?',['Am Donnerstag','Am Mittwoch','Am Freitag'],0,'“Beginnt erst am Donnerstag” kurs payshanba kuni boshlanishini aytadi.'],
    ['Perfekt','Gestern ___ wir mit dem Zug nach Samarkand gefahren.',['haben','sind','werden'],1,'Yo‘nalish bo‘ylab harakatni anglatgan “fahren” Perfektda “sein” bilan ishlatiladi.'],
    ['Wortbildung','Die ___ zum Kurs ist nur online möglich.',['anmelden','angemeldet','Anmeldung'],2,'“Die Anmeldung” ro‘yxatdan o‘tish ma’nosidagi ot.'],
    ['Ergash gap','Ich bleibe zu Hause, weil ___.',['ich krank bin','bin ich krank','ich bin krank'],0,'“Weil” ergash gapida tuslangan fe’l oxirida turadi: “weil ich krank bin”.'],
    ['Sifatning qo‘shimchasi','Sie wohnt in einer ___ Wohnung.',['kleine','kleinen','kleiner'],1,'Joyni bildirgan “in” bu gapda Dativ bilan keladi. “Einer”dan keyin sifat “-en” oladi.']
  ],
  uzbek: [
    ['Egalik va kelishik','“Uyimizga” so‘zida jo‘nalish kelishigi qo‘shimchasi qaysi?',['-imiz','-ga','-mizga'],1,'Uy + imiz + ga. “-imiz” egalikni, “-ga” yo‘nalishni bildiradi.'],
    ['Sifat darajasi','Qaysi so‘z qiyosiy darajadagi sifat?',['juda baland','balandroq','baland'],1,'“-roq” qiyosiy daraja qo‘shimchasi.'],
    ['To‘ldiruvchi','“Mohira maqolani diqqat bilan o‘qidi.” Vositasiz to‘ldiruvchi qaysi?',['Mohira','diqqat bilan','maqolani'],2,'“Maqolani” nimani? so‘rog‘iga javob beradi va harakat obyektini bildiradi.'],
    ['Omonim','“Yoz” qaysi ikki ma’noda omonim sifatida kelishi mumkin?',['Fasl va yozmoq buyrug‘i','Tong va oqshom','Issiq va salqin'],0,'“Yoz” fasl nomi ham, “yozmoq” fe’lining buyruq shakli ham bo‘la oladi.'],
    ['O‘xshatish','“Yomg‘ir tomchilari marvariddek yaltiradi.” Qaysi vosita ishlatilgan?',['Tazod','O‘xshatish','Jonlantirish'],1,'“-dek” orqali tomchilar marvaridga qiyoslangan.'],
    ['So‘z yasalishi','Qaysi so‘zda shaxs oti yasovchi qo‘shimcha bor?',['ishlar','ishdan','ishchi'],2,'“-chi” “ish” asosidan kasb yoki mashg‘ulot egasini bildiruvchi ot yasagan.'],
    ['Tinish belgisi','Qaysi gapda vergul uyushiq bo‘laklarni ajratgan?',['Men daftar, ruchka va qalam oldim.','Aziza, derazani och.','Ha, men boraman.'],0,'Daftar, ruchka va qalam bir xil so‘roqqa javob beradigan uyushiq to‘ldiruvchilar.'],
    ['Badiiy tasvir','“Bir nafas kutdim-u, u bir asrga cho‘zilgandek bo‘ldi.” Kutishning haddan tashqari uzaytirib tasvirlanishi nima?',['Tazod','Mubolag‘a','Jonlantirish'],1,'Qisqa kutish bir asrga tenglashtirilib bo‘rttirilgan.']
  ],
  math: [
    ['Kasrlar','3/4 − 1/6 ning qiymati qancha?',['2/3','7/12','1/2'],1,'Umumiy maxraj 12. 9/12 − 2/12 = 7/12.'],
    ['Foizlar','Bir buyum 25% chegirmadan keyin 90 000 so‘m turadi. Dastlabki narx qancha?',['112 500','120 000','125 000'],1,'Chegirmadan keyingi narx dastlabki narxning 75 foizi. 90 000 ÷ 0,75 = 120 000.'],
    ['Tenglamalar','2(x + 4) = 3x − 1 bo‘lsa, x nechaga teng?',['7','8','9'],2,'2x + 8 = 3x − 1. Ikki tomonni soddalashtirsak, x = 9.'],
    ['Uchburchak','Uchburchak burchaklari nisbati 2 : 3 : 4. Eng katta burchak necha daraja?',['80°','90°','100°'],0,'9 ulush 180° ga teng. Bir ulush 20°, to‘rt ulush 80°.'],
    ['O‘rtacha qiymat','7, 10, 11 va x sonlarining o‘rtachasi 10. x nechaga teng?',['10','12','14'],1,'Jami 4 × 10 = 40. Ma’lum sonlar yig‘indisi 28, shuning uchun x = 12.'],
    ['Pifagor teoremasi','To‘g‘ri burchakli uchburchak katetlari 9 va 12 sm. Gipotenuza uzunligi qancha?',['13 sm','14 sm','15 sm'],2,'9² + 12² = 225. 225 ning musbat kvadrat ildizi 15.'],
    ['Proporsiya','4 bir xil daftar 30 000 so‘m turadi. Shu narxda 6 ta daftar qancha turadi?',['45 000 so‘m','40 000 so‘m','50 000 so‘m'],0,'Bir daftar 7 500 so‘m. Olti daftar 6 × 7 500 = 45 000 so‘m.'],
    ['Chiziqli funksiya','y = 3x − 2 bo‘lsa, x 2 dan 5 ga o‘zgarganda y qanchaga ortadi?',['6','9','11'],1,'x 3 ga ortdi. y har birlikda 3 ga ortadi, jami o‘zgarish 9.']
  ]
};

export const weeklyQuestions = Object.fromEntries(Object.entries(rows).map(([pack, questions])=>[
  pack, questions.map(([topic,q,o,a,why])=>({topic,q,o,a,why}))
]));
