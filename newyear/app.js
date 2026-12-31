const $ = i => document.getElementById(i), TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LAN = /[?&]lantern\b/.test(location.search); // แบบโคมลอยใต้แสงจันทร์ เปิดด้วย ?lantern
if (LAN) document.body.classList.add('lan');
const cv = $('cv'), g = cv.getContext('2d'), COL = LAN ? ['#ffc38a', '#ff9f8f', '#ffd9b0', '#ffb6a8', '#ffcfa0', '#fff0de'] : ['#ffd27a', '#ff8d78', '#8fe3cf', '#a9c4ff', '#ffb3d1', '#fff1cf'], RISE = calm ? 0 : LAN ? .35 : 1.15, FORM = calm ? .01 : LAN ? 2.7 : 1.25, INK = LAN ? '#ffe6d2' : '#ffdf9c';
let W = 0, H = 0, D = 1, wy = 0, bg, state = 'ask', cur = null, t0 = 0, now = 0, last = 0, sparks = [], rockets = [], next = .3, name = null;
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

/* ---------- ความกว้างข้อความ วัดจากตัวหนังสือจริงบนหน้า เพราะ Safari บางเครื่องจัดกลางใน canvas ไม่ได้ ---------- */
const ruler = $('rl').firstChild, wc = new Map();
const tw = (s, z, f = '400 1px Niramit') => { const k = f + z + s; if (!wc.has(k)) { ruler.style.font = f.replace('1px', z + 'px'); ruler.textContent = s; wc.set(k, ruler.getBoundingClientRect().width); } return wc.get(k); };
document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { wc.clear(); if (cur) fit(); });
function lines(s, z, w) { // ตัดบรรทัดภาษาไทยตามคำ เลือกจุดที่มีช่องว่างก่อน
  const seg = window.Intl && Intl.Segmenter ? x => Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(x), a => a.segment) : x => x.split(/(\s+)/), out = [];
  for (const p of s.split('\n')) {
    const k = seg(p), n = k.length, best = [[0, 0]], full = tw(p, z), goal = Math.min(w, full / Math.ceil(full / w) * 1.03);
    for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) { const l = tw(k.slice(i, j).join('').trim(), z); if (l > w && i < j - 1) break; if (!best[i]) continue; const v = best[i][0] + ((goal - l) / w) ** 2 + .02 + (j < n && k[j].trim() && k[j - 1].trim() ? .5 : 0) + (j < n && k[j].trim() === 'ๆ' ? 9 : 0); if (!best[j] || v < best[j][0]) best[j] = [v, i]; }
    const r = []; for (let j = n; j > 0; j = best[j][1]) r.unshift(k.slice(best[j][1], j).join('').trim()); out.push(...r.filter(Boolean));
  }
  return out;
}

