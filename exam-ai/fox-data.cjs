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
const extraLessons=[
[
['Sport va jamoa','goalkeeper|darvozabon;defender|himoyachi;whistle|hushtak;victory|g‘alaba;teammate|jamoadosh;referee|hakam'],
['Tabiat','waterfall|sharshara;forest|o‘rmon;island|orol;thunder|momaqaldiroq;climate|iqlim;desert|cho‘l'],
['O‘tgan zamon','I went home|Men uyga ketdim;She won the race|U poygada g‘olib bo‘ldi;We saw a fox|Biz tulkini ko‘rdik;He broke the glass|U stakanni sindirdi;They found my key|Ular kalitimni topishdi;I wrote a letter|Men xat yozdim'],
['Fikr bildirish','I agree with you|Fikringizga qo‘shilaman;It depends on the situation|Bu vaziyatga bog‘liq;I am not sure|Ishonchim komil emas;What do you think|Siz nima deb o‘ylaysiz;That sounds interesting|Bu qiziqarli tuyuladi;I have another idea|Menda boshqa fikr bor'],
['Phrasal verbs','give up trying|urinishdan voz kechmoq;look after a child|bolaga qaramoq;turn off the light|chiroqni o‘chirmoq;pick up the phone|go‘shakni ko‘tarmoq;find out the truth|haqiqatni bilib olmoq;put off a meeting|uchrashuvni kechiktirmoq'],
['Akademik til','reliable evidence|ishonchli dalil;long-term impact|uzoq muddatli ta’sir;significant increase|sezilarli o‘sish;common misconception|keng tarqalgan noto‘g‘ri tushuncha;draw a conclusion|xulosa chiqarmoq;conduct research|tadqiqot o‘tkazmoq']
],[
['Sport','der Torwart|darvozabon;der Ball|to‘p;das Spiel|o‘yin;die Mannschaft|jamoa;der Sieg|g‘alaba;das Stadion|stadion'],
['Tabiat','der Berg|tog‘;der Fluss|daryo;der Wald|o‘rmon;die Sonne|quyosh;die Wolke|bulut;das Meer|dengiz'],
['Oila','meine Mutter|onam;mein Vater|otam;meine Eltern|ota-onam;mein Bruder|akam yoki ukam;meine Schwester|opam yoki singlim;meine Großeltern|buvim va bobom'],
['Ovqatlanish','Ich möchte Tee|Men choy xohlayman;Die Suppe ist heiß|Sho‘rva issiq;Das Brot ist frisch|Non yangi;Wir essen zusammen|Biz birga ovqatlanamiz;Das schmeckt gut|Bu mazali;Die Rechnung bitte|Hisobni bering iltimos'],
['Vaqt','heute Abend|bugun kechqurun;morgen früh|ertaga ertalab;jeden Montag|har dushanba;letzte Woche|o‘tgan hafta;in zwei Stunden|ikki soatdan keyin;um halb acht|soat yetti yarimda'],
['Suhbat','Ich verstehe das nicht|Men buni tushunmayapman;Können Sie das wiederholen|Buni takrorlay olasizmi;Ich habe eine Frage|Menda savol bor;Wie geht es dir|Ahvoling qanday;Es tut mir leid|Kechirasiz;Ich bin einverstanden|Men roziman']
],[
['Oddiy kasrlar','1/2 + 1/4|3/4|Umumiy maxraj 4.;2/3 − 1/3|1/3|Suratlarni ayiring.;3/5 × 10|6|30 ni 5 ga bo‘ling.;3/4 ÷ 3|1/4|3/4 ni 1/3 ga ko‘paytiring.;7/8 − 1/8|3/4|6/8 ni qisqartiring.;1/6 + 1/3|1/2|3/6 ni qisqartiring.'],
['Daraja va ildiz','√144|12|12 × 12 = 144.;2⁵|32|2 ni besh marta ko‘paytuvchi qilib yozing.;3³|27|9 × 3;√81|9|9² = 81.;5⁰|1|Noldan farqli sonning nolinchi darajasi 1.;2³ × 2²|32|Ko‘rsatkichlarni qo‘shing.'],
['Manfiy sonlar','−8 + 3|−5|Noldan chapda 5 qadam.;−3 × (−4)|12|Ikki manfiy ko‘paytmasi musbat.;7 − 12|−5|12 soni 7 dan 5 ta katta.;−18 ÷ 3|−6|Ishoralar turlicha.;−2 − 7|−9|2 va 7 ni qo‘shib minus qo‘ying.;−4 + 10|6|10 dan 4 ni ayiring.'],
['Funksiyalar','f(x) = 2x + 1. f(4) = ?|9|2 × 4 + 1;f(x) = x². f(−3) = ?|9|(−3)² = 9.;f(x) = x − 5. f(2) = ?|−3|2 − 5;f(x) = 3x. f(0) = ?|0|3 × 0;f(x) = 10 − x. f(6) = ?|4|10 − 6;f(x) = x² + 2. f(2) = ?|6|4 + 2'],
['Kvadrat tenglamalar','x² = 49. Musbat ildiz?|7|7² = 49.;x² − 5x + 6 = 0. Ildizlar yig‘indisi?|5|Viyet teoremasi bo‘yicha −b/a.;x² − 7x + 10 = 0. Ildizlar ko‘paytmasi?|10|Viyet teoremasi bo‘yicha c/a.;x² + 4x + 4 = 0. x = ?|−2|(x + 2)² = 0.;x² − 9 = 0. Manfiy ildiz?|−3|(−3)² = 9.;x² − 6x + 9 = 0. Diskriminant?|0|36 − 4 × 9 = 0.'],
['Sonlar nazariyasi','EKUB(18, 24)|6|Umumiy bo‘luvchilarning eng kattasi.;EKUK(4, 6)|12|4 × 3 = 6 × 2.;29 ni 5 ga bo‘lgandagi qoldiq|4|29 = 5 × 5 + 4.;Eng kichik tub son|2|Faqat 1 va o‘ziga bo‘linadi.;36 ning musbat bo‘luvchilari soni|9|36 = 2² × 3². (2+1)(2+1).;13 dan keyingi tub son|17|14, 15 va 16 murakkab.']
],[
['Gap bo‘laklari','Bola yugurdi. «Bola»|ega|Kim yugurdi?;Bahor keldi. «Keldi»|kesim|Bahor nima qildi?;Men kitobni oldim. «Kitobni»|to‘ldiruvchi|Nimani oldim?;Qizil gul ochildi. «Qizil»|aniqlovchi|Qanday gul?;Biz kecha keldik. «Kecha»|hol|Qachon keldik?;U tez yurdi. «Tez»|hol|Qanday yurdi?'],
['Ot ma’nosi','Duradgor|shaxs oti;Qalam|narsa oti;Toshkent|joy nomi;Xursandchilik|mavhum ot;Shifokor|shaxs oti;Daftar|narsa oti'],
['Sifat darajalari','Chiroyli|oddiy;Kattaroq|qiyosiy;Eng baland|orttirma;Ko‘kimtir|ozaytirma;Yaxshiroq|qiyosiy;Juda shirin|orttirma'],
['Olmoshlar','Men|kishilik;Kim?|so‘roq;Hech kim|bo‘lishsizlik;Allakim|gumon;O‘z|o‘zlik;Hamma|belgilash'],
['So‘z yasalishi','Ishchi so‘zidagi yasovchi|−chi;Gulzor so‘zidagi yasovchi|−zor;Suvsiz so‘zidagi yasovchi|−siz;Aqlli so‘zidagi yasovchi|−li;Do‘stlik so‘zidagi yasovchi|−lik;Paxtakor so‘zidagi yasovchi|−kor'],
['Badiiy vositalar','Yuzi oydek yorug‘|tashbeh|−dek bilan o‘xshatish.;Shamol menga ertak aytdi|jonlantirish|Insonga xos harakat.;Ko‘z yoshimdan dengiz hosil bo‘ldi|mubolag‘a|Bo‘rttirib tasvirlash.;Yaxshi topib gapirar, yomon qopib|tazod|Yaxshi va yomon zid ma’noli.;Suvdek tiniq|tashbeh|O‘xshatish.;Quyosh kulib uyg‘ondi|jonlantirish|Quyoshga inson xususiyati berilgan.']
],[
['Sonlar zanjiri','1, 3, 9, 27, …|81|3 ga ko‘paytiring.;50, 45, 40, 35, …|30|5 ayiring.;2, 6, 12, 20, …|30|Keyingi farq 10.;2, 5, 11, 23, …|47|Ikkiga ko‘paytirib 1 qo‘shing.;64, 32, 16, …|8|2 ga bo‘ling.;4, 7, 11, 16, …|22|3, 4, 5, 6 qo‘shiladi.'],
['Soat va daqiqa','14:20 dan 50 daqiqa keyin|15:10|40 daqiqada 15:00 bo‘ladi.;09:30 dan 45 daqiqa oldin|08:45|30 va 15 daqiqa ayiring.;23:50 dan 25 daqiqa keyin|00:15|Yangi kun boshlanadi.;12:15 dan 90 daqiqa keyin|13:45|1 soat 30 daqiqa qo‘shing.;18:00 dan 100 daqiqa oldin|16:20|1 soat 40 daqiqa ayiring.;06:45 dan 35 daqiqa keyin|07:20|15 va 20 daqiqa qo‘shing.'],
['Tartib','Poygada ikkinchi o‘rindagini quvdingiz. O‘rningiz?|2|Uning o‘rniga o‘tdingiz.;Oldingizda 4 kishi bor. Nechinchisiz?|5|4 + 1;7 kishilik qatorning o‘rtasi nechanchi?|4|Ikki tomonda 3 tadan.;10 kishidan oxiridan uchinchi oldindan nechanchi?|8|10 − 3 + 1;Oldinda 2, orqada 3 odam. Jami?|6|O‘zingizni ham qo‘shing.;15 kishidan oldindan oltinchi oxiridan nechanchi?|10|15 − 6 + 1'],
['Harflar · ingliz alifbosi','A, C, E, …|G|Bir harf tashlang.;Z, Y, X, …|W|Teskari tartib.;B, E, H, …|K|Uch qadam oldinga.;A, B, D, G, …|K|Keyingi qadam 4.;P, N, L, …|J|Ikki qadam orqaga.;C, F, I, …|L|Uch qadam oldinga.'],
['Vazn','1 kg paxta necha gramm?|1000|1 kg = 1000 g.;Yarim kilogramm necha gramm?|500|1000 ÷ 2;4 ta 250 g paket jami necha kg?|1|4 × 250 = 1000 g.;2 kg dan 800 g olindi. Necha gramm qoldi?|1200|2000 − 800;3 kg olma 6 kishiga teng bo‘lindi. Har biriga necha gramm?|500|3000 ÷ 6;1 kg ning choragi necha gramm?|250|1000 ÷ 4'],
['Kombinatorika','3 xil ko‘ylak va 4 xil shim. Necha juftlik?|12|3 × 4;3 ta turli kitobni nechta tartibda qo‘yish mumkin?|6|3 × 2 × 1;4 jamoadan har biri boshqalari bilan bir martadan o‘ynaydi. Jami o‘yin?|6|4 × 3 ÷ 2;2 xil sharbat va 5 xil shirinlikdan bir juft tanlash usullari?|10|2 × 5;Tanga 3 marta tashlansa nechta turli ketma-ketlik bor?|8|2³;5 o‘quvchidan sardor va yordamchi tanlash usullari?|20|5 × 4']
]]
extraLessons.forEach((units,c)=>units.forEach(([title,s])=>{
 const id=courses[c].units.length*6
 courses[c].units.push({title,rows:s.split(';').map((t,j)=>{const [q,a,why]=t.split('|');return {id:id+j,q,a,why:why||q+' → '+a}})})
}))
