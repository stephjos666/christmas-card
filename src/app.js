const $ = i => document.getElementById(i), cv = $('cv'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let L, cx, dark, lite, tw, flakes, state = 'ask', t0 = 0, cur = null, W = 0, H = 0, DPR = 1, spark = [], last = 0;
const el = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
function build(force) {
  const w = innerWidth, h = innerHeight; if (!force && w === W && (h === H || (h < H && document.activeElement === $('in')))) return; // แป้นพิมพ์ขึ้น ไม่ต้องวาดใหม่
  W = w; H = h; DPR = Math.min(devicePixelRatio || 1, 2); L = layout(W, H); cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx = cv.getContext('2d');
  [dark, lite] = [0, 1].map(k => { const c = el(W * DPR, H * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); backdrop(x, L, k); return c; });
  tw = twinkles(L); const r = rng(9), n = Math.round(cl(W * H / 6500, 45, 130)); flakes = Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, z: .4 + r() * r() * 1.5, p: r() * TAU }));
  const s = document.documentElement.style, top = L.side ? 14 : L.star.y + 46 * starK(), bot = L.side ? H - 72 : L.gy - 166 * L.u;
  s.setProperty('--x', (L.side ? W * .27 : W / 2) + 'px'); s.setProperty('--top', top + 'px'); s.setProperty('--mh', Math.max(120, bot - top) + 'px'); s.setProperty('--ask', (L.side ? H * .12 : Math.max(H * .15, 70)) + 'px'); document.body.classList.toggle('side', L.side); if (cur) fit();
}
const starK = () => cl(Math.min(W, H) / 430, .75, 1.35), GO = calm ? .05 : 3.6;
function starAt(k) { const a = L.side ? [W * .045, H * .13] : [W * .13, H * .09], z = [L.star.x, L.star.y], e = ease(k), m = [W * .92, H * .03]; return [(1 - e) ** 2 * a[0] + 2 * e * (1 - e) * m[0] + e * e * z[0], (1 - e) ** 2 * a[1] + 2 * e * (1 - e) * m[1] + e * e * z[1] + Math.sin(e * Math.PI) * H * .05]; }
function frame(ms) {
  requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last); last = t; if (!L) return;
  const el = state === 'ask' ? 0 : t - t0, k = state === 'ask' ? 0 : cl(el / GO), lit = state === 'ask' ? 0 : ease(cl((el - GO * .82) / 1.6));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; if (lit < 1) cx.drawImage(dark, 0, 0); if (lit > 0) { cx.globalAlpha = lit; cx.drawImage(lite, 0, 0); cx.globalAlpha = 1; }
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); drawTwinkles(cx, tw, calm ? 0 : t); beam(cx, L, lit * (.92 + .08 * Math.sin(t * 1.3)));
  const [sx, sy] = starAt(k), s = starK() * mix(.5, 1, ease(k));
  if (k > 0 && k < 1 && !calm) for (let i = 0; i < 2; i++) spark.push({ x: sx + (Math.random() - .5) * 8, y: sy + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 16, vy: 8 + Math.random() * 18, a: 1, r: .8 + Math.random() * 1.6 });
  if (cur && cur.special && state === 'read' && !calm && Math.random() < dt * 7) spark.push({ x: Math.random() * W, y: -6, vx: (Math.random() - .5) * 10, vy: 34 + Math.random() * 30, a: 2.6, r: 1.6 + Math.random() * 2.4, st: 1 });
  spark = spark.filter(p => (p.a -= dt * .55) > 0); cx.fillStyle = '#ffe08f'; for (const p of spark) { p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = Math.min(1, p.a); cx.beginPath(); if (p.st) { const q = p.r * 1.9; cx.moveTo(p.x, p.y - q); cx.quadraticCurveTo(p.x, p.y, p.x + q, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y + q); cx.quadraticCurveTo(p.x, p.y, p.x - q, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y - q); } else cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  bigStar(cx, sx, sy, s, calm ? 0 : t); snow(cx, dt, t);
  if (state === 'go' && el > GO + .5) read(); music();
}
function snow(c, dt, t) { c.fillStyle = '#fff'; for (const f of flakes) { if (!calm) { f.y += (12 + 20 * f.z) * dt; f.x += Math.sin(t * .6 + f.p) * 9 * dt * f.z; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } } c.globalAlpha = .4 + .28 * f.z; c.beginPath(); c.arc(f.x, f.y, 1.15 * f.z + .3, 0, TAU); c.fill(); } c.globalAlpha = 1; }

