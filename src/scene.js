// ฉากคืนคริสต์มาส วาดด้วยโค้ดทั้งหมด ใช้ทั้งบนจอและตอนบันทึกเป็นรูป
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function layout(W, H) {
  const side = W / H > 1.35 && H < 620, u = Math.min(side ? W * .46 / 400 : W / 400, H * (side ? .62 : .33) / 250, 1.75);
  return { W, H, side, u, cx: side ? W * .74 : W / 2, gy: H - Math.max(H * .1, 58 * Math.min(u, 1.2)), star: { x: side ? W * .74 : W / 2, y: side ? H * .16 : Math.max(H * .115, 62) } };
}
function blob(c, pts, close = true) { // เส้นโค้งผ่านทุกจุด
  c.beginPath(); const n = pts.length, P = i => close ? pts[(i + n) % n] : pts[cl(i, 0, n - 1)]; c.moveTo(...pts[0]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = P(i - 1), b = P(i), d = P(i + 1), e = P(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (close) c.closePath();
}
function sky(c, L) {
  const { W, H } = L, g = c.createLinearGradient(0, 0, 0, L.gy); [[0, '#07122e'], [.38, '#12305c'], [.72, '#2d6286'], [1, '#8fb4bd']].forEach(s => g.addColorStop(...s)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = rng(77), s = Math.max(.8, Math.min(W, H) / 430);
  c.save(); c.translate(W * .5, H * .3); c.rotate(-.62); // ทางช้างเผือกจางๆ
  const m = c.createLinearGradient(0, -H * .16, 0, H * .16); m.addColorStop(0, 'rgba(150,190,225,0)'); m.addColorStop(.5, 'rgba(150,190,225,.13)'); m.addColorStop(1, 'rgba(150,190,225,0)'); c.fillStyle = m; c.fillRect(-W - H, -H * .16, 2 * (W + H), H * .32);
  for (let i = 0; i < 420; i++) { c.globalAlpha = .12 + r() * .35; c.fillStyle = '#dcebf5'; c.fillRect((r() - .5) * 2.2 * (W + H) * .7, (r() + r() + r() - 1.5) * H * .13, .9 * s, .9 * s); } c.restore();
}
function hill(c, L, y, amp, seed, col) { const r = rng(seed), p = [[-20, L.H + 20]]; c.beginPath(); c.moveTo(-20, L.H + 20); const n = 6, q = []; for (let i = -1; i <= n + 1; i++) q.push([i / n * L.W, y + (r() - .5) * amp]); c.lineTo(...q[0]); for (let i = 0; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(L.W + 20, L.H + 20); c.closePath(); c.fillStyle = col; c.fill(); }
function town(c, L) { // เมืองเบธเลเฮมไกลๆ
  const r = rng(12), s = L.u, base = L.gy - 74 * s; c.save(); const xs = []; for (let x = -10; x < L.W + 20; ) { const w = (17 + r() * 22) * s, h = (15 + r() * 30) * s; xs.push([x, w, h, r()]); x += w * (.82 + r() * .3); }
  for (const [x, w, h, k] of xs) { const far = Math.abs(x + w / 2 - L.cx) / L.W; c.fillStyle = k > .5 ? '#1f4462' : '#25506f'; const y = base - h - 6 * s; c.fillRect(x, y, w, h + 60 * s); if (k > .7) { c.beginPath(); c.arc(x + w / 2, y, w * .36, Math.PI, 0); c.fill(); } c.fillStyle = 'rgba(236,244,248,.8)'; if (k <= .7) c.fillRect(x - 1, y - 2.2 * s, w + 2, 2.6 * s); if (r() > .35 && far > .05) { c.fillStyle = '#f3c96b'; c.fillRect(x + w * .3, y + h * .35, 3.2 * s, 5 * s); if (r() > .5) c.fillRect(x + w * .62, y + h * .35, 3.2 * s, 5 * s); } }
  c.restore();
}
function tree(c, x, y, s, k = 1) { // ต้นสนมีหิมะเกาะ
  c.save(); c.translate(x, y); c.scale(s * k, s); c.fillStyle = '#2a2f3a'; c.fillRect(-3, -10, 6, 14);
  for (const [w, t, b] of [[30, -62, -8], [24, -84, -36], [16, -104, -64]]) { c.fillStyle = '#17404a'; c.beginPath(); c.moveTo(0, t); c.quadraticCurveTo(w * .35, (t + b) / 2 + 6, w, b); c.quadraticCurveTo(0, b + 8, -w, b); c.quadraticCurveTo(-w * .35, (t + b) / 2 + 6, 0, t); c.fill(); c.fillStyle = '#d9e8ee'; c.beginPath(); c.moveTo(0, t); c.quadraticCurveTo(-w * .3, (t + b) / 2 + 4, -w, b); c.quadraticCurveTo(-w * .55, b - 7, -w * .35, b - 4); c.quadraticCurveTo(-w * .1, (t + b) / 2, 0, t); c.fill(); }
  c.restore();
}
const ROCK = [[-188, 12], [-172, -40], [-150, -78], [-118, -98], [-92, -132], [-44, -150], [6, -162], [52, -148], [98, -134], [124, -100], [158, -76], [176, -34], [190, 12]];
const MOUTH = [[-112, 6], [-110, -46], [-86, -86], [-42, -108], [4, -114], [50, -106], [88, -84], [108, -44], [112, 6]];
function grotto(c, L, lit) {
  c.save(); c.translate(L.cx, L.gy); c.scale(L.u, L.u);
  let g = c.createLinearGradient(-190, -150, 190, 20); g.addColorStop(0, '#3e5468'); g.addColorStop(.5, '#33475b'); g.addColorStop(1, '#22344a'); c.fillStyle = g; blob(c, [...ROCK, [120, 26], [-120, 26]]); c.fill();
  c.fillStyle = 'rgba(16,30,48,.35)'; for (const p of [[[-160, -30], [-138, -66], [-128, -40], [-140, -8]], [[132, -72], [156, -44], [150, -10], [130, -30]], [[-70, -122], [-30, -136], [-22, -126], [-60, -112]], [[40, -138], [84, -122], [92, -106], [52, -122]]]) { blob(c, p); c.fill(); }
  // หิมะบนหลังคาถ้ำ
  c.fillStyle = '#e6f0f4'; blob(c, [[-176, -36], [-152, -82], [-120, -103], [-94, -137], [-46, -156], [6, -168], [54, -154], [100, -139], [128, -104], [162, -80], [180, -32], [166, -56], [150, -62], [136, -80], [118, -84], [98, -116], [74, -120], [50, -133], [20, -138], [2, -146], [-24, -136], [-48, -136], [-70, -122], [-88, -118], [-106, -92], [-126, -86], [-146, -64], [-160, -56]]); c.fill();
  blob(c, MOUTH, false); c.closePath(); c.fillStyle = '#141c2b'; c.fill(); c.save(); c.clip();
  if (lit > 0) { c.globalAlpha = lit; g = c.createRadialGradient(0, -30, 4, 0, -34, 132); [[0, '#fff3c4'], [.22, '#fbd587'], [.55, '#c9803f'], [1, '#4f2c2a']].forEach(s => g.addColorStop(...s)); c.fillStyle = g; c.fillRect(-130, -130, 260, 150); c.globalAlpha = 1; }
  c.restore(); family(c, lit); c.restore();
}
function shade(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(mix(v, B[i], k))) + ')'; }
function halo(c, x, y, r, lit) { c.strokeStyle = `rgba(255,236,170,${.25 + .75 * lit})`; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
function family(c, lit) {
  const S = (d, l) => shade(d, l, lit), F = (col, d) => { c.fillStyle = col; c.fill(new Path2D(d)); }, skin = S('#4a4550', '#eebd93');
  // วัวกับลา อยู่ด้านหลังรางหญ้า
  F(S('#1f2533', '#8a5a3c'), 'M-52 2V-34Q-50 -52-34 -52H-22Q-10 -50-9 -38Q-8 -28-16 -26H-24V2Z'); F(S('#262c3a', '#e6cba6'), 'M-20 -40Q-7 -44-6 -34Q-6 -26-14 -25Q-21 -26-22 -33Z'); F(S('#262c3a', '#f0dfbf'), 'M-36 -51Q-44 -60-39 -67Q-36 -58-29 -53ZM-24 -52Q-17 -58-20 -66Q-12 -58-17 -50Z'); F('#1c1a22', 'M-26 -43a1.7 1.7 0 1 0 .1 0Z');
  F(S('#232938', '#7d766f'), 'M54 2V-36Q52 -54 38 -54H28Q17 -52 13 -38Q11 -28 19 -26H28V2Z'); F(S('#2a3040', '#d9d0c2'), 'M22 -40Q11 -42 11 -33Q12 -26 19 -25Q26 -27 26 -34Z'); F(S('#232938', '#7d766f'), 'M32 -50Q26 -66 31 -74Q38 -64 38 -52ZM42 -50Q42 -66 49 -72Q51 -60 46 -48Z'); F('#1c1a22', 'M29 -44a1.7 1.7 0 1 0 .1 0Z');
  // รางหญ้าและพระกุมาร
  F(S('#3a3340', '#f2cf72'), 'M-29 -14L-34 -21-24 -19-22 -26-13 -20-6 -25 0 -20 8 -26 14 -20 24 -25 25 -19 35 -21 29 -13Z');
  if (lit > 0) { const g = c.createRadialGradient(1, -24, 2, 1, -24, 34); g.addColorStop(0, `rgba(255,250,220,${.85 * lit})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(1, -24, 34, 0, TAU); c.fill(); }
  F(S('#5a6070', '#fffaf0'), 'M-14 -20Q-8 -30 6 -28Q20 -27 22 -20Q18 -14 4 -14Q-10 -14-14 -20Z'); c.strokeStyle = S('#444a5a', '#dcc9a4'); c.lineWidth = 1.2; c.stroke(new Path2D('M4 -28Q1 -21 5 -14M12 -27Q9 -21 13 -15'));
  c.fillStyle = skin; c.beginPath(); c.arc(-11, -26, 6.2, 0, TAU); c.fill(); F(S('#2c2830', '#6b4128'), 'M-17 -27Q-16 -33-10 -32.4Q-6 -32-5.2 -28Q-10 -30-17 -27Z'); halo(c, -11, -26.5, 9.6, lit);
  F(S('#2b2a33', '#7b4a2a'), 'M-32 -15H32L25 -4H-25Z'); F(S('#25242d', '#5f361f'), 'M-24 -5L-31 6H-25L-15 -5ZM24 -5L31 6H25L15 -5Z'); c.strokeStyle = S('#22212a', '#5f361f'); c.lineWidth = 1.2; c.stroke(new Path2D('M-29 -10H29'));
  // แม่พระคุกเข่า
  F(S('#2b3550', '#f0e4d2'), 'M-74 -44Q-58 -46-54 -30L-50 6H-92Q-88 -20-74 -44Z'); F(S('#24304f', '#3f72b0'), 'M-75 -72Q-60 -76-55 -62Q-54 -54-58 -48Q-62 -36-66 -26Q-72 -8-64 6H-100Q-104 -14-94 -32Q-86 -46-86 -58Q-84 -70-75 -72Z');
  F(skin, 'M-70 -66Q-60 -68-59 -58Q-60 -49-67 -49Q-73 -51-73 -58Z'); F(S('#2b3550', '#fdf5e6'), 'M-74 -69Q-62 -72-59 -62Q-66 -65-70 -60Q-71 -53-68 -48L-74 -46Q-79 -58-74 -69Z'); F(S('#24304f', '#3f72b0'), 'M-70 -44Q-60 -42-48 -36L-44 -31-48 -28Q-62 -30-72 -34Z'); F(skin, 'M-49 -36Q-40 -38-39 -34Q-41 -30-48 -29Z'); F('#3a2a2a', 'M-63 -59.4h2.6v1.2h-2.6Z'); halo(c, -68, -60, 14.5, lit);
  // นักบุญโยเซฟยืนถือไม้เท้า
  c.strokeStyle = S('#2a2932', '#6b4526'); c.lineWidth = 3; c.lineCap = 'round'; c.stroke(new Path2D('M51 6L49 -78Q48 -90 58 -89Q64 -87 62 -80'));
  F(S('#2f2f3d', '#a86a3c'), 'M74 -74Q90 -74 94 -52L102 6H60L64 -48Q64 -70 74 -74Z'); F(S('#2a2b39', '#7c4a30'), 'M80 -75Q96 -72 99 -48L108 6H84Q90 -30 80 -75Z'); F(skin, 'M66 -92Q76 -96 80 -88Q81 -78 75 -75Q67 -75 65 -82Z'); F(S('#282530', '#5b3622'), 'M65 -84Q70 -80 75 -82Q79 -86 80 -92L83 -84Q82 -70 72 -68Q65 -70 65 -84Z'); F(S('#2f2f3d', '#e2c69a'), 'M65 -91Q68 -101 79 -98Q88 -94 87 -80L90 -68Q82 -70 80 -78Q80 -89 65 -91Z'); F(S('#2f2f3d', '#a86a3c'), 'M72 -62Q62 -58 52 -52L48 -46 54 -43Q66 -46 76 -50Z'); F(skin, 'M53 -52Q46 -52 46 -47Q48 -42 54 -44Z'); F('#3a2a2a', 'M68 -87h2.6v1.2h-2.6Z'); halo(c, 74, -86, 15.5, lit);
}
function sheep(c, x, y, s, f, lit) {
  c.save(); c.translate(x, y); c.scale(s * f, s); c.fillStyle = '#2b3444'; for (const i of [-9, -4, 6, 11]) c.fillRect(i, -8, 2.6, 9);
  c.fillStyle = shade('#b9cbd6', '#fff4dc', lit); for (const [a, b, r] of [[-9, -15, 7], [-2, -19, 8], [7, -18, 8], [12, -13, 6], [0, -11, 8], [-10, -11, 5]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
  c.fillStyle = '#39445a'; c.beginPath(); c.ellipse(-17, -18, 5.4, 4.2, -.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-12.5, -21.5, 3.4, 1.8, .7, 0, TAU); c.fill(); c.restore();
}
function shepherd(c, x, y, s, lit) {
  c.save(); c.translate(x, y); c.scale(s, s); const F = (col, d) => { c.fillStyle = col; c.fill(new Path2D(d)); }, S = (a, b) => shade(a, b, lit);
  c.strokeStyle = '#4a3a34'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(new Path2D('M17 2L16 -56Q16 -66 24 -64')); F(S('#31545a', '#4d8478'), 'M-2 -50Q8 -48 10 -34L15 2H-15L-11 -32Q-10 -48-2 -50Z'); F(S('#7f8894', '#e9b98f'), 'M-4 -60a7 7 0 1 0 13 2a7 7 0 1 0-13 -2Z'); F(S('#6d5a55', '#b5553f'), 'M8 -61Q6 -70-2 -68Q-9 -66-9 -56L-13 -42Q-4 -44-3 -54Q-2 -62 8 -61Z'); F(S('#31545a', '#4d8478'), 'M2 -42Q10 -40 16 -34L14 -29Q6 -32 0 -35Z'); c.restore();
}
function ground(c, L, lit) {
  const { W, H, u, cx, gy } = L; tree(c, cx - 205 * u, gy + 6 * u, 1.05 * u); tree(c, cx + 212 * u, gy + 8 * u, 1.2 * u, -1); tree(c, cx - 252 * u, gy + 12 * u, 1.35 * u); tree(c, cx + 262 * u, gy + 14 * u, .95 * u); if (W > 700) for (const [d, s] of [[330, 1.25], [385, .95], [450, 1.4], [540, 1.1]]) { tree(c, cx - d * u, gy + 16 * u, s * u); tree(c, cx + (d + 14) * u, gy + 17 * u, s * .92 * u); }
  let g = c.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#dfebf1'); g.addColorStop(1, '#8fb0c4'); c.fillStyle = g; c.beginPath(); c.moveTo(-10, gy + 10 * u); c.quadraticCurveTo(W * .25, gy - 8 * u, cx, gy + 2 * u); c.quadraticCurveTo(W * .8, gy + 8 * u, W + 10, gy - 2 * u); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.fill();
  if (lit > 0) { c.save(); c.translate(cx, gy + 10 * u); c.scale(1, .2); g = c.createRadialGradient(0, 0, 4, 0, 0, 190 * u); g.addColorStop(0, `rgba(255,214,130,${.95 * lit})`); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 190 * u, 0, TAU); c.fill(); c.restore(); }
  sheep(c, cx + 146 * u, gy + 17 * u, .95 * u, 1, lit); sheep(c, cx + 176 * u, gy + 27 * u, .8 * u, 1, lit * .7); shepherd(c, cx - 146 * u, gy + 18 * u, .98 * u, lit); sheep(c, cx - 112 * u, gy + 26 * u, .78 * u, -1, lit);
}
function backdrop(c, L, lit) { sky(c, L); hill(c, L, L.gy - 92 * L.u, 34 * L.u, 5, '#3f7490'); town(c, L); hill(c, L, L.gy - 40 * L.u, 26 * L.u, 9, '#a9c6d2'); grotto(c, L, lit); ground(c, L, lit); }
function twinkles(L) { const r = rng(2026), n = Math.round(cl(L.W * L.H / 4200, 70, 260)); return Array.from({ length: n }, () => ({ x: r() * L.W, y: Math.pow(r(), 1.25) * (L.gy - 110 * L.u), r: .5 + Math.pow(r(), 3) * 1.6, p: r() * TAU, s: .6 + r() * 1.8 })); }
function drawTwinkles(c, tw, t, k = 1) { c.fillStyle = '#fff8e2'; for (const s of tw) { c.globalAlpha = .35 + .6 * Math.abs(Math.sin(s.p + t * s.s)); c.beginPath(); c.arc(s.x, s.y, s.r * k, 0, TAU); c.fill(); } c.globalAlpha = 1; }
function beam(c, L, k) { // แสงจากดาวส่องลงถ้ำ ซ้อนหลายชั้นบางๆ ให้ขอบนุ่ม
  if (k <= 0) return; const { x, y } = L.star, b = L.gy - 20 * L.u, n = 14; c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(0, y, 0, b); g.addColorStop(0, `rgba(255,228,160,${.07 * k})`); g.addColorStop(1, `rgba(255,214,130,${.032 * k})`); c.fillStyle = g;
  for (let i = 1; i <= n; i++) { const w = 122 * L.u * i / n; c.beginPath(); c.moveTo(x - 1.5, y); c.lineTo(x + 1.5, y); c.lineTo(L.cx + w, b); c.quadraticCurveTo(L.cx, b + 26 * L.u, L.cx - w, b); c.fill(); } c.restore();
}
function bigStar(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.globalCompositeOperation = 'screen'; let g = c.createRadialGradient(0, 0, 0, 0, 0, 74 * s); g.addColorStop(0, 'rgba(255,240,190,.85)'); g.addColorStop(.25, 'rgba(255,214,130,.34)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74 * s, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
  const ray = (len, w, rot, col) => { c.fillStyle = col; for (let i = 0; i < 4; i++) { c.save(); c.rotate(rot + i * Math.PI / 2); const l = (i === 1 && rot === 0 ? len * 1.75 : len) * (1 + .05 * Math.sin(t * 2.4 + i)); c.beginPath(); c.moveTo(l, 0); c.quadraticCurveTo(w * .9, w * .3, 0, w); c.quadraticCurveTo(-w, 0, 0, -w); c.quadraticCurveTo(w * .9, -w * .3, l, 0); c.fill(); c.restore(); } };
  ray(21 * s, 4.2 * s, Math.PI / 4, '#f6cf74'); ray(38 * s, 5.4 * s, 0, '#fff4cf'); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(0, 0, 6 * s, 0, TAU); c.fill(); c.restore();
}