/* ---------- เมืองริมน้ำ ---------- */
function scene(c, w, h, y) {
  let s = c.createLinearGradient(0, 0, 0, y); (LAN ? [[0, '#1a1030'], [.42, '#43204f'], [.75, '#8b3f62'], [1, '#d97b6c']] : [[0, '#0a0e2e'], [.45, '#1d1a52'], [.78, '#54295f'], [1, '#b4566038']]).forEach(a => s.addColorStop(...a)); c.fillStyle = '#54295f'; c.fillRect(0, 0, w, y); c.fillStyle = s; c.fillRect(0, 0, w, y);
  const r = rng(27), u = cl(Math.min(w / 400, h / 700), .62, 1.5); c.fillStyle = '#fff'; for (let i = 0; i < w * h / 4200; i++) { c.globalAlpha = .15 + r() * .6; const z = .5 + r() * r() * 1.4; c.fillRect(r() * w, r() ** 1.3 * y * .85, z, z); } c.globalAlpha = 1;
  if (LAN) moon(c, w, h); c.fillStyle = LAN ? '#6b3158' : '#3a2257'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y - (34 + 13 * Math.sin(x / 71) + 9 * Math.sin(x / 33 + 1)) * u); c.lineTo(w, y); c.fill();
  for (const [col, lo, hi, seed, lit] of [[LAN ? '#4a2147' : '#2a1c50', 24, 52, 5, .35], [LAN ? '#2c1433' : '#171238', 13, 34, 8, .6]]) { const q = rng(seed); for (let x = -8; x < w;) { const bw = (20 + q() * 26) * u, bh = (lo + q() * (hi - lo)) * u, roof = q(); c.fillStyle = col; c.fillRect(x, y - bh, bw + .6, bh); if (roof > .45) { c.beginPath(); c.moveTo(x - 3 * u, y - bh); c.lineTo(x + bw / 2, y - bh - 11 * u); c.lineTo(x + bw + 3 * u, y - bh); c.fill(); } for (let a = x + 5 * u; a < x + bw - 6 * u; a += 8 * u) for (let b = y - bh + 6 * u; b < y - 7 * u; b += 10 * u) if (q() < lit) { c.fillStyle = q() > .3 ? '#ffc873' : '#ff9f6e'; c.fillRect(a, b, 3.2 * u, 4.6 * u); } x += bw; } }
  const nar = w < 600 || h < 480; c.save(); c.translate(nar ? w * .9 : w / 2, y); c.scale(u * (nar ? .86 : 1.12), u * (nar ? .86 : 1.12)); c.fillStyle = LAN ? '#23102b' : '#120e30'; // วัด
  c.fillRect(-30, -46, 60, 46); c.beginPath(); c.moveTo(-36, -45); c.lineTo(0, -72); c.lineTo(36, -45); c.fill(); c.fillRect(-11, -88, 22, 40); c.beginPath(); c.moveTo(-14, -87); c.lineTo(0, -124); c.lineTo(14, -87); c.fill(); c.fillRect(-1.3, -141, 2.6, 19); c.fillRect(-6, -136, 12, 2.6);
  c.fillStyle = '#ffd27a'; for (const x of [-21, 21]) { c.beginPath(); c.moveTo(x - 4, -12); c.lineTo(x - 4, -27); c.arc(x, -27, 4, Math.PI, 0); c.lineTo(x + 4, -12); c.fill(); } c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -17); c.arc(0, -17, 6, Math.PI, 0); c.lineTo(6, 0); c.fill(); c.beginPath(); c.arc(0, -50, 6.500, 0, TAU); c.fill(); c.fillRect(-3, -80, 6, 11); c.restore();
}
function moon(c, w, h) { const nar = w < 600, x = nar ? w * .13 : w * .17, y = nar ? h * .085 : h * .25, R = nar ? 25 : Math.min(58, h * .1), q = c.createRadialGradient(x, y, R * .6, x, y, R * 5); q.addColorStop(0, 'rgba(255,226,196,.42)'); q.addColorStop(1, 'rgba(255,200,170,0)'); c.fillStyle = q; c.fillRect(x - R * 5, y - R * 5, R * 10, R * 10); c.fillStyle = '#ffeeda'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.fillStyle = 'rgba(224,170,150,.3)'; for (const [a, b, d] of [[-.3, -.25, .27], [.3, -.1, .2], [-.05, .38, .3], [.42, .42, .13]]) { c.beginPath(); c.arc(x + a * R, y + b * R, d * R, 0, TAU); c.fill(); } }
/* ---------- โคมลอย ลอยเป็นคู่ ---------- */
let lamps = [], glowIm = null;
function lamp(c, x, y, z, a, rot) { // z คือความกว้างโคม
  if (!glowIm) { glowIm = mk(128, 128); const e = glowIm.getContext('2d'), q = e.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,170,95,.6)'); q.addColorStop(.35, 'rgba(255,130,85,.2)'); q.addColorStop(1, 'rgba(255,110,90,0)'); e.fillStyle = q; e.fillRect(0, 0, 128, 128); }
  c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.drawImage(glowIm, -z * 2.3, -z * 2, z * 4.6, z * 4.6); const q = c.createLinearGradient(0, -z * .75, 0, z * .7); q.addColorStop(0, '#d9604f'); q.addColorStop(.55, '#ffa35e'); q.addColorStop(1, '#fff0b8'); c.fillStyle = q; c.beginPath(); c.moveTo(-z * .34, z * .7); c.bezierCurveTo(-z * .42, z * .3, -z * .62, -z * .1, -z * .48, -z * .5); c.quadraticCurveTo(-z * .36, -z * .8, 0, -z * .8); c.quadraticCurveTo(z * .36, -z * .8, z * .48, -z * .5); c.bezierCurveTo(z * .62, -z * .1, z * .42, z * .3, z * .34, z * .7); c.closePath(); c.fill(); c.fillStyle = '#8d3a3a'; c.fillRect(-z * .35, z * .66, z * .7, z * .08); c.restore();
}
function pair(y, fast) { const z = 7 + Math.random() ** 2 * 15, side = Math.random(), x = W < 600 && state !== 'ask' ? W * (side < .5 ? .02 + side * .2 : .88 + (side - .5) * .2) : W * Math.random(); lamps.push({ x, y, z, v: (7 + z * .75) * (fast ? 1.7 : 1), p: Math.random() * TAU, g: 1.15 + Math.random() * .35 }); }
function sky(c, dt, t) {
  const want = Math.round(cl(W / 85, 6, 15)); if (!lamps.length) for (let i = 0; i < want; i++) pair(wy * (.05 + .9 * Math.random())); if (!calm && now > next) { if (lamps.length < want + 4) pair(wy + 8); next = now + 1.1 + Math.random(); }
  lamps = lamps.filter(l => l.y > -60).sort((a, b) => a.z - b.z); for (const l of lamps) { if (!calm) { l.y -= l.v * dt; } const s = Math.sin(t * .45 + l.p), mid = 1 - cl(Math.abs(l.x - W / 2) / Math.min(W * .5, 330)), a = cl((wy - l.y) / 40) * (state === 'ask' ? 1 - .45 * mid : 1 - .8 * Math.min(1, mid * 1.6)); if (a <= 0) continue; lamp(c, l.x + s * 7 - l.z * l.g * .5, l.y, l.z, a, s * .07); lamp(c, l.x + s * 7 + l.z * l.g * .5, l.y + l.z * .5 + Math.sin(t * .7 + l.p) * 2, l.z * .88, a, -s * .07); }
}
function water(c, src, w, h, y, k, t) { // เงาสะท้อนจากภาพด้านบน
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const wh = (h - y) * k, sh = Math.min(wh * 1.7, y * k); c.translate(0, y * k + wh); c.scale(1, -1); c.drawImage(src, 0, y * k - sh, w * k, sh, 0, 0, w * k, wh); c.restore();
  const s = c.createLinearGradient(0, y, 0, h); s.addColorStop(0, 'rgba(14,14,50,.42)'); s.addColorStop(1, 'rgba(8,10,36,.9)'); c.fillStyle = s; c.fillRect(0, y, w, h - y);
  const r = rng(4); c.fillStyle = '#ffd9a0'; for (let i = 0; i < 46; i++) { const d = r(), yy = y + 4 + d * d * (h - y), l = (8 + r() * 30) * (.5 + d); c.globalAlpha = .05 + .13 * Math.abs(Math.sin(t * .8 + i * 1.7)); c.fillRect(((r() * 1.1 - .05) * w + Math.sin(t * .5 + i) * 5) - l / 2, yy, l, 1.2); } c.globalAlpha = 1;
}
function build() {
  if (innerWidth === W && document.activeElement === $('in') && innerHeight < H) return; // แป้นพิมพ์ขึ้น
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; wy = H * (H < 480 ? .86 : .82);
  bg = mk(W * D, H * D); const c = bg.getContext('2d'); c.scale(D, D); scene(c, W, H, wy); if (cur) { shape(); fit(); }
}

