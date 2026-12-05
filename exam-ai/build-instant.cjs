const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'instant-dist');
fs.mkdirSync(output, {recursive:true});
fs.copyFileSync(path.join(__dirname, 'instant-index.html'), path.join(output, 'index.html'));
fs.copyFileSync(path.join(__dirname, 'privacy.html'), path.join(output, 'privacy.html'));
