const {brotliDecompressSync} = require('node:zlib');
const asset = require('./assets.json')['/banks.js'];
const source = brotliDecompressSync(Buffer.from(asset.body, 'base64')).toString();
const [rawBanks, rawLanguages] = source.replace(/^export const banks=/, '').replace(/;$/, '').split(';export const languages=');
const banks = JSON.parse(rawBanks);
const languages = JSON.parse(rawLanguages);
const content = require('./practice-content.json');
const challenge = require('./challenge-packs.cjs');

for (const [bank, variants] of Object.entries(content)) {
  banks[bank] = variants.map(({title, passage, script, questions}, index) => ({
    title,
    passage,
    script,
    audio: script ? '/audio/listening-' + (index + 1) + '.mp3' : undefined,
    questions: questions.map(([q, o, a, why]) => ({q, o, a, why}))
  }));
}

Object.assign(banks, require('./practice-expansion.cjs'));
banks.Matematika=[{title:'Asosiy savollar',questions:banks.Matematika},...require('./math-practice.cjs')];
for(const [bank,packs] of Object.entries({...require('./science-practice.cjs'),...require('./applied-practice.cjs')})){
  banks[bank]=[{title:'Asosiy savollar',questions:banks[bank]},...packs];
}

for(const [bank,packs] of Object.entries(require('./remaining-practice.cjs'))){
  const original=banks[bank]||[];
  const existing=original[0]?.questions?original
    :Array.from({length:Math.ceil(original.length/20)},(_,index)=>({
      title:original.length<=20?'Asosiy savollar':(index+1)+'-paket',
      questions:original.slice(index*20,index*20+20)
    }));
  banks[bank]=[...existing,...packs];
}

banks[challenge.bank]=challenge.packs;
banks[challenge.expandedBank]=challenge.expandedPacks;

function packageCount(entries) {
  return entries[0]?.questions ? entries.length : Math.ceil(entries.length/20);
}

function availableCount(entries, plan) {
  if(entries===challenge.packs)return challenge.counts[plan]||0;
  if(entries===banks['Imtihon uslubi · Matn va dalil'])return ['go','premium'].includes(plan)?entries.length:0;
  const count=packageCount(entries);
  return plan==='premium' ? count : plan==='go' ? Math.min(count,Math.max(1,Math.floor(count/2))) : 0;
}

function largeAvailable(plan) {
  return plan==='premium'?challenge.largePacksPerBank
    :plan==='go'?Math.floor(challenge.largePacksPerBank/2):0;
}

function questionsFor(bank, batch, plan) {
  if(challenge.largeBankIndex.has(bank)){
    return batch<largeAvailable(plan)?challenge.largeQuestions(bank,batch):[];
  }
  if (!Object.hasOwn(banks, bank) || !Number.isInteger(batch) || batch < 0) return [];
  if (batch>=availableCount(banks[bank],plan)) return [];
  if (banks[bank][0]?.questions) return banks[bank][batch].questions;
  return banks[bank].slice(batch * 20, batch * 20 + 20);
}

function banksFor(plan) {
  const entriesByBank=Object.entries(banks).flatMap(([bank,entries])=>{
    const count=availableCount(entries,plan);
    return count ? [[bank,entries.slice(0,entries[0]?.questions?count:count*20)]] : [];
  });
  const count=largeAvailable(plan);
  if(count){
    const descriptors=Array.from({length:count},(_,index)=>({
      title:(index+1)+'-paket · '+(index<largeAvailable('go')?'Go':'Premium'),
      questions:[],
      questionCount:challenge.largePackSize,
      onDemand:true
    }));
    for(const bank of challenge.largeBanks)entriesByBank.push([bank,descriptors]);
  }
  return Object.fromEntries(entriesByBank);
}

const audioAccess=Object.values(banks).flatMap(entries=>entries.flatMap((entry,index)=>entry.audio?[{
  path:entry.audio,go:index<availableCount(entries,'go')
}]:[]));
function canPlayAudio(path,plan) {
  return audioAccess.some(entry=>entry.path===path&&(plan==='premium'||(plan==='go'&&entry.go)));
}

const counts = Object.values(banks).map(entries => entries.reduce((sum, entry) => sum + (entry.questions?.length || 1), 0));
module.exports = {banks, languages, questionsFor, banksFor, canPlayAudio, summary: {languages, total: counts.reduce((a, b) => a + b, 0)+challenge.largeBanks.length*challenge.largePacksPerBank*challenge.largePackSize, bankCount: counts.length+challenge.largeBanks.length}};
