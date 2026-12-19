const courses=[
['Ingliz tili','EN','en-US',[
['Kundalik hayot','morning|tong;evening|oqshom;breakfast|nonushta;school|maktab;friend|do‘st;home|uy'],
['Harakatlar','read|o‘qimoq;write|yozmoq;listen|tinglamoq;speak|gapirmoq;learn|o‘rganmoq;run|yugurmoq'],
['Gap tuzish','I play football|Men futbol o‘ynayman;She reads books|U kitoblar o‘qiydi;We are ready|Biz tayyormiz;They love music|Ular musiqani sevishadi;I am hungry|Qornim och;He is at school|U maktabda'],
['Sayohat','Where is the station|Vokzal qayerda;I need a ticket|Menga chipta kerak;How much is it|Bu qancha turadi;The train is late|Poyezd kechikyapti;Here is my passport|Mana mening pasportim;Have a nice trip|Oq yo‘l']]],
['Nemis tili','DE','de-DE',[
['Salomlashuv','Guten Morgen|Xayrli tong;Guten Abend|Xayrli kech;Danke|Rahmat;Auf Wiedersehen|Xayr;Willkommen|Xush kelibsiz;Gute Nacht|Xayrli tun'],
['Maktab','das Buch|kitob;der Stift|ruchka;die Schule|maktab;der Lehrer|o‘qituvchi;das Heft|daftar;die Frage|savol'],
['Kun tartibi','Ich lerne Deutsch|Men nemis tilini o‘rganyapman;Wir spielen Fußball|Biz futbol o‘ynaymiz;Ich trinke Wasser|Men suv ichaman;Sie liest gern|U o‘qishni yoqtiradi;Ich bin müde|Men charchadim;Wir gehen nach Hause|Biz uyga ketyapmiz'],
['Shaharda','Wo ist der Bahnhof|Vokzal qayerda;Ich brauche Hilfe|Menga yordam kerak;Was kostet das|Bu qancha turadi;Der Bus kommt|Avtobus kelyapti;Ich wohne hier|Men shu yerda yashayman;Gehen Sie geradeaus|To‘g‘ri yuring']]],
['Matematika','π','',[
['Hisoblash','9 + 8|17|9 ga 1, so‘ng 7 qo‘shing.;42 ÷ 6|7|6 × 7 = 42.;8 × 6|48|8 ni olti marta qo‘shing.;25 − 12|13|Avval 10, keyin 2 ni ayiring.;3 + 4 × 5|23|Avval ko‘paytirish bajariladi.;6²|36|6 × 6 = 36.'],
['Tenglamalar · x ni toping','2x + 3 = 15|6|(15 − 3) ÷ 2;3x − 4 = 11|5|(11 + 4) ÷ 3;x ÷ 4 = 3|12|3 × 4;5x = 40|8|40 ÷ 5;x + 9 = 13|4|13 − 9;2(x + 1) = 8|3|8 ÷ 2 − 1'],
['Foizlar','80 ning 25%i|20|80 ÷ 4;50 ning 10%i|5|50 ÷ 10;120 ning 50%i|60|120 ÷ 2;200 ning 15%i|30|200 × 0,15;60 ning 20%i|12|60 ÷ 5;400 ning 2%i|8|400 × 0,02'],
['Geometriya','Tomoni 5 bo‘lgan kvadrat yuzi|25|5²;Tomoni 3 bo‘lgan kvadrat perimetri|12|4 × 3;Katetlar 6 va 8. Gipotenuza?|10|√(36 + 64);Asos 8, balandlik 4. Uchburchak yuzi?|16|8 × 4 ÷ 2;Radius 7. Diametr?|14|2 × 7;Tomonlari 3 va 6. To‘g‘ri to‘rtburchak yuzi?|18|3 × 6']]],
['Ona tili','Aa','',[
['So‘z turkumlari','Kitob|ot|Narsa nomi.;Chiroyli|sifat|Qanday?;Beshta|son|Nechta?;Biz|olmosh|Kishilik olmoshi.;O‘qidi|fe’l|Nima qildi?;Ataylab|ravish|Harakat maqsadini bildiradi.'],
['Kelishiklar','Maktab|bosh|Maxsus qo‘shimchasi yo‘q.;Uyning|qaratqich|−ning;Kitobni|tushum|−ni;Bog‘ga|jo‘nalish|−ga;Sinfda|o‘rin-payt|−da;Shahardan|chiqish|−dan'],
['Antonimni toping','Baland|past;Keng|tor;Yaqin|uzoq;Og‘ir|yengil;Issiq|sovuq;Yorug‘|qorong‘i'],
['Ma’nodoshini toping','Go‘zal|chiroyli;Do‘st|o‘rtoq;Osmon|samo;Yuz|chehra;Vatan|yurt;Quvonch|shodlik']]],
['Mantiq','∞','',[
['Qatorni davom ettiring','2, 4, 8, 16, …|32|Har safar 2 ga ko‘paytiring.;1, 4, 9, 16, …|25|Natural sonlar kvadratlari.;3, 6, 9, 12, …|15|3 qo‘shing.;1, 1, 2, 3, 5, …|8|Oxirgi ikki sonni qo‘shing.;20, 17, 14, 11, 8, …|5|3 ayiring.;1, 3, 6, 10, 15, …|21|Keyingi farq 6.'],
['O‘xshashlik','Qush → uya. Asalari → ?|asalari uyasi|Yashash joyi.;Ko‘z → ko‘rish. Quloq → ?|eshitish|Sezgi vazifasi.;Kitob → o‘qish. Qalam → ?|yozish|Buyum vazifasi.;Kun → tun. Yoz → ?|qish|Qarama-qarshilik.;Baliq → suv. Qush → ?|havo|Harakat muhiti.;Daraxt → barg. Kitob → ?|sahifa|Butun va qism.'],
['Vaqt','Dushanbadan 3 kun keyin|payshanba;Jumadan 2 kun keyin|yakshanba;Yakshanbadan bir kun oldin|shanba;Seshanbadan 7 kun keyin|seshanba;Shanbadan 2 kun oldin|payshanba;Chorshanbadan 5 kun keyin|dushanba'],
['Hisob va mantiq','3 juft qo‘lqopda nechta qo‘lqop bor?|6|3 × 2;4 mushukning nechta oyog‘i bor?|16|4 × 4;5 kishi o‘zaro bir martadan qo‘l berishdi. Jami?|10|5 × 4 ÷ 2;Oilada 4 aka va ularning bitta umumiy singlisi bor. Jami bola?|5|4 + 1;Bir sutkaning uchdan biri necha soat?|8|24 ÷ 3;3 ta kubning jami nechta yuzi bor?|18|3 × 6']]]
].map(([name,icon,lang,units])=>({name,icon,lang,units:units.map(([title,s],i)=>({title,rows:s.split(';').map((r,j)=>{let [q,a,why]=r.split('|');return {q,a,why:why||q+' → '+a,id:i*6+j}})}))}))
if(typeof module!=='undefined')module.exports=courses
