// node tools/build.js : รวมทุกไฟล์เป็น index.html ไฟล์เดียว  specials.json = [{"names":["ชื่อ"],"text":"ข้อความ"}] เก็บไว้ในเครื่องเท่านั้น
const fs = require('fs'), crypto = require('crypto'), R = __dirname + '/../', rd = f => fs.readFileSync(R + f, 'utf8');
const URL_ = 'https://stephjos666.github.io/christmas-card/';
const f = (fam, w, sub, rng) => { const l = fam.toLowerCase(); return `@font-face{font-family:${fam};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`${R}node_modules/@fontsource/${l}/files/${l}-${sub}-${w}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${rng}}`; };
const T = 'U+0E01-0E5B,U+200C-200D,U+25CC', A = 'U+0000-00FF,U+2000-206F', fonts = ['Charmonman 700', 'Trirong 400', 'Trirong 600'].flatMap(x => { const [a, w] = x.split(' '); return [f(a, w, 'thai', T), f(a, w, 'latin', A)]; }).join('\n');
const norm = s => s.normalize('NFC').toLowerCase().replace(/[\s.\-_~!'"]+/g, ''), sp = {}, file = process.env.SPECIALS || 'specials.json';
if (fs.existsSync(R + file)) for (const x of JSON.parse(rd(file))) for (const n of x.names) { const b = crypto.pbkdf2Sync(norm(n), 'nino-christmas-2026', 60000, 48, 'sha256'), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', b.subarray(16), iv), d = Buffer.concat([c.update(JSON.stringify({ text: x.text }), 'utf8'), c.final(), c.getAuthTag()]); sp[b.subarray(0, 16).toString('hex')] = { iv: iv.toString('base64'), d: d.toString('base64') }; }
let h = rd('src/index.html'), app = rd('src/app.js'); if (!process.env.DEV) app = app.replace(/^\/\*DEV\*\/.*$/m, '');
for (const [k, v] of [['/*URL*/', URL_], ['/*FONTS*/', fonts], ['/*SCENE*/', rd('src/scene.js')], ['/*MESSAGES*/', rd('src/messages.js')], ['/*SPECIAL*/{}', JSON.stringify(sp)], ['/*APP*/', app]]) h = h.replace(k, () => v);
const out = process.env.OUT || R + 'index.html'; fs.writeFileSync(out, h); console.log(out, h.length, 'special', Object.keys(sp).length);