/* ---------- พลุ ---------- */
function burst(x, y, col, n = 64, v = 150, two) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * Math.sqrt(.25 + Math.random() * .75); sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 1, d: .5 + Math.random() * .35, c: two && i % 3 === 0 ? two : col }); } }
function launch(x, y, col, name) { rockets.push({ x, y: wy, y0: wy, ty: y, t: 0, T: name ? RISE : .9 + Math.random() * .3, col, name }); }
function fx(c, dt) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  rockets = rockets.filter(r => { r.t += dt / Math.max(.01, r.T); const e = 1 - (1 - Math.min(1, r.t)) ** 2, y = r.y0 + (r.ty - r.y0) * e; c.strokeStyle = r.col; c.globalAlpha = .85; c.lineWidth = r.name ? 3 : 2; c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x, Math.min(r.y0, y + 34 * (1 - Math.min(1, r.t)) + 6)); c.stroke(); if (r.t < 1) return true; if (r.name) { for (const q of [0, 1, 2]) burst(r.x, y, COL[q], 40, 230 - q * 50); boom(.5); } else { const q = COL[Math.random() * COL.length | 0]; burst(r.x, y, r.col, 66, cl(W * .34, 105, 190), q); if (state !== 'read') boom(.12); } return false; });
  const dim = state === 'read' ? .5 : 1, dr = Math.exp(-1.7 * dt); c.lineWidth = 1.8;
  sparks = sparks.filter(p => { p.px = p.x - p.vx * .045; p.py = p.y - p.vy * .045; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= dr; p.vy = p.vy * dr + 46 * dt; p.a -= p.d * dt; if (p.a <= 0 || p.y > wy) return false; c.globalAlpha = Math.min(1, p.a * 1.4) * dim * (p.a < .4 ? .5 + Math.random() * .5 : 1); c.strokeStyle = p.c; c.beginPath(); c.moveTo(p.px, p.py); c.lineTo(p.x, p.y); c.stroke(); return true; }); c.restore();
}
/* ---------- พลุรูปชื่อ ---------- */
const box = () => ({ top: H < 480 ? 34 : Math.max(H * .1, 62), nh: cl(Math.min(W * .3, H * .17), 62, 150) });
function glyph(nm, z) { // วาดชื่อ แล้วหาขอบจริงจากจุดสี จัดกลางจากขอบนั้น
  const c = mk((tw(nm, z, '700 1px Charm') + z * 2) * 2, z * 3 * 2), x = c.getContext('2d', { willReadFrequently: true }); x.scale(2, 2); x.font = `700 ${z}px Charm, Niramit`; x.fillStyle = INK; x.fillText(nm, z * .8, z * 1.9);
  const d = x.getImageData(0, 0, c.width, c.height).data; let l = 1e9, r = 0, t = 1e9, m = 0; const at = (i, j) => d[(j * c.width + i) * 4 + 3] > 110;
  for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (at(i, j)) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); m = Math.max(m, j); }
  return r < l ? null : { c, l, r, t, m, at };
}
function shape() {
  const b = box(), G = glyph(cur.name, b.nh * .56); if (!G) { name = null; return; } const { c, l, r, t, m, at } = G, w = (r - l) / 2, h = (m - t) / 2, k = Math.min(1.25, (Math.min(W * .86, 560)) / w, b.nh / h), ox = W / 2 - w * k / 2, oy = b.top + (b.nh - h * k) / 2 + 8, st = Math.max(3, Math.round(4.4 / k)), P = [], q = rng(3);
  for (let j = t; j <= m; j += st) for (let i = l; i <= r; i += st) if (at(i, j)) P.push({ x: ox + (i - l) / 2 * k, y: oy + (j - t) / 2 * k, c: COL[q() > .6 ? 5 : q() > .5 ? 1 : 0], p: q() * TAU, v: .8 + q() * .4 });
  name = { P, img: c, sx: l, sy: t, sw: r - l + 1, sh: m - t + 1, x: ox, y: oy, w: w * k, h: h * k, cx: W / 2, cy: oy + h * k / 2 };
}
function drawName(c, e, t) { // e วินาทีหลังพลุแตก
  if (!name || e < 0) return; const k = cl(e / FORM), s = 1 - (1 - k) ** 3, solid = cl((e - FORM * .75) / .8);
  if (solid > 0) { c.save(); c.globalAlpha = solid; c.shadowColor = 'rgba(255,150,90,.75)'; c.shadowBlur = 18 * D; c.drawImage(name.img, name.sx, name.sy, name.sw, name.sh, name.x, name.y, name.w, name.h); c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; for (const p of name.P) { if (LAN) { const o = (p.v - .8) * 1.1, m = cl((k - o) / (1 - .44)), n = m * m * (3 - 2 * m); if (m <= 0) continue; const sx = p.x + Math.sin(p.p * 3) * W * .22; c.globalAlpha = (1 - solid * .75) * Math.min(1, m * 5) * (.55 + .45 * Math.sin(t * 3 + p.p)); c.fillStyle = p.c; const x = sx + (p.x - sx) * n + Math.sin(m * 7 + p.p) * 16 * (1 - n), y = wy + (p.y - wy) * n; c.fillRect(x - 1, y - 1, 2.3, 2.3); continue; } const q = Math.min(1, s * p.v + (1 - p.v) * k * (k > .7 ? 1 : .4)), f = k >= 1 ? 1 : q, x = name.cx + (p.x - name.cx) * f, y = name.cy + (p.y - name.cy) * f + (1 - k) * Math.sin(k * 3) * 18; c.globalAlpha = (1 - solid * .72) * (.55 + .45 * Math.sin(t * 5 + p.p)); c.fillStyle = p.c; c.fillRect(x - 1, y - 1, 2.2, 2.2); } c.restore();
}
function frame(ms) {
  requestAnimationFrame(frame); now = ms / 1000; const dt = Math.min(.05, now - last); last = now; if (!W) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
  if (!LAN && !calm && now > next && state !== 'go' && !document.hidden) { const rd = state === 'read'; launch(rd && W < 600 ? W * (Math.random() < .5 ? .07 : .93) : W * (.12 + Math.random() * .76), rd ? wy - H * (.12 + Math.random() * .16) : H * (.1 + Math.random() * .5), COL[Math.random() * 5 | 0]); next = now + (rd ? 1.7 : .75) + Math.random() * 1.1; }
  if (LAN) sky(g, dt, calm ? 0 : now); else fx(g, dt); const e = now - t0; if (state !== 'ask') drawName(g, e - RISE, calm ? 0 : now); if (state === 'go' && e > RISE + FORM + .45) { state = 'read'; document.body.dataset.s = 'read'; next = now + 1; }
  water(g, cv, W, H, wy, D, calm ? 0 : now); music();
}

/* ---------- ชื่อกับข้อความ ---------- */
const norm = s => s.normalize('NFC').toLowerCase().replace(/[\s.\-_~!'"’]+/g, ''), b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('ny_' + k)); localStorage.setItem('ny_' + k, JSON.stringify(v)); } catch (e) {} return null; };
async function special(n) { // ข้อความเฉพาะคนเข้ารหัสด้วยชื่อ เปิดได้เมื่อพิมพ์ชื่อตรง
  if (!window.crypto || !crypto.subtle) return null; const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(n), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('nino-newyear-2027'), iterations: 60000 }, k, 384));
  const m = SPECIAL[Array.from(b.slice(0, 16), x => x.toString(16).padStart(2, '0')).join('')]; if (!m) return null; const a = await crypto.subtle.importKey('raw', b.slice(16), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(m.iv) }, a, b64(m.d)))).text;
}
function any() { let u = mem('used') || []; if (u.length >= WISHES.length) u = u.slice(-1); const f = WISHES.map((_, i) => i).filter(i => !u.includes(i)), i = f[Math.random() * f.length | 0]; mem('used', [...u, i]); return WISHES[i]; }
async function wish(nm) { // พิมพ์ชื่อเดิมซ้ำ สลับข้อความเฉพาะคนกับข้อความทั่วไป
  const n = norm(nm), base = n.replace(/^(พี่|น้อง)(?=.)/, ''); let s = null; for (const v of new Set([n, base])) if (!s) try { s = await special(v); } catch (e) {}
  if (!s) return { name: nm, text: any() }; const seen = mem('seen') || {}, c = seen[base] || 0; seen[base] = c + 1; mem('seen', seen); return c % 2 ? { name: nm, text: any() } : { name: nm, text: s, special: true };
}
const sign = u => u.special ? 'เขียนให้โดยเฉพาะ จาก นีโน่' : 'จาก นีโน่';
function fit() { const b = box(), m = $('msg'), x = $('tx'), top = b.top + b.nh + 24; $('hd').style.top = b.top - 30 + 'px'; m.style.top = top + 'px'; const room = Math.min(H - 78, W < 600 ? wy - 30 : H) - top; m.style.maxHeight = room + 'px'; const w = Math.min(W * .88, 540) - 6; let z = cl(H * .029, 17, 24); for (;; z -= .5) { x.style.fontSize = z + 'px'; x.textContent = lines(cur.text, z, w).join('\n'); if (m.scrollHeight <= room + 1 || z <= 14) break; } }
$('f').onsubmit = async e => {
  e.preventDefault(); if (state !== 'ask') return; const nm = $('in').value.replace(/\s+/g, ' ').trim(); if (!norm(nm)) { $('em').textContent = 'พิมพ์ชื่อเล่นก่อนนะ'; $('in').focus(); return; }
  state = 'wait'; audio(); $('in').blur(); const [u] = await Promise.all([wish(nm), document.fonts.load('700 60px Charm', 'กa' + nm).catch(() => {}), document.fonts.load('400 20px Niramit', 'กa').catch(() => {})]); wc.clear(); cur = u;
  $('nm').textContent = cur.name; $('fr').textContent = sign(cur); $('ask').hidden = true; $('msg').hidden = $('hd').hidden = false; build(); shape(); fit(); sparks = []; rockets = []; t0 = now; state = 'go'; document.body.dataset.s = 'go'; if (LAN) { if (!calm) for (let i = 0; i < 7; i++) pair(wy + 10 + i * 26, 1); } else launch(W / 2, name ? name.cy : H * .2, INK, 1);
};
$('again').onclick = () => { state = 'ask'; cur = name = null; document.body.dataset.s = 'ask'; $('msg').hidden = $('hd').hidden = true; $('ask').hidden = false; $('em').textContent = ''; $('in').value = ''; $('in').focus(); };

