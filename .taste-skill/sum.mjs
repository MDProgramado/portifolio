import fs from 'node:fs';
const p = process.argv[2];
let buf = fs.readFileSync(p);
let txt;
if (buf[0] === 0xff && buf[1] === 0xfe) txt = buf.toString('utf16le').slice(1);
else if (buf[0] === 0xef) txt = buf.toString('utf8').replace(/^\ufeff/, '');
else txt = buf.toString('utf8');
const j = JSON.parse(txt);
for (const s of j) {
  console.log('== ' + s.size + ' screen=' + s.screen);
  for (const x of s.sections) {
    const w = x.where.split(' section')[0];
    console.log('  ' + w + ' top=' + x.top + ' h=' + x.height + ' c=' + x.content + ' fill=' + (100 * x.content / x.height).toFixed(0) + '%');
  }
  for (const f of s.findings) console.log('  FAULT ' + f.rule + ' | ' + f.where.split(' section')[0] + ' | ' + f.detail);
}
