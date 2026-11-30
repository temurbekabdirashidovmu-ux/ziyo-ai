# Ziyo AI

O‘zbekcha interfeysli AI chat. Suhbat tarixi brauzerda saqlanadi.

## Mahalliy ishga tushirish

Node.js 24 bilan `npm ci`, so‘ng `npm run dev`. AI javoblari uchun server jarayoniga `GEMINI_API_KEY` va `GEMINI_MODEL` muhit o‘zgaruvchilarini bering. Model nomi Gemini API hisobingizdagi chat modeliga mos bo‘lsin. Kalitni GitHubʼga yuklamang.

## Render

Kodni GitHub repozitoriysiga yuklang va Render’da shu repozitoriydan Blueprint yarating. `render.yaml` build va start buyruqlarini belgilaydi. Render environment sozlamalarida `GEMINI_API_KEY` va `GEMINI_MODEL` qiymatlarini kiriting. Deploydan so‘ng chatga oddiy savol yuborib tekshiring.

`npm test` input tekshiruvlarini ishga tushiradi. `npm run build` Node.js serverini yig‘adi, `npm start` uni ishga tushiradi.
