// Sahnadagi barcha marketing va sotuv tasvirlari canvas'da chiziladi — tashqi rasm yo'q
import * as THREE from 'three';

const AM = '#FFCF13', TE = '#5fd0db', BONE = '#EDE7DC', DIM = '#54727a';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const SANS = '"Sora","Golos Text",sans-serif';

// Belgilar: markazi (0,0), o'lchami taxminan 100×100
const heart = x => { x.beginPath(); x.moveTo(0, 38); x.bezierCurveTo(-62, -4, -40, -48, 0, -20); x.bezierCurveTo(40, -48, 62, -4, 0, 38); x.fill(); };
const ICON = [
  heart,
  x => { x.beginPath(); x.roundRect(-46, -34, 92, 68, 18); x.stroke(); x.beginPath(); x.moveTo(-12, -18); x.lineTo(20, 0); x.lineTo(-12, 18); x.fill(); }, // video
  x => { [18, 34, 52, 74].forEach((h, i) => x.fillRect(-44 + i * 24, 38 - h, 15, h)); }, // o'sish
  x => { x.beginPath(); x.moveTo(-44, -36); x.lineTo(44, -36); x.lineTo(12, 4); x.lineTo(12, 36); x.lineTo(-12, 24); x.lineTo(-12, 4); x.closePath(); x.stroke(); }, // voronka
  x => { x.beginPath(); x.arc(0, 0, 38, 0, 7); x.moveTo(20, 0); x.arc(0, 0, 20, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }, // nishon
  x => { x.beginPath(); x.roundRect(-44, -36, 88, 58, 16); x.stroke(); x.beginPath(); x.moveTo(-22, 22); x.lineTo(-22, 42); x.lineTo(2, 22); x.fill(); [-20, 0, 20].forEach(q => { x.beginPath(); x.arc(q, -7, 5, 0, 7); x.fill(); }); }, // xabar
  x => { x.beginPath(); x.moveTo(-44, -10); x.lineTo(-20, -10); x.lineTo(22, -36); x.lineTo(22, 36); x.lineTo(-20, 12); x.lineTo(-44, 12); x.closePath(); x.stroke(); x.beginPath(); x.arc(22, 0, 20, -0.9, 0.9); x.stroke(); }, // karnay
  x => { x.beginPath(); x.moveTo(-44, 30); x.lineTo(-14, 2); x.lineTo(6, 16); x.lineTo(42, -26); x.moveTo(16, -28); x.lineTo(42, -28); x.lineTo(42, -2); x.stroke(); }, // yuqoriga
];
const icon = (x, i, px, py, k, c) => { x.save(); x.translate(px, py); x.scale(k, k); x.fillStyle = x.strokeStyle = c; x.lineWidth = 8; x.lineJoin = x.lineCap = 'round'; ICON[i](x); x.restore(); };

const WORDS = ['MARKETING', 'SOTUV', 'BREND', 'REKLAMA', 'MIJOZ', 'SMM', 'KONTENT', 'DIZAYN', 'VIDEO', 'TARGET', 'TAKLIF', 'BITIM', 'STRATEGIYA', 'NATIJA'];
// Ustun: so'zlar va belgilar qatorma-qator. Tekstura ustunda bo'yiga cho'ziladi, shuning uchun oldindan siqib chiziladi
export function columnTexture() {
  const [c, x] = mk(1024, 1024), S = 0.46, H = 1024 / S, R = 18, h = H / R; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.scale(1, S); x.textBaseline = 'middle';
  let w = 0, ic = 0;
  for (let r = 0; r < R; r++) for (let q = 0; q < 2; q++) {
    const y = (r + 0.5) * h, x0 = q * 512, col = [AM, TE, BONE][Math.floor(rnd() * 3)]; x.globalAlpha = 0.5 + rnd() * 0.5;
    if ((r + q) % 2) { x.fillStyle = col; x.font = `700 66px ${SANS}`; const s = WORDS[w++ % WORDS.length], m = x.measureText(s).width, k = Math.min(1, 460 / m); x.save(); x.translate(x0 + 26, y); x.scale(k, 1); x.fillText(s, 0, 0); x.restore(); }
    else for (let i = 0; i < 4; i++) icon(x, ic++ % ICON.length, x0 + 74 + i * 121, y, 0.8, i % 2 ? TE : AM);
    if (r % 6 === 5) ic++;
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function tickerTexture() {
  const L = ['MARKETING', 'SMM', 'BRANDING', 'PRODAKSHEN', 'DIZAYN', 'SOTUV'], F = `700 46px ${SANS}`, [c, x] = mk(8, 96); x.font = F;
  c.width = Math.round(L.reduce((s, l) => s + x.measureText(l).width + 62, 0)); x.fillStyle = '#05090b'; x.fillRect(0, 0, c.width, 96); x.font = F; x.textBaseline = 'middle';
  let px = 0; L.forEach((s, i) => { x.fillStyle = i % 2 ? TE : AM; x.fillText(s, px, 50); px += x.measureText(s).width + 62; x.fillStyle = BONE; x.fillRect(px - 38, 44, 12, 12); });
  const t = tex(c); t.wrapS = THREE.RepeatWrapping; return t;
}

function frame(x, w, h, title) {
  x.clearRect(0, 0, w, h); x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fillStyle = 'rgba(8,20,24,.93)'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(95,208,219,.6)'; x.stroke();
  [AM, TE, BONE].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(40 + i * 28, 42, 8, 0, 7); x.fill(); });
  x.fillStyle = BONE; x.font = `600 25px ${SANS}`; x.fillText(title, 138, 51); x.fillStyle = 'rgba(95,208,219,.3)'; x.fillRect(5, 78, w - 10, 2);
}

// Har bir oyna draw(t) bilan jonli qayta chiziladi
const DRAW = {
  post(x, w, h, t) { // ijtimoiy tarmoq posti: layk va izohlar uchadi
    frame(x, w, h, 'Yangi post'); const g = x.createLinearGradient(28, 100, 430, 480); g.addColorStop(0, '#1c5f6b'); g.addColorStop(1, '#c8930a'); x.fillStyle = g; x.beginPath(); x.roundRect(28, 100, 400, 408, 20); x.fill();
    const k = 1 + 0.06 * Math.sin(t * 3); x.fillStyle = 'rgba(5,9,11,.55)'; x.beginPath(); x.arc(228, 304, 62 * k, 0, 7); x.fill(); x.fillStyle = BONE; x.beginPath(); x.moveTo(210, 272); x.lineTo(262, 304); x.lineTo(210, 336); x.fill();
    x.fillStyle = 'rgba(237,231,220,.3)'; x.fillRect(52, 480, 352, 8); x.fillStyle = AM; x.fillRect(52, 480, 352 * ((t * 0.12) % 1), 8);
    [['Layk', 0], ['Izoh', 5], ['Ulashish', 6]].forEach(([s, i], n) => { const y = 160 + n * 84; icon(x, i, 486, y, 0.52, n ? TE : AM); x.fillStyle = BONE; x.font = `600 27px ${SANS}`; x.fillText(s, 530, y + 9); });
    for (let i = 0; i < 5; i++) { const q = (t * 0.22 + i / 5) % 1; x.globalAlpha = Math.sin(q * Math.PI); icon(x, 0, 490 + i * 42 + Math.sin(q * 6 + i) * 12, 510 - q * 130, 0.34 + 0.12 * (i % 3), i % 2 ? '#ff6b6b' : AM); } x.globalAlpha = 1;
  },
  funnel(x, w, h, t) { // sotuv voronkasi: mijozlar yuqoridan pastga
    frame(x, w, h, 'Sotuv voronkasi'); const L = ['Ko‘rdi', 'Qiziqdi', 'Yozdi', 'Sotib oldi'], C = ['#24505a', '#2f6f79', '#3a8f9a', AM], W = [600, 470, 340, 220, 150];
    L.forEach((s, i) => { const y = 100 + i * 104; x.fillStyle = C[i]; x.beginPath(); x.moveTo(w / 2 - W[i] / 2, y); x.lineTo(w / 2 + W[i] / 2, y); x.lineTo(w / 2 + W[i + 1] / 2, y + 94); x.lineTo(w / 2 - W[i + 1] / 2, y + 94); x.fill(); });
    for (let i = 0; i < 12; i++) { const q = (t * 0.13 + i / 12) % 1, sp = ((i * 37) % 100 / 100 - 0.5) * (1 - q) * 480; x.globalAlpha = Math.min(1, (1 - q) * 4) * 0.75; x.fillStyle = BONE; x.beginPath(); x.arc(w / 2 + sp, 100 + q * 410, 7, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.textAlign = 'center'; L.forEach((s, i) => { x.fillStyle = i === 3 ? '#0A0C0E' : BONE; x.font = `700 ${i === 3 ? 25 : 32}px ${SANS}`; x.fillText(s, w / 2, 156 + i * 104); }); x.textAlign = 'left';
  },
  crm(x, w, h, t) {
    frame(x, w, h, 'Mijozlar'); const cw = (w - 70) / 3, names = ['Yangi', 'Suhbat', 'Sotildi'];
    names.forEach((s, i) => { x.fillStyle = 'rgba(95,208,219,.1)'; x.fillRect(22 + i * (cw + 12), 98, cw, h - 124); x.fillStyle = BONE; x.font = `600 23px ${SANS}`; x.fillText(s, 38 + i * (cw + 12), 134); });
    const card = (cx, cy, c, wd) => { x.fillStyle = c; x.beginPath(); x.roundRect(cx, cy, cw - 24, 74, 10); x.fill(); x.fillStyle = 'rgba(5,9,11,.85)'; x.fillRect(cx + 14, cy + 20, wd, 10); x.fillRect(cx + 14, cy + 44, wd * 0.6, 8); };
    [[0, 1], [0, 2], [1, 1], [1, 2], [2, 1], [2, 2]].forEach(([a, b], i) => card(34 + a * (cw + 12), 152 + b * 88, a === 2 ? '#43a06f' : '#3a7f88', 70 + (i * 23) % 50));
    const p = (t * 0.28) % 1, k = Math.min(2, p * 3), f = Math.floor(k), m = k - f, e = m * m * (3 - 2 * m); card(34 + (f + e) * (cw + 12), 152 - Math.sin(m * Math.PI) * 10, AM, 96);
  },
  chart(x, w, h, t) {
    frame(x, w, h, 'Sotuv o‘sishi'); const n = 11, g = (w - 80) / n;
    for (let i = 0; i < n; i++) { const v = (0.2 + i * 0.062) * (0.88 + 0.12 * Math.sin(t * 1.6 + i)); x.fillStyle = i === n - 1 ? AM : 'rgba(95,208,219,.6)'; x.beginPath(); x.roundRect(42 + i * g, h - 34 - v * (h - 150), g * 0.6, v * (h - 150), 6); x.fill(); }
    x.strokeStyle = BONE; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(42 + i * g + g * 0.3, h - 64 - (0.24 + i * 0.062 + 0.04 * Math.sin(t + i * 1.7)) * (h - 150)); x.stroke();
  },
  bot(x, w, h, t) {
    frame(x, w, h, 'Mijoz bilan suhbat'); const M = [[0, 'Assalomu alaykum!'], [1, 'Narxini bilmoqchiman'], [0, 'Qaysi xizmat kerak?'], [1, 'Reklama va SMM'], [0, 'Menejer hozir bog‘lanadi']], k = Math.floor(t * 0.9) % (M.length + 3);
    x.font = `500 25px ${SANS}`; M.slice(0, k + 1).forEach(([me, s], i) => { const bw = x.measureText(s).width + 40, bx = me ? w - bw - 28 : 28; x.fillStyle = me ? AM : '#24505a'; x.beginPath(); x.roundRect(bx, 100 + i * 76, bw, 58, 18); x.fill(); x.fillStyle = me ? '#0A0C0E' : BONE; x.fillText(s, bx + 20, 138 + i * 76); });
  },
  plan(x, w, h, t) { // kunlik ish ro'yxati birma-bir belgilanadi
    frame(x, w, h, 'Bugungi reja'); const L = ['Kontent joylash', 'Reklamani yoqish', 'Mijozga qo‘ng‘iroq', 'Taklif yuborish', 'Bitimni yopish'], n = Math.floor(t * 0.9) % (L.length + 3);
    L.forEach((s, i) => { const y = 126 + i * 80, on = i < n; x.beginPath(); x.roundRect(36, y - 6, 42, 42, 10); x.lineWidth = 4; x.strokeStyle = on ? AM : DIM; if (on) { x.fillStyle = AM; x.fill(); } x.stroke();
      if (on) { x.strokeStyle = '#0A0C0E'; x.lineWidth = 6; x.beginPath(); x.moveTo(46, y + 16); x.lineTo(55, y + 25); x.lineTo(69, y + 6); x.stroke(); } x.fillStyle = on ? BONE : '#8fb0b6'; x.font = `600 31px ${SANS}`; x.fillText(s, 104, y + 26); });
  },
};
export function panelTexture(kind) {
  const [c, x] = mk(720, 540), t = tex(c); DRAW[kind](x, 720, 540, 3);
  return { t, draw: time => { DRAW[kind](x, 720, 540, time); t.needsUpdate = true; } };
}

export function glowTexture() {
  const [c, x] = mk(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c);
}
