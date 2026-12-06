const freePractice = {
  packId: 'mixed',
  title: 'Matn va mantiq',
  description: 'Qisqa matnlar, sonli masalalar va mantiqiy xulosa.',
  demo: true,
  bank: 'Bepul test · Matn va mantiq',
  qs: [
    {
      topic: 'Matndan tafsilot topish',
      passage: 'Kutubxona dushanbadan jumagacha soat 18:00 gacha ochiq. Payshanba kuni kitob muhokamasi 17:00 da boshlanadi, lekin qatnashuvchilar 16:45 gacha ro‘yxatdan o‘tishi kerak.',
      q: 'Kitob muhokamasida qatnashish uchun eng kech qachon ro‘yxatdan o‘tish kerak?',
      o: ['Payshanba kuni 18:00 da','Juma kuni 16:45 da','Payshanba kuni 16:45 da','Payshanba kuni 17:00 da'],
      a: 2,
      why: '16:45 ro‘yxatdan o‘tishning oxirgi vaqti. 17:00 da esa muhokama boshlanadi.'
    },
    {
      topic: 'Sonli masala',
      q: 'Ikki qutida jami 36 ta kitob bor. Birinchi qutida ikkinchisidan 8 ta ko‘p. Ikkinchi qutida nechta kitob bor?',
      o: ['14 ta','16 ta','18 ta','22 ta'],
      a: 0,
      why: 'Avval farqni ayiramiz: 36 − 8 = 28. Qolganini ikki qutiga teng bo‘lsak, 28 ÷ 2 = 14.'
    },
    {
      topic: 'Inglizcha matn',
      passage: 'Ali became a regular cyclist after a new bike lane opened. Before that, he usually took the bus because the road felt too busy.',
      q: 'Why did Ali usually take the bus before the new bike lane opened?',
      o: ['The bus was free.','He did not own a bike.','The bike lane was too long.','He thought the road was too busy.'],
      a: 3,
      why: '“Because the road felt too busy” jumlasi Alining avval avtobusga chiqish sababini aytadi.'
    },
    {
      topic: 'Vaqtni hisoblash',
      q: 'Chorshanba mashg‘uloti 20 daqiqaga uzayib, 16:50 da tugadi. Odatda u soat nechada tugaydi?',
      o: ['16:20','16:30','17:00','17:10'],
      a: 1,
      why: 'Uzaytirilgan yakun vaqtidan 20 daqiqani ayiramiz: 16:50 − 20 daqiqa = 16:30.'
    },
    {
      topic: 'Matndan xulosa chiqarish',
      passage: 'Mahalla bog‘ida qo‘shimcha o‘rindiqlar o‘rnatildi. Shundan keyingi ikki haftada bog‘ga tashriflar soni ortdi. Shu davrda ob-havo ham odatdagidan iliqroq edi.',
      q: 'Matndan qaysi xulosani ishonch bilan chiqarish mumkin?',
      o: ['Tashriflar ortishiga faqat o‘rindiqlar sabab bo‘lgan.','Tashriflar ortishiga faqat ob-havo sabab bo‘lgan.','O‘rindiqlar o‘rnatilgandan keyin tashriflar soni ortgan.','Bog‘ga tashriflar har hafta ikki baravar ortgan.'],
      a: 2,
      why: 'Matn voqealar ketma-ketligini aytadi. Tashriflar aynan nima sababdan ortganini aniqlash uchun qo‘shimcha ma’lumot kerak.'
    }
  ]
};

