// Ekranlardagi barcha "dastur" tasvirlari canvas'da chiziladi — tashqi rasm yo'q
import * as THREE from 'three';

const AM = '#FFCF13', TE = '#5fd0db', BONE = '#EDE7DC', DIM = '#54727a';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const MONO = 'Menlo,Consolas,monospace', SANS = '"Sora","Golos Text",sans-serif';

export const CODE = [
  ['const ', 'lid', ' = await ', 'sayt.ariza', '();'], ['crm.', 'yarat', '({ ', 'lid', ' });'], ['if (lid.', 'yangi', ') {'], ['  bot.', 'xabar', '(menejer);'], ['  vazifa.', 'qoy', '("15 daqiqa");'], ['}'],
  ['const ', 'sotuv', ' = crm.', 'hisobot', '("kun");'], ['return ', 'sotuv', '.map(', 'tahlil', ');'], ['reklama.', 'optimallashtir', '();'], ['jamoa.', 'kpi', '.', 'yangila', '();'], ['export ', 'default', ' ', 'tizim', ';'], ['// egasiz ham ishlaydi'],
];
const codeLine = (x, line, px, py, a = 1) => {
  let cx = px; x.globalAlpha = a;
  line.forEach((s, i) => { x.fillStyle = s.startsWith('//') ? DIM : i % 2 ? AM : i % 4 ? BONE : TE; x.fillText(s, cx, py); cx += x.measureText(s).width; });
  x.globalAlpha = 1; return cx;
};

export function columnTexture() {
  const [c, x] = mk(1024, 1024); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.font = `600 25px ${MONO}`;
  for (let col = 0; col < 3; col++) for (let r = 0; r < 26; r++) if (rnd() > 0.16) codeLine(x, CODE[Math.floor(rnd() * CODE.length)], 10 + col * 345 + (rnd() > 0.6 ? 26 : 0), 32 + r * 39.4, 0.35 + rnd() * 0.65);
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
  code(x, w, h, t) {
    frame(x, w, h, 'avtomatlashtirish.js'); x.font = `500 25px ${MONO}`;
    const total = CODE.reduce((s, l) => s + l.join('').length, 0); let n = Math.floor(t * 26) % (total + 60);
    CODE.forEach((l, i) => { const y = 124 + i * 34; x.fillStyle = DIM; x.fillText(String(i + 1).padStart(2, ' '), 22, y); if (n <= 0) return; const part = l.map(s => { const k = s.slice(0, Math.max(0, n)); n -= s.length; return k; }); const e = codeLine(x, part, 76, y); if (n <= 0) { x.fillStyle = AM; x.fillRect(e + 3, y - 21, 12, 26); } });
  },
  crm(x, w, h, t) {
    frame(x, w, h, 'CRM'); const cw = (w - 70) / 3, names = ['Yangi', 'Suhbat', 'Sotildi'];
    names.forEach((s, i) => { x.fillStyle = 'rgba(95,208,219,.1)'; x.fillRect(22 + i * (cw + 12), 98, cw, h - 124); x.fillStyle = BONE; x.font = `600 23px ${SANS}`; x.fillText(s, 38 + i * (cw + 12), 134); });
    const card = (cx, cy, c, wd) => { x.fillStyle = c; x.beginPath(); x.roundRect(cx, cy, cw - 24, 74, 10); x.fill(); x.fillStyle = 'rgba(5,9,11,.85)'; x.fillRect(cx + 14, cy + 20, wd, 10); x.fillRect(cx + 14, cy + 44, wd * 0.6, 8); };
    [[0, 1], [0, 2], [1, 1], [1, 2], [2, 1], [2, 2]].forEach(([a, b], i) => card(34 + a * (cw + 12), 152 + b * 88, a === 2 ? '#43a06f' : '#3a7f88', 70 + (i * 23) % 50));
    const p = (t * 0.28) % 1, k = Math.min(2, p * 3), f = Math.floor(k), m = k - f, e = m * m * (3 - 2 * m); card(34 + (f + e) * (cw + 12), 152 - Math.sin(m * Math.PI) * 10, AM, 96);
  },
  chart(x, w, h, t) {
    frame(x, w, h, 'Analitika'); const n = 11, g = (w - 80) / n;
    for (let i = 0; i < n; i++) { const v = (0.2 + i * 0.062) * (0.88 + 0.12 * Math.sin(t * 1.6 + i)); x.fillStyle = i === n - 1 ? AM : 'rgba(95,208,219,.6)'; x.beginPath(); x.roundRect(42 + i * g, h - 34 - v * (h - 150), g * 0.6, v * (h - 150), 6); x.fill(); }
    x.strokeStyle = BONE; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(42 + i * g + g * 0.3, h - 64 - (0.24 + i * 0.062 + 0.04 * Math.sin(t + i * 1.7)) * (h - 150)); x.stroke();
  },
  bot(x, w, h, t) {
    frame(x, w, h, 'Telegram bot'); const M = [[0, 'Assalomu alaykum!'], [1, 'Narxini bilmoqchiman'], [0, 'Qaysi xizmat kerak?'], [1, 'CRM va sayt'], [0, 'Menejer hozir bog‘lanadi']], k = Math.floor(t * 0.9) % (M.length + 3);
    x.font = `500 25px ${SANS}`; M.slice(0, k + 1).forEach(([me, s], i) => { const bw = x.measureText(s).width + 40, bx = me ? w - bw - 28 : 28; x.fillStyle = me ? AM : '#24505a'; x.beginPath(); x.roundRect(bx, 100 + i * 76, bw, 58, 18); x.fill(); x.fillStyle = me ? '#0A0C0E' : BONE; x.fillText(s, bx + 20, 138 + i * 76); });
  },
  term(x, w, h, t) {
    frame(x, w, h, 'server'); x.font = `500 25px ${MONO}`; const L = ['$ deploy --prod', '✓ sayt yig‘ildi', '✓ testlar o‘tdi', '✓ CRM ulandi', '✓ bot ishga tushdi', '● tizim ishlayapti'];
    L.slice(0, 1 + (Math.floor(t * 1.4) % (L.length + 4))).forEach((s, i) => { x.fillStyle = i ? (i === 5 ? AM : '#7fe0a8') : BONE; x.fillText(s, 34, 132 + i * 50); });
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