/* ---------- นับถอยหลังถึงปีใหม่ ---------- */
const NY = Date.parse('2027-01-01T00:00:00+07:00'); let before = Date.now() < NY;
function tick() { const s = Math.ceil((NY - Date.now()) / 1000), p = n => String(n).padStart(2, '0'); if (s > 0 && s < 86400) $('cd').textContent = `อีก ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)} จะถึงปี 2570`; else $('cd').textContent = 'Happy New Year 2027'; if (before && s <= 0) { before = false; if (LAN && !calm) for (let i = 0; i < 6; i++) pair(wy + 10 + i * 22, 1); if (!LAN && !calm && state === 'ask') for (let i = 0; i < 7; i++) setTimeout(() => launch(W * (.1 + .13 * i), H * (.12 + Math.random() * .4), COL[i % 6]), i * 170); } }
tick(); setInterval(tick, 250);
if (LAN) { document.querySelector('#f button').textContent = 'ปล่อยโคม'; $('em').textContent = 'พิมพ์ชื่อเล่น แล้วปล่อยโคมเปิดคำอวยพร'; cv.setAttribute('aria-label', 'คืนปีใหม่ โคมลอยเป็นคู่ใต้แสงจันทร์ เหนือเมืองริมน้ำที่มีวัดคาทอลิก'); }