export const freePacks = [
  freePractice,
  {
    packId:'english', demo:true, title:'Ingliz tili', bank:'Bepul test · Ingliz tili',
    description:'Inglizcha o‘qib tushunish, bog‘lovchilar va grammatika.',
    qs:[
      {
        topic:'Matndan tafsilot topish',
        passage:'The museum normally closes at six. On Fridays it stays open until eight, but visitors must buy tickets at least thirty minutes before closing.',
        q:'What is the latest time to buy a ticket on a Friday?',
        o:['5:30 p.m.','6:00 p.m.','7:30 p.m.','8:00 p.m.'], a:2,
        why:'Juma kuni muzey 20:00 da yopiladi. Chiptani kamida 30 daqiqa oldin, 19:30 gacha olish kerak.'
      },
      {
        topic:'Bog‘lovchilar', q:'Choose the best link. “The first bus was late. ___, we still arrived before the meeting.”',
        o:['However','For example','Therefore','Similarly'], a:0,
        why:'“However” ikki fikr orasidagi zidlikni bildiradi. Avtobus kechikkaniga qaramay, ular uchrashuvga vaqtida yetib kelgan.'
      },
      {
        topic:'O‘tgan zamonlar', q:'Complete the sentence. “By the time we reached the station, the train ___.”',
        o:['leaves','is leaving','will leave','had already left'], a:3,
        why:'Poyezdning ketishi bekatga yetib borishdan ham oldin sodir bo‘lgan. Shu sababli Past Perfect shakli “had already left” ishlatiladi.'
      },
      {
        topic:'Matndan xulosa chiqarish',
        passage:'When the school replaced paper notices with an app, announcements reached most families faster. Some parents still asked for printed copies because they rarely used smartphones.',
        q:'What can we conclude from the passage?',
        o:['Most parents refused to use the app.','Printed notices were still useful to some families.','The app was slower for everyone.','The school stopped making announcements.'], a:1,
        why:'Ayrim ota-onalar bosma nusxalarni so‘rashda davom etgan. Bu qog‘oz e’lonlar ularga hali ham kerak bo‘lganini ko‘rsatadi.'
      },
      {
        topic:'Kontekstdagi so‘z ma’nosi', q:'In “We had to postpone the match until Sunday”, what does “postpone” mean?',
        o:['Cancel it permanently','Play it earlier','Move it to a later time','Play it in a new place'], a:2,
        why:'“Postpone” tadbirni keyinroqqa surishni anglatadi. Bu gapda o‘yin yakshanbaga ko‘chirilgan.'
      }
    ]
  },
  {
    packId:'german', demo:true, title:'Nemis tili', bank:'Bepul test · Nemis tili',
    description:'Lesen, Dativ fe’llari, gap tartibi va so‘z yasalishi.',
    qs:[
      {
        topic:'Lesen · tafsilot',
        passage:'Ab Montag wird die Stadtbibliothek renoviert. Bücher können weiterhin über die Rückgabebox abgegeben werden. Wer neue Bücher ausleihen möchte, muss in die Filiale am Bahnhof gehen.',
        q:'Was ist während der Renovierung möglich?',
        o:['In der Stadtbibliothek neue Bücher ausleihen.','Bücher über die Rückgabebox zurückgeben.','Bücher nur am Bahnhof zurückgeben.','Die Rückgabebox erst nach der Renovierung benutzen.'], a:1,
        why:'“Weiterhin über die Rückgabebox” kitoblarni qaytarish qutisiga topshirish davom etishini bildiradi.'
      },
      {
        topic:'Dativ fe’llari', q:'Ergänze den Satz. „Die Lehrerin hilft ___ Schüler bei der Vorbereitung.“',
        o:['den','der','des','dem'], a:3,
        why:'“Helfen” fe’li Dativ talab qiladi. “Der Schüler” birlikda Dativda “dem Schüler” bo‘ladi.'
      },
      {
        topic:'Bog‘lovchilar va gap tartibi', q:'Welcher Satz hat die richtige Wortstellung?',
        o:['Obwohl es regnete, gingen wir spazieren.','Obwohl regnete es, wir gingen spazieren.','Obwohl es regnete, wir gingen spazieren.','Obwohl es regnete, wir spazieren gingen.'], a:0,
        why:'“Obwohl” bilan boshlangan ergash gapda fe’l oxirda turadi. Undan keyingi bosh gap “gingen wir” tartibida boshlanadi.'
      },
      {
        topic:'Wortbildung', q:'Ergänze den Satz. „Die ___ des Unterrichts hat den Zugang zu Lernmaterialien verändert.“',
        o:['digitalisieren','digital','Digitalisierung','digitalisiert'], a:2,
        why:'Artikldan keyin bu yerda ot kerak. “Digitalisierung” “raqamlashtirish” degani va “die” artikli bilan keladi.'
      },
      {
        topic:'Lesen · xulosa',
        passage:'Seit dem Umbau fahren mehr Menschen mit dem Rad zur Arbeit. Gleichzeitig wurden die Parkgebühren erhöht. Welche der beiden Maßnahmen stärker wirkte, wurde nicht untersucht.',
        q:'Welche Aussage wird durch den Text gestützt?',
        o:['Nur der Umbau hat den Radverkehr verändert.','Seit dem Umbau nutzen mehr Menschen das Rad für den Arbeitsweg.','Die Parkgebühren wurden gesenkt.','Die Parkgebühren hatten nachweislich den stärkeren Einfluss.'], a:1,
        why:'Matn ishga velosipedda boruvchilar ko‘payganini tasdiqlaydi. Qaysi choraning ta’siri kuchliroq bo‘lgani o‘rganilmagan.'
      }
    ]
  },
  {
    packId:'uzbek', demo:true, title:'Ona tili va adabiyot', bank:'Bepul test · Ona tili va adabiyot',
    description:'So‘z tarkibi, gap bo‘laklari, tinish belgilari va badiiy vositalar.',
    qs:[
      {
        topic:'So‘z tarkibi', q:'“Do‘stlarimizning” so‘zida qaysi qo‘shimcha egalik ma’nosini bildiradi?',
        o:['-lar','-ning','-larimiz','-imiz'], a:3,
        why:'Do‘st + lar + imiz + ning. “-imiz” I shaxs ko‘plik egalik qo‘shimchasi, “-ning” esa qaratqich kelishigi.'
      },
      {
        topic:'Gap bo‘laklari', q:'“O‘quvchilar ertalab maktab hovlisida nihol ekishdi.” Ushbu gapda payt holi qaysi?',
        o:['ertalab','o‘quvchilar','maktab hovlisida','nihol'], a:0,
        why:'“Ertalab” “qachon?” so‘rog‘iga javob beradi. “Maktab hovlisida” esa o‘rin holi.'
      },
      {
        topic:'Tinish belgilari', q:'Undalma to‘g‘ri ajratilgan gapni belgilang.',
        o:['Aziza kitobni, javonga qo‘y.','Aziza, kitobni javonga qo‘y.','Aziza kitobni javonga, qo‘y.','Aziza kitobni javonga qo‘y.'], a:1,
        why:'So‘zlovchi Azizaga murojaat qilyapti. Gap boshidagi undalmadan keyin vergul qo‘yiladi.'
      },
      {
        topic:'So‘z ma’nosi', q:'Qaysi gapda “ildiz” so‘zi ko‘chma ma’noda ishlatilgan?',
        o:['Niholning ildizi qurib qolgan.','Bog‘bon daraxt ildizini tuproq bilan yopdi.','Muammoning ildizini topish kerak.','Daraxt ildizlari yo‘lak ostigacha yetgan.'], a:2,
        why:'“Muammoning ildizi” iborasida “ildiz” asosiy sabab ma’nosini anglatadi.'
      },
      {
        topic:'Badiiy vositalar', q:'“Tong otgach, shamol derazaga sirlarini pichirladi.” Gapdagi asosiy badiiy vositani toping.',
        o:['Tazod','O‘xshatish','Mubolag‘a','Jonlantirish'], a:3,
        why:'Shamolga insonga xos xususiyat, ya’ni sir pichirlash harakati berilgan. Bu jonlantirish.'
      }
    ]
  },
  {
    packId:'math', demo:true, title:'Matematika', bank:'Bepul test · Matematika',
    description:'Ketma-ket foiz o‘zgarishi, tenglama, nisbat va geometriya.',
    qs:[
      {
        topic:'Foizlar', q:'Kitob narxi avval 20% oshdi, keyin yangi narx 20% arzonlashdi. Yakuniy narx dastlabkisidan qanday farq qiladi?',
        o:['4% arzon','O‘zgarmagan','4% qimmat','20% arzon'], a:0,
        why:'Boshlang‘ich narxni 100 deylik. U avval 120 bo‘ladi, keyin 120 × 0,8 = 96. Demak, 4% arzon.'
      },
      {
        topic:'Chiziqli tenglama', q:'3(x − 2) − 2(x + 1) = 5 tenglamani yeching.',
        o:['x = 9','x = 11','x = 13','x = −3'], a:2,
        why:'Qavslarni ochsak, 3x − 6 − 2x − 2 = 5. Bundan x − 8 = 5 va x = 13.'
      },
      {
        topic:'Yuza va perimetr', q:'To‘g‘ri to‘rtburchakning perimetri 34 sm. Uzun tomoni qisqa tomonidan 5 sm katta. Yuzini toping.',
        o:['51 sm²','60 sm²','70 sm²','66 sm²'], a:3,
        why:'Tomonlar yig‘indisi 17 sm. Farqi 5 sm bo‘lsa, tomonlar 6 va 11 sm. Yuzi 6 × 11 = 66 sm².'
      },
      {
        topic:'Nisbat', q:'Sinfdagi qizlar va o‘g‘il bolalar soni 3 : 2 nisbatda. Jami 30 o‘quvchidan 3 nafar qiz chiqsa, yangi nisbat qanday bo‘ladi?',
        o:['3 : 2','5 : 4','4 : 3','2 : 1'], a:1,
        why:'Avval 18 qiz va 12 o‘g‘il bola bor. 3 qiz chiqqach, 15 : 12 = 5 : 4 bo‘ladi.'
      },
      {
        topic:'Og‘irlikli o‘rtacha', q:'Velosipedchi birinchi 12 km masofani 40 daqiqada, keyingi 18 km ni 50 daqiqada bosib o‘tdi. Butun yo‘ldagi o‘rtacha tezligi qancha?',
        o:['18 km/soat','19,8 km/soat','20 km/soat','21,6 km/soat'], a:2,
        why:'Jami 30 km va 90 daqiqa = 1,5 soat. O‘rtacha tezlik 30 ÷ 1,5 = 20 km/soat.'
      }
    ]
  }
];

