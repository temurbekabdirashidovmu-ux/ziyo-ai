const families=[
 ['Chiziqli tenglamalar', n=>[ `${n+2}x − ${2*n+3} = ${(n+2)*(n+1)-(2*n+3)}. x ni toping.`,n+1,[n,n+2,2*n+3],`Ikki tomonga ${2*n+3} ni qo‘shib, ${n+2} ga bo‘ling.`]],
 ['Foizlar',n=>[`${(n+2)*10000} so‘mlik mahsulotga 15% chegirma berildi. Yangi narx necha so‘m?`,(n+2)*8500,[(n+2)*1500,(n+2)*9000,(n+2)*11500],'To‘lanadigan summa eski narxning 85 foiziga teng.']],
 ['Proporsiyalar',n=>[`${n+3} kg mahsulot ${(n+3)*7000} so‘m. Shu narxda ${n+5} kg qancha turadi?`,(n+5)*7000,[(n+4)*7000,(n+5)*7000+2000,(n+6)*7000],'Jami narxni og‘irlikka bo‘ling, so‘ng yangi og‘irlikka ko‘paytiring.']],
 ['Arifmetik progressiya',n=>[`A₁ = ${n+2} va ayirma ${n+3}. Progressiyaning sakkizinchi hadi nechaga teng?`,8*n+23,[7*n+20,9*n+26,8*n+24],'a₈ = a₁ + 7d formulasi qo‘llanadi.']],
 ['To‘g‘ri to‘rtburchak',n=>[`To‘g‘ri to‘rtburchak uzunligi ${n+8} sm, perimetri ${4*n+24} sm. Yuzini toping (sm²).`,(n+8)*(n+4),[(n+8)*(n+6),(n+7)*(n+4),4*n+24],'Yarim perimetrdan uzunlikni ayirib enini toping, keyin tomonlarni ko‘paytiring.']],
 ['Ehtimollik',n=>[`Qutida ${n+2} oq va ${n+4} qora shar bor. Bir shar tasodifiy olinsa, oq shar chiqish ehtimoli qancha?`,`${n+2}/${2*n+6}`,[`${n+4}/${2*n+6}`,`${n+2}/${n+4}`, '1/2'],'Oq sharlar sonini jami sharlar soniga bo‘ling.']],
 ['O‘rtacha qiymat',n=>[`Uch sonning o‘rtacha qiymati ${n+10}. Ulardan ikkitasi ${n+6} va ${n+8}. Uchinchi sonni toping.`,n+16,[n+12,n+14,n+18],'O‘rtacha qiymatni uchga ko‘paytirib, ma’lum ikki sonning yig‘indisini ayiring.']],
 ['Kvadrat tenglama',n=>[`x² − ${2*n+5}x + ${(n+1)*(n+4)} = 0 tenglamaning katta ildizini toping.`,n+4,[n+1,n+3,n+5],'Ko‘paytmasi ozod hadga, yig‘indisi x oldidagi koeffitsiyentning qarama-qarshisiga teng sonlarni toping.']],
 ['Darajalar',n=>[`2^${n+3} × 2^${n+5} = 2^k bo‘lsa, k ni toping.`,2*n+8,[2*n+7,2*n+9,2*n+10],'Asoslari bir xil darajalar ko‘paytirilsa, ko‘rsatkichlar qo‘shiladi.']],
 ['Chiziqli funksiya',n=>[`f(x) = ${n+2}x + ${n+3}. f(4) ni toping.`,5*n+11,[4*n+8,5*n+10,5*n+12],'x o‘rniga 4 ni qo‘yib, amal tartibiga rioya qiling.']]
];

module.exports=families.flatMap(([topic,make])=>[1,6,11].map((start,variant)=>({
  title:topic+' · '+(variant+1)+'-variant',
  questions:Array.from({length:5},(_,index)=>{
    const [q,answer,wrong,why]=make(start+index);
    const o=wrong.map(String);
    const a=(start+index*3)%4;
    o.splice(a,0,String(answer));
    return {q,o,a,why};
  })
})));
