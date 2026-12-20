# Exam AI Fox · Xcode 1.1

## Mac’da ochish
ZIP arxivni to‘liq chiqaring. App.xcworkspace faylini Xcode bilan oching. Yuqoridagi sxemalar qatoridan ExamAI va iPhone Simulator qurilmasini tanlab, Run tugmasini bosing. App.xcodeproj faylini alohida ochsangiz, bog‘langan kutubxonalar topilmasligi mumkin.

Loyihaga veb-fayllar, mahalliy kutubxonalar, beshta CocoaPods komponenti va ularning litsenziyalari kiritilgan. Birinchi ishga tushirish uchun npm yoki pod install shart emas. Xcode va iOS Simulator o‘rnatilgan bo‘lishi kerak.

## Sinov
Simulator.command fayli simulyator uchun dastur yig‘adi va ishga tushiradi. 9 ta bo‘lim, 5 ta fan va 3 ta mahalliy plagin ko‘ringanda Output katalogida ekran tasvirini va simulyator uchun ZIP paketini saqlaydi. Bu sinov fonetik aniqlikni yoki telefonga bildirishnoma kelishini tekshirmaydi.

DeviceBuild.command iPhone uchun imzosiz Release kompilyatsiyasini va ARM64 mavjudligini tekshiradi. Bu natijani telefonga to‘g‘ridan-to‘g‘ri o‘rnatib bo‘lmaydi. Terminalda buyruqlarni loyiha papkasidan bash Simulator.command yoki bash DeviceBuild.command orqali chaqirish ham mumkin.

## iPhone’da sinash
Xcode sozlamalaridagi Apple Accounts orqali hisobingizni ulang. App target ichidagi Signing & Capabilities bo‘limida Team tanlang va Automatically manage signing belgisini qoldiring. Agar com.examaitemur.fox sizning jamoangizda mavjud bo‘lmasa, jamoaga tegishli noyob Bundle Identifier tanlang. iPhone’ni ulang, qurilmani tanlang va Run bosing. Telefon va mikrofon ruxsatlarini faqat o‘zingiz mos deb topsangiz bering.

App Store Connect yoki TestFlight uchun tegishli Apple Developer jamoasi bilan Product → Archive, keyin Distribute App ishlatiladi. Sertifikatlar, parollar va shaxsiy imzolash kalitlari ushbu paketga kiritilmagan.

## Amaliy tekshiruv
- Internetni o‘chirib asosiy dars va moslashuvchan mashqni oching. Natijani ilovani yopib, qayta ochgandan so‘ng tekshiring.
- Talaffuzda matnni takrorlang, qo‘shimcha so‘z kiriting va matndagi tafovutni tekshiring. Nutqni tanish qurilma yoki Apple xizmatiga bog‘liq.
- Eslatmani telefon vaqti bo‘yicha ikki daqiqa keyinga belgilang, ekranni qulflang va xabarni tekshiring. Keyin eslatmani o‘chiring.
- Onlayn tugmasi saytdagi akademiyaga olib boradi. Mahalliy natijalar qurilmada qoladi. Hisob bilan ishlaydigan xizmatlar uchun saytga kiring.

## Holat
Linux muhitida loyiha tuzilishi, plaginlar, Swift sintaksisi, veb interfeys va sinov ma’lumotlari bilan ko‘prik chaqiruvlari tekshirildi. Mac orqali yig‘ish va haqiqiy qurilmada imzolash alohida bosqichlardir. .github/workflows/fox-ios.yml fayli faqat ushbu loyiha GitHub’ga tegishli ruxsat bilan joylanganida ishlatiladi.