/* ---------- ชื่อกับข้อความ ---------- */
const norm = s => s.normalize('NFC').toLowerCase().replace(/[\s.\-_~!'"]+/g, '');
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function special(n) { // ข้อความเฉพาะคนถูกเข้ารหัสด้วยชื่อ เปิดได้เมื่อพิมพ์ชื่อตรง
  if (!Object.keys(SPECIAL).length || !window.crypto || !crypto.subtle) return null; const e = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', e.encode(n), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('nino-christmas-2026'), iterations: 60000 }, k, 384));
  const m = SPECIAL[Array.from(b.slice(0, 16), x => x.toString(16).padStart(2, '0')).join('')]; if (!m) return null;
  const a = await crypto.subtle.importKey('raw', b.slice(16), 'AES-GCM', false, ['decrypt']); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(m.iv) }, a, b64(m.d))));
}
async function wish(name) {
  const n = norm(name); let s = null; for (const v of new Set([n, n.replace(/^(พี่|น้อง)/, '')])) if (v && !s) try { s = await special(v); } catch (e) {}
  return s ? { name, text: s.text, special: true } : { name, text: WISHES[hash(n) % WISHES.length], special: false };
}
const sign = u => u.special ? 'เขียนให้โดยเฉพาะ จาก นีโน่' : 'จาก นีโน่';
function fit() { const n = $('nm'), w = $('msg').clientWidth - 8; let s = cl(Math.min(W * .2, H * .1), 40, 96); n.style.fontSize = s + 'px'; n.style.alignSelf = 'center'; const r = n.scrollWidth; if (r > w) n.style.fontSize = s * w / r + 'px'; const c = cx, x = $('tx'), m = $('msg'); x.style.fontSize = ''; let f = parseFloat(getComputedStyle(x).fontSize); c.save(); for (;;) { x.style.fontSize = f + 'px'; c.font = `400 ${f}px Trirong, serif`; x.textContent = lines(c, cur.text, w - 6).join('\n'); if (m.scrollHeight <= m.clientHeight + 1 || f <= 14) break; f -= .5; if (f < 17) n.style.fontSize = Math.min(parseFloat(n.style.fontSize), 46) + 'px'; } c.restore(); }
$('f').onsubmit = async e => {
  e.preventDefault(); if (state !== 'ask') return; const name = $('in').value.replace(/\s+/g, ' ').trim(); if (!norm(name)) { $('em').textContent = 'พิมพ์ชื่อเล่นก่อนนะ'; $('in').focus(); return; }
  audio(); $('em').textContent = ''; state = 'wait'; t0 = performance.now() / 1000 + 1e6; $('in').blur(); cur = await wish(name);
  $('hd').textContent = 'สุขสันต์วันคริสต์มาส'; $('fr').textContent = sign(cur); $('nm').textContent = cur.name; $('tx').textContent = cur.text;
  $('ask').style.opacity = 0; $('msg').hidden = false; $('msg').scrollTop = 0; setTimeout(() => { $('ask').hidden = true; build(); fit(); }, calm ? 0 : 600); fit(); t0 = performance.now() / 1000; state = 'go'; document.body.dataset.s = 'go';
};
function read() { state = 'read'; document.body.dataset.s = 'read'; }
cv.onclick = () => { if (state === 'go') t0 = Math.min(t0, performance.now() / 1000 - GO - .4); };
$('again').onclick = () => { state = 'ask'; cur = null; spark = []; document.body.dataset.s = 'ask'; $('msg').hidden = true; $('ask').hidden = false; $('ask').style.opacity = 1; $('in').value = ''; $('in').focus(); };

/* ---------- บันทึกเป็นรูป ---------- */
function lines(c, s, w) { // ตัดบรรทัดภาษาไทยตามคำ
  const seg = window.Intl && Intl.Segmenter ? x => Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(x), a => a.segment) : x => x.split(/(\s+)/), out = [];
  for (const p of s.split('\n')) { // เลือกจุดตัดที่ช่องว่างก่อน และให้แต่ละบรรทัดยาวใกล้กัน
    const k = seg(p), n = k.length, best = [[0, 0]], full = c.measureText(p).width, goal = Math.min(w, full / Math.ceil(full / w) * 1.02);
    for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) { const l = c.measureText(k.slice(i, j).join('').trim()).width; if (l > w && i < j - 1) break; if (!best[i]) continue; const v = best[i][0] + ((goal - l) / w) ** 2 + .02 + (j < n && k[j].trim() && k[j - 1].trim() ? .5 : 0) + (j < n && k[j].trim() === 'ๆ' ? 9 : 0); if (!best[j] || v < best[j][0]) best[j] = [v, i]; }
    const r = []; for (let j = n; j > 0; j = best[j][1]) r.unshift(k.slice(best[j][1], j).join('').trim()); out.push(...r.filter(Boolean));
  }
  return out;
}
async function card(u, wd = 400, ht = 711) {
  await Promise.all(['700 60px Charmonman', '400 20px Trirong'].map(f => document.fonts.load(f, 'กA')));
  const k = 1080 / wd, c = el(wd * k, ht * k), x = c.getContext('2d'), l = layout(wd, ht); x.scale(k, k); backdrop(x, l, 1); drawTwinkles(x, twinkles(l), 1.3); beam(x, l, 1); bigStar(x, l.star.x, l.star.y, 1, 0);
  const r = rng(4); x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.globalAlpha = .35 + r() * .4; x.beginPath(); x.arc(r() * wd, r() * ht, .5 + r() * 1.5, 0, TAU); x.fill(); } x.globalAlpha = 1;
  x.textAlign = 'center'; x.shadowColor = 'rgba(7,18,46,.85)'; x.shadowBlur = 10 * k; let fs = 18, b; const top = l.star.y + 50, bot = l.gy - 166 * l.u; do { x.font = `400 ${fs}px Trirong, serif`; b = lines(x, u.text, 336); } while (b.length * fs * 1.75 + 158 > bot - top && (fs -= .5) > 9);
  let y = top + Math.max(0, (bot - top - b.length * fs * 1.75 - 150) / 2) + 18; x.fillStyle = '#fdf6e3'; x.font = '400 17px Trirong, serif'; x.fillText('สุขสันต์วันคริสต์มาส', wd / 2, y);
  let ns = 60; x.font = `700 ${ns}px Charmonman, Trirong`; const nw = x.measureText(u.name).width; if (nw > 330) ns *= 330 / nw; x.font = `700 ${ns}px Charmonman, Trirong`; x.fillStyle = '#ffe08f'; y += 74; x.fillText(u.name, wd / 2, y); y += 40; x.fillStyle = '#fdf6e3'; x.font = `400 ${fs}px Trirong, serif`; for (const s of b) { x.fillText(s, wd / 2, y); y += fs * 1.75; }
  x.font = '700 23px Charmonman, Trirong'; x.fillStyle = '#ffe9b0'; x.fillText(sign(u), wd / 2, y + 10); return c;
}
let file = null;
$('save').onclick = async () => { const b = $('save'); b.disabled = true; try { const c = await card(cur), bl = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)); file = new File([bl], 'christmas-card.jpg', { type: 'image/jpeg' }); $('im').src = c.toDataURL('image/jpeg', .93); $('sv').showModal(); } finally { b.disabled = false; } };
$('sh').onclick = async () => { try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { return; } const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); };
$('cx').onclick = () => $('sv').close();