/* ---------- บันทึกเป็นรูป ---------- */
async function card(u) {
  const w = 400, h = 711, k = 2.7, y = h * .84, c = mk(w * k, h * k), x = c.getContext('2d'); x.scale(k, k); scene(x, w, h, y);
  const r = rng(12); x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineWidth = 1.3; if (LAN) { x.globalCompositeOperation = 'source-over'; for (const [a, b, z] of [[352, 70, 15], [322, 132, 9], [262, 46, 8], [30, 168, 10], [372, 236, 11], [24, 330, 14], [376, 400, 9], [36, 478, 9], [170, 34, 6], [120, 62, 9], [66, 560, 6], [250, 545, 7]]) { lamp(x, a - z * .62, b, z, .95, .05); lamp(x, a + z * .62, b + z * .5, z * .88, .95, -.05); } } else for (const [a, b, R, q] of [[62, 92, 58, 1], [338, 80, 64, 2], [200, 52, 44, 0]]) for (let i = 0; i < 74; i++) { const n = r() * TAU, d = R * Math.sqrt(.12 + r() * .88), l = d * .8; x.globalAlpha = (.35 + r() * .5) * (b > 300 ? .7 : .75); x.strokeStyle = COL[r() > .7 ? 0 : q]; x.beginPath(); x.moveTo(a + Math.cos(n) * l, b + Math.sin(n) * l + l * l * .0025); x.lineTo(a + Math.cos(n) * d, b + Math.sin(n) * d + d * d * .003); x.stroke(); } x.restore();
  water(x, c, w, h, y, k, 1); const put = (s, z, yy, f, col) => { x.font = f.replace('1px', z + 'px') + ', Niramit'; x.fillStyle = col; x.fillText(s, w / 2 - tw(s, z, f) / 2, yy); }; x.shadowColor = '#0a0e2e'; x.shadowBlur = 9 * k;
  const F = '700 1px Charm', N = '400 1px Niramit'; let z = 19, L; do { L = lines(u.text, z, 340); } while (L.length * z * 1.75 > 236 && (z -= .5) > 11); const G = glyph(u.name, 70), gw = G ? (G.r - G.l) / 2 : 0, gh = G ? (G.m - G.t) / 2 : 0, gk = G ? Math.min(1.1, 340 / gw, 92 / gh) : 1, bh = 26 + gh * gk + 40 + L.length * z * 1.75 + 44; let Y = 148 + Math.max(0, (390 - bh) / 2);
  put('สวัสดีปีใหม่ 2570', 20, Y, N, '#fff6e6'); Y += 16; if (G) x.drawImage(G.c, G.l, G.t, G.r - G.l + 1, G.m - G.t + 1, w / 2 - gw * gk / 2, Y, gw * gk, gh * gk); Y += gh * gk + 40; for (const s of L) { put(s, z, Y, N, '#fff6e6'); Y += z * 1.75; } put(sign(u), 23, Y + 14, F, INK); return c;
}
let file = null;
$('save').onclick = async () => { const b = $('save'); b.disabled = true; try { const c = await card(cur), bl = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)); file = new File([bl], 'happy-new-year-2027.jpg', { type: 'image/jpeg' }); $('im').src = c.toDataURL('image/jpeg', .93); $('sv').showModal(); } finally { b.disabled = false; } };
$('sh').onclick = async () => { try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { return; } const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); };
$('cx').onclick = () => $('sv').close();

