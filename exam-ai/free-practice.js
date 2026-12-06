export const freePractice = {
  demo: true,
  bank: 'Bepul test · Matn va mantiq',
  qs: [
    {
      passage: 'Kutubxona dushanbadan jumagacha soat 18:00 gacha ochiq. Payshanba kuni kitob muhokamasi 17:00 da boshlanadi, lekin qatnashuvchilar 16:45 gacha ro‘yxatdan o‘tishi kerak.',
      q: 'Kitob muhokamasida qatnashish uchun eng kech qachon ro‘yxatdan o‘tish kerak?',
      o: ['Payshanba kuni 18:00 da','Juma kuni 16:45 da','Payshanba kuni 16:45 da','Payshanba kuni 17:00 da'],
      a: 2,
      why: '16:45 ro‘yxatdan o‘tishning oxirgi vaqti. 17:00 da esa muhokama boshlanadi.'
    },
    {
      q: 'Ikki qutida jami 36 ta kitob bor. Birinchi qutida ikkinchisidan 8 ta ko‘p. Ikkinchi qutida nechta kitob bor?',
      o: ['14 ta','16 ta','18 ta','22 ta'],
      a: 0,
      why: 'Avval farqni ayiramiz: 36 − 8 = 28. Qolganini ikki qutiga teng bo‘lsak, 28 ÷ 2 = 14.'
    },
    {
      passage: 'Ali became a regular cyclist after a new bike lane opened. Before that, he usually took the bus because the road felt too busy.',
      q: 'Why did Ali usually take the bus before the new bike lane opened?',
      o: ['The bus was free.','He did not own a bike.','The bike lane was too long.','He thought the road was too busy.'],
      a: 3,
      why: '“Because the road felt too busy” jumlasi Alining avval avtobusga chiqish sababini aytadi.'
    },
    {
      q: 'Chorshanba mashg‘uloti 20 daqiqaga uzayib, 16:50 da tugadi. Odatda u soat nechada tugaydi?',
      o: ['16:20','16:30','17:00','17:10'],
      a: 1,
      why: 'Uzaytirilgan yakun vaqtidan 20 daqiqani ayiramiz: 16:50 − 20 daqiqa = 16:30.'
    },
    {
      passage: 'Mahalla bog‘ida qo‘shimcha o‘rindiqlar o‘rnatildi. Shundan keyingi ikki haftada bog‘ga tashriflar soni ortdi. Shu davrda ob-havo ham odatdagidan iliqroq edi.',
      q: 'Matndan qaysi xulosani ishonch bilan chiqarish mumkin?',
      o: ['Tashriflar ortishiga faqat o‘rindiqlar sabab bo‘lgan.','Tashriflar ortishiga faqat ob-havo sabab bo‘lgan.','O‘rindiqlar o‘rnatilgandan keyin tashriflar soni ortgan.','Bog‘ga tashriflar har hafta ikki baravar ortgan.'],
      a: 2,
      why: 'Matn voqealar ketma-ketligini aytadi. Tashriflar aynan nima sababdan ortganini aniqlash uchun qo‘shimcha ma’lumot kerak.'
    }
  ]
};