export const dailyQuestions = [
  {
    packId:'german',
    q:'„Ich danke ___ Lehrerin.“ Qaysi so‘z mos keladi?',
    o:['die','der','den'],
    a:1,
    why:'“Danken” Dativ talab qiladi. “Die Lehrerin” Dativda “der Lehrerin” bo‘ladi.'
  },
  {
    packId:'math',
    q:'200 000 so‘mning 15 foizi qancha?',
    o:['15 000 so‘m','25 000 so‘m','30 000 so‘m'],
    a:2,
    why:'10 foizi 20 000 so‘m, 5 foizi 10 000 so‘m. Ikkalasining yig‘indisi 30 000 so‘m.'
  },
  {
    packId:'english',
    q:'“I’ve lived here ___ 2021.” Qaysi so‘z mos keladi?',
    o:['since','for','during'],
    a:0,
    why:'“Since” boshlanish nuqtasini bildiradi. “For” bilan vaqt davomiyligi aytiladi, masalan “for five years”.'
  },
  {
    packId:'uzbek',
    q:'“Kitobxonlar bog‘da uchrashishdi.” “-xon” qanday qo‘shimcha?',
    o:['Ko‘plik','So‘z yasovchi','Egalik'],
    a:1,
    why:'“Kitob”ga “-xon” qo‘shilsa, kitob o‘quvchi kishini bildiruvchi “kitobxon” so‘zi yasaladi.'
  },
  {
    packId:'mixed',
    q:'Do‘kon 18:00 da yopiladi. Buyurtma 20 daqiqa oldin to‘xtaydi. Oxirgi buyurtma vaqti qaysi?',
    o:['17:20','17:40','18:20'],
    a:1,
    why:'18:00 dan 20 daqiqani ayirsak, 17:40 chiqadi.'
  }
];