/* ---------- เพลง Auld Lang Syne ทำนองพื้นบ้านสกอต ตัวเลขคือจำนวนครึ่งจังหวะ ---------- */
const TUNE = 'C42 F43F41F42A42 G43F41G42A42 F43F41A42C52 D56D52 C53A41A42F42 G43F41G42A42 F43D41D42C42 F46D52 C53A41A42F42 G43F41G42D52 C53A41A42C52 D56D52 C53A41A42F42 G43F41G42A42 F43D41D42C42 F48'.split(' '), CH = ['', 'FF', 'CC', 'FF', 'BB', 'FF', 'CC', 'BC', 'FF', 'FF', 'CC', 'FF', 'BB', 'FF', 'CC', 'BC', 'FF'], NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LH = { F: [41, 48, 53, 57], C: [36, 43, 52, 58], B: [46, 53, 58, 62] }, Q = LAN ? .45 : .33;
let ac = null, bus, nz = null, on = mem('music') !== 0, bar = 0, bt = 0;
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); bus = ac.createGain(); bus.gain.value = on ? .8 : 0; const cp = ac.createDynamicsCompressor(); bus.connect(cp); cp.connect(ac.destination); const n = ac.sampleRate * 2, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } nz = b; const rv = ac.createConvolver(), v = ac.createGain(); rv.buffer = b; v.gain.value = .24; bus.connect(rv); rv.connect(v); v.connect(cp); bt = ac.currentTime + 1.6; }
  if (ac.state !== 'running') ac.resume();
}
function key(m, t, d, v) { const f = 440 * 2 ** ((m - 69) / 12), a = ac.createGain(), z = d + .9; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .007); a.gain.exponentialRampToValueAtTime(v * .4, t + .22); a.gain.exponentialRampToValueAtTime(.0003, t + z); a.connect(bus); for (const [h, w] of [[1, 1], [2, .34], [3, .13], [4, .06]]) { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * h * (1 + .0003 * h * h); e.gain.value = w; o.connect(e); e.connect(a); o.start(t); o.stop(t + z); } }
function boom(v) { if (LAN || !ac || ac.state !== 'running' || !on) return; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(), t = ac.currentTime; s.buffer = nz; l.type = 'lowpass'; l.frequency.setValueAtTime(900, t); l.frequency.exponentialRampToValueAtTime(90, t + .7); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0005, t + 1.1); s.connect(l); l.connect(a); a.connect(bus); s.start(t); s.stop(t + 1.2); }
function music() {
  if (!ac || ac.state !== 'running' || document.hidden) return; if (bt < ac.currentTime) bt = ac.currentTime + .1;
  while (bt < ac.currentTime + 1) { let t = bt, len = 0; for (const x of TUNE[bar].match(/[A-G]\d\d/g)) { key(12 * (+x[1] + 1) + NOTE[x[0]], t, +x[2] * Q, .3); t += x[2] * Q; len += +x[2]; } if (CH[bar]) [0, 1].forEach(h => LH[CH[bar][h]].forEach((m, i) => key(m, bt + (h * 4 + i) * Q, Q * 1.8, i ? .08 : .15))); bt += len * Q; bar = (bar + 1) % TUNE.length; if (!bar) bt += Q * 4; }
}
function mu() { $('mu').textContent = on ? 'เพลง เปิด' : 'เพลง ปิด'; $('mu').setAttribute('aria-pressed', on); }
$('mu').onclick = () => { on = ac || !on ? !on : on; audio(); if (ac) bus.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .06); mem('music', on ? 1 : 0); mu(); }; mu();
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
addEventListener('resize', build); build(); requestAnimationFrame(frame);
