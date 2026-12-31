// node newyear/build.js : รวมเป็น newyear/index.html ไฟล์เดียว  specials.json เก็บในเครื่องเท่านั้น ไม่ขึ้น GitHub
const fs = require('fs'), crypto = require('crypto'), D = __dirname + '/', rd = f => fs.readFileSync(D + f, 'utf8');
const f = (fam, w, sub, r) => { const l = fam.toLowerCase(); return `@font-face{font-family:${fam};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`${D}../node_modules/@fontsource/${l}/files/${l}-${sub}-${w}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${r}}`; };
const fonts = [['Charm', 700], ['Niramit', 400], ['Niramit', 600]].flatMap(([a, w]) => [f(a, w, 'thai', 'U+0E01-0E5B,U+200C-200D,U+25CC'), f(a, w, 'latin', 'U+0000-00FF,U+2000-206F')]).join('\n');
const norm = s => s.normalize('NFC').toLowerCase().replace(/[\s.\-_~!'"’]+/g, ''), sp = {}, L = 900;
for (const x of JSON.parse(rd('specials.json'))) for (const n of x.names) {
  let p = Buffer.from(JSON.stringify({ text: x.text })); if (p.length > L) throw Error('ยาวเกิน ' + n); p = Buffer.concat([p, Buffer.alloc(L - p.length, 32)]); // ยาวเท่ากันหมด เดาจากความยาวไม่ได้
  const b = crypto.pbkdf2Sync(norm(n), 'nino-newyear-2027', 60000, 48, 'sha256'), k = b.subarray(0, 16).toString('hex'), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', b.subarray(16), iv); if (sp[k]) throw Error('ชื่อซ้ำ ' + n);
  sp[k] = { iv: iv.toString('base64'), d: Buffer.concat([c.update(p), c.final(), c.getAuthTag()]).toString('base64') };
}
const sorted = Object.fromEntries(Object.entries(sp).sort());
let h = rd('page.html'); for (const [k, v] of [['/*URL*/', 'https://stephjos666.github.io/christmas-card/newyear/'], ['/*FONTS*/', fonts], ['/*WISHES*/', rd('wishes.js')], ['/*SPECIAL*/{}', JSON.stringify(sorted)], ['/*APP*/', rd('app.js')]]) h = h.replace(k, () => v);
fs.writeFileSync(D + 'index.html', h); console.log(h.length, 'names', Object.keys(sp).length);