/* ---------- เพลง Silent Night เปียโนสองมือ ทำนองของ Gruber ค.ศ. 1818 ---------- */
const Q = .37, G = 'G43A41G42|E46|G43A41G42|E46|D54D52|B46|C54C52|G46|A44A42|C53B41A42|G43A41G42|E46|A44A42|C53B41A42|G43A41G42|E46|D54D52|F53D51B42|C56|E56|C52G42E42|G43F41D42|C46|C46'.split('|'), CH = 'CCCCGGCCFFCCFFCCGGCCCGCC';
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LH = { C: [36, 43, 52, 55, 52, 43], F: [41, 48, 53, 57, 53, 48], G: [43, 50, 53, 59, 53, 50] };
let ac = null, bus, on = true, bar = 0, bt = 0; try { on = localStorage.getItem('card_music') !== '0'; } catch (e) {}
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); bus = ac.createGain(); bus.gain.value = on ? .8 : 0; const cp = ac.createDynamicsCompressor(); bus.connect(cp); cp.connect(ac.destination); const n = ac.sampleRate * 2.4, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); } const rv = ac.createConvolver(), g = ac.createGain(); rv.buffer = b; g.gain.value = .28; bus.connect(rv); rv.connect(g); g.connect(cp); bt = ac.currentTime + .4; }
  if (ac.state !== 'running') ac.resume();
}
function key(m, t, d, v) { const f = 440 * 2 ** ((m - 69) / 12), g = ac.createGain(), z = d + .9; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .007); g.gain.exponentialRampToValueAtTime(v * .4, t + .22); g.gain.exponentialRampToValueAtTime(.0003, t + z); g.connect(bus); for (const [h, a] of [[1, 1], [2, .34], [3, .13], [4, .06]]) { if (f * h > 6000) break; const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * h * (1 + .0003 * h * h); e.gain.value = a; o.connect(e); e.connect(g); o.start(t); o.stop(t + z); } }
function music() {
  if (!ac || ac.state !== 'running' || document.hidden) return; if (bt < ac.currentTime) bt = ac.currentTime + .1;
  while (bt < ac.currentTime + 1.2) { let t = bt; for (const x of G[bar].match(/[A-G]\d\d/g)) { const m = 12 * (+x[1] + 1) + NOTE[x[0]], l = +x[2] * Q; key(m, t, l, .3); t += l; } LH[CH[bar]].forEach((m, i) => key(m, bt + i * Q, Q * 1.8, i ? .085 : .15)); bt += 6 * Q; bar = (bar + 1) % 24; if (!bar) bt += Q * 6; }
}
function mu() { $('mu').textContent = on ? 'เพลง เปิด' : 'เพลง ปิด'; $('mu').setAttribute('aria-pressed', on); }
$('mu').onclick = () => { on = ac || !on ? !on : on; if (!ac && on) audio(); if (ac) { audio(); bus.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .06); } try { localStorage.setItem('card_music', on ? '1' : '0'); } catch (e) {} mu(); }; mu();
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
document.fonts.load('400 20px Trirong', 'กA').then(() => cur && fit()); addEventListener('resize', () => build()); build(); requestAnimationFrame(frame);
/*DEV*/Object.assign(window, { __c: { card, wish, hash, norm, bars: () => G.map(b => b.match(/[A-G]\d\d/g).reduce((a, x) => a + +x[2], 0)), get s() { return state; } } });
