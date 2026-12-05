const {brotliDecompressSync} = require('node:zlib');
const asset = require('./assets.json')['/banks.js'];
const source = brotliDecompressSync(Buffer.from(asset.body, 'base64')).toString();
const [rawBanks, rawLanguages] = source.replace(/^export const banks=/, '').replace(/;$/, '').split(';export const languages=');
const banks = JSON.parse(rawBanks);
const languages = JSON.parse(rawLanguages);
const content = require('./practice-content.json');

for (const [bank, variants] of Object.entries(content)) {
  banks[bank] = variants.map(({title, passage, script, questions}, index) => ({
    title,
    passage,
    script,
    audio: script ? '/audio/listening-' + (index + 1) + '.mp3' : undefined,
    questions: questions.map(([q, o, a, why]) => ({q, o, a, why}))
  }));
}

function questionsFor(bank, batch) {
  if (!Object.hasOwn(banks, bank) || !Number.isInteger(batch) || batch < 0) return [];
  if (Object.hasOwn(content, bank)) return banks[bank][batch]?.questions || [];
  return banks[bank].slice(batch * 20, batch * 20 + 20);
}

const counts = Object.values(banks).map(entries => entries.reduce((sum, entry) => sum + (entry.questions?.length || 1), 0));
module.exports = {banks, languages, questionsFor, summary: {languages, total: counts.reduce((a, b) => a + b, 0), bankCount: counts.length}};
