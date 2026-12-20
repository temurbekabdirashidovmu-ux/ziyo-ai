'use strict'
// Each index maps to a deterministic exercise, so offline review uses the same answer.
function atlasBank(c,i){
 if(!Number.isInteger(i)||i<0||i>=3000||![0,1,2,3,4].includes(c))throw RangeError()
 const t=i%5,extra=i>=1200,n=Math.floor((extra?i-1200:i)/5),width=extra?30:20,a=n%width+2,b=Math.floor(n/width)+2
 const pick=(s,k)=>s.split('|')[k]
 function item(q,ans,options,why,topic){
 const choices=[...new Set([ans,...options].map(String))].slice(0,4)
 return {i,q,a:String(ans),choices,why,topic,t}
 }
 const num=(q,x,why,topic)=>{
 const delta=[-1,1,-2,2,3,-3,4,-4].filter(d=>topic==='Funksiya'||(x+d>=0&&(topic!=='Vaqt'||x+d<24)))
 return item(q,x,delta.map((_,j)=>x+delta[(i+j)%delta.length]),why,topic)
 }
 if(c<2){
 const de=c===1
 const names='Ali|Sara|Lola|Amir|Zara|Olim|Nina|Lina|Timur|Aziz|Nora|Kamol|Dina|Sami|Emma|Asal|Bilol|Anvar|Anna|Samir'
 const who=pick(names+'|Laylo|Karim|Lena|Bobur|Sardor|Malika|Akmal|Mira|Sofia|Dilnoza',a-2),j=b-2
 const verbs=[
 ['reads|buys|sells|finds|brings|counts|draws|sees|needs|has|takes|chooses','liest|kauft|verkauft|findet|bringt|zählt|zeichnet|sieht|braucht|hat|nimmt|wählt','o‘qiydi|sotib oladi|sotadi|topadi|olib keladi|sanaydi|chizadi|ko‘radi|kerak bo‘ladi|ega|oladi|tanlaydi'],
 ['apples|books|pens|flowers|tickets|oranges|balls|bananas|chairs|pencils|maps|bags','Äpfel|Bücher|Stifte|Blumen|Karten|Orangen|Bälle|Bananen|Stühle|Bleistifte|Landkarten|Taschen','olma|kitob|ruchka|gul|chipta|apelsin|to‘p|banan|stul|qalam|xarita|sumka'],
 ['red|blue|green|white|black|yellow|brown|grey|pink|purple|orange|silver','rot|blau|grün|weiß|schwarz|gelb|braun|grau|rosa|lila|orange|silbern','qizil|ko‘k|yashil|oq|qora|sariq|jigarrang|kulrang|pushti|binafsha|to‘q sariq|kumushrang'],
 ['at school|at home|in the park|in the library|at the station|in the garden|in the kitchen|in the museum|at the airport|on the bus|in the shop|at the cinema','in der Schule|zu Hause|im Park|in der Bibliothek|am Bahnhof|im Garten|in der Küche|im Museum|am Flughafen|im Bus|im Laden|im Kino','maktabda|uyda|bog‘da|kutubxonada|vokzalda|hovlida|oshxonada|muzeyda|aeroportda|avtobusda|do‘konda|kinoteatrda'],
 ['January|February|March|April|May|June|July|August|September|October|November|December','Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember','yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr']
 ][t]
 const k=(a+j)%12,word=pick(verbs[c],j),answer=pick(verbs[2],j)
 if(extra){
 const objects=['Bücher','Bücher','Bücher','Bücher','Bücher','Bücher','Bilder','Bilder','Bücher','Bücher','Bücher','Bücher']
 const obj=de?objects[j]:(j===6||j===7?'pictures':'books')

 const line=[who+' ___ '+a+' '+obj+'.',who+(de?' verkauft ':' sells ')+a+' ___.',de?'Der Ball von '+who+' ist ___.':who+'’s ball is ___.',who+(de?' wartet ___.':' waits ___.'),who+(de?' reist im ___.':' travels in ___.')][t]
 const hint=[answer,answer,answer,answer+' kutmoqda',answer+' oyida'][t]
 const options=[1,3,5,7].map(x=>pick(verbs[c],(j+x)%12))
 return item(line+' · «'+hint+'» ma’nosiga mos so‘zni tanlang.',word,options,word+' — '+answer+'. '+line.replace('___',word),pick('Fe’llar|Otlar|Ranglar|Joy|Oylar',t))
 }
 const line=[who+' '+word+' '+(j===6||j===7?(de?a+' Bilder.':a+' pictures.'):(de?a+' Bücher.':a+' books.')),who+(de?' kauft ':' buys ')+a+' '+word+'.',de?'Das Auto von '+who+' ist '+word+'.':who+'’s car is '+word+'.',who+(de?' ist ':' is ')+word+'.',who+(de?' reist am '+a+'. '+word:' travels on '+a+' '+word)+'.'][t]
 const prompt=['Fe’lning ma’nosini toping','Nima sotib olindi?','Mashina qanday rangda?',who+' qayerda?','Safar qaysi oyda?'][t]
 return item(line+' · '+prompt,answer,[1,2,3,4,5].map(x=>pick(verbs[2],(j+x+(k%5))%12)),word+' — '+answer,pick('Fe’llar|Otlar|Ranglar|Joy|Oylar',t))
 }
 if(extra&&c===2){
 switch(t){
 case 0:return num('('+a+' + '+b+') × '+b,(a+b)*b,'Avval qavs: '+(a+b)+'. So‘ng '+b+' ga ko‘paytiring.','Amallar')
 case 1:return num(b+'x − '+a+' = '+(b*a-a)+'. x = ?',a,'Ikki tomonga '+a+' ni qo‘shing. '+b*a+' ni '+b+' ga bo‘ling.','Algebra')
 case 2:return num(a*20+' so‘mlik mahsulotga '+b*5+'% chegirma berildi. Yangi narx necha so‘m?',a*(20-b),'Chegirma '+a*b+' so‘m. Uni '+a*20+' dan ayiring.','Foiz')
 case 3:return num('Asosi '+2*a+' sm, balandligi '+b+' sm bo‘lgan uchburchak yuzi (sm²)?',a*b,'Asosni balandlikka ko‘paytirib, ikkiga bo‘ling: '+2*a+' × '+b+' ÷ 2.','Geometriya')
 case 4:return num('g(x) = x² + '+b+'x. g('+a+') = ?',a*(a+b),'x o‘rniga '+a+' ni qo‘ying: '+a*a+' + '+a*b+'.','Funksiya')
 }}
 if(extra&&c===4){
 switch(t){
 case 0:return num([a+4*b,a+3*b,a+2*b,a+b].join(', ')+', … Bir xil qadam bilan kamaytiring.',a,'Har safar '+b+' ni ayiring.','Qator')
 case 1:return num('Sportchi boshidan '+a+'-o‘rinda, oxiridan '+b+'-o‘rinda. Jami nechta sportchi bor?',a+b-1,'Sportchi ikki marta sanaldi: '+a+' + '+b+' − 1.','Tartib')
 case 2:return num(a+' xil sharbat va '+b+' xil taomdan bittadan hamda 2 xil mevadan bitta tanlansa, nechta to‘plam tuzish mumkin?',2*a*b,'Har bir juftlik uchun 2 ta meva varianti bor: '+a+' × '+b+' × 2.','Tanlash')
 case 3:return num('Safar '+a+' soat davom etib, soat '+b+':00 da tugadi. Boshlanish soati (0–23)?',(b-a+48)%24,'Tugash soatidan '+a+' ni ayiring. Manfiy bo‘lsa, 24 ni keraklicha qo‘shing.','Vaqt')
 case 4:return num(a+' ta avtomobil va '+b+' ta velosipedda zaxiradan tashqari nechta g‘ildirak bor?',4*a+2*b,'Avtomobillarda '+4*a+' ta, velosipedlarda '+2*b+' ta. Ikkalasini qo‘shing.','Hisob')
 }}
 if(c===2){
 switch(t){
 case 0:return num(a+' × '+b+' + '+b,(a+1)*b,'Avval ko‘paytiring, keyin '+b+' ni qo‘shing.','Amallar')
 case 1:return num(b+'x + '+a+' = '+(b*a+a)+'. x = ?',a,'Ikkala tomondan '+a+' ni ayirib, '+b+' ga bo‘ling.','Algebra')
 case 2:return num((a*20)+' ning '+(b*5)+' foizi qancha?',a*b,a*20+' × '+b*5+' ÷ 100','Foiz')
 case 3:return num('Tomonlari '+a+' va '+b+' sm bo‘lgan to‘g‘ri to‘rtburchak perimetri (sm)?',2*(a+b),'P = 2 × ('+a+' + '+b+')','Geometriya')
 case 4:return num('f(x) = x² − '+b+'x. f('+a+') = ?',a*a-a*b,a+'² − '+b+' × '+a,'Funksiya')
 }}
 if(c===3){
 const noun=pick(extra?'bog‘bon|dars|xona|savat|sumka|sandiqcha|piyola|deraza|mashina|avtobus|bekat|tosh|oyna|ko‘prikcha|xat|qog‘oz|daraxtzor|sportchi|o‘yin|osmon|sayyoh|rasm|qishloqcha|bino|maktub|bahor|xonanda|gazeta|quti|oila':'kitob|daftar|maktab|qalam|hovli|uy|sinf|shahar|gul|bola|o‘quvchi|ustoz|do‘st|xonadon|ko‘cha|maydon|daryo|daraxt|javon|kutubxona',a-2)
 const adj=pick('bu|shu|o‘sha|ana shu|mana bu|qaysi|har bir|boshqa|birinchi|ikkinchi|uchinchi|oxirgi',b-2)
 const suf=['ning','ni','ga','da','dan'],cases=['Qaratqich','Tushum','Jo‘nalish','O‘rin-payt','Chiqish']
 const word=noun+suf[t]
 const stem='«'+adj+' '+word+'»'
 if(b%3===0)return item(stem+' · Kelishik qo‘shimchasini ajrating.','−'+suf[t],suf.map(x=>'−'+x),'Asos: '+noun+'. '+cases[t]+' kelishigi.',cases[t])
 if(b%3===1)return item('«'+adj+' '+noun+'» · '+cases[t]+' kelishigiga o‘tkazing.',word,suf.map(x=>noun+x),'Asos: '+noun+'. Qo‘shimcha: −'+suf[t],cases[t])
 return item(stem+' birikmasida «'+word+'» qaysi kelishikda?',cases[t],cases.filter((_,x)=>x!==t).sort((x,y)=>((cases.indexOf(x)+b)%5)-((cases.indexOf(y)+b)%5)), '−'+suf[t]+' — '+cases[t].toLowerCase()+' kelishigi qo‘shimchasi.',cases[t])
 }
 switch(t){
 case 0:return num([a,a+b,a+2*b,a+3*b].join(', ')+', … Bir xil qadam bilan davom eting.',a+4*b,'Har safar '+b+' qo‘shiladi.','Qator')
 case 1:return num('Navbatda sizdan oldin '+a+', keyin '+b+' kishi bor. Jami nechta kishi?',a+b+1,'O‘zingizni ham qo‘shing.','Tartib')
 case 2:return num(a+' xil ko‘ylak va '+b+' xil shimdan nechta turli juftlik tuziladi?',a*b,'Har bir ko‘ylak uchun '+b+' tanlov bor.','Tanlash')
 case 3:return num('Soat '+a+':00. '+b+' soat o‘tib soat necha bo‘ladi? (0–23)',(a+b)%24,'24 soatdan keyin hisob noldan boshlanadi.','Vaqt')
 case 4:return num(a+' ta velosiped va '+b+' ta uch g‘ildirakli velosipedda jami nechta g‘ildirak bor?',2*a+3*b,'2 × '+a+' + 3 × '+b,'Hisob')
 }
}
atlasBank.size=3000
if(typeof module!=='undefined')module.exports=atlasBank
