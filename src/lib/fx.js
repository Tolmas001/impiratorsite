// Saytning barcha harakat effektlari. Har bo'limga boshqacha; "harakatni kamaytirish" yoqilgan bo'lsa hech biri ishlamaydi.
import { reducedMotion } from './hooks.js';

const GLYPH = 'MARKETINGSOTUV%+$';
const textNodes = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) if (w.currentNode.nodeValue.trim()) a.push(w.currentNode); return a; };

// Matnni so'zlarga bo'lish: har so'z niqob ostidan chiqadi
function split(el) {
  if (el.querySelector('.w')) return;
  let n = 0;
  textNodes(el).forEach(t => {
    const f = document.createDocumentFragment();
    t.nodeValue.split(/(\s+)/).forEach(s => {
      if (!s.trim()) return s && f.append(' ');
      const w = document.createElement('span'), i = document.createElement('span'); w.className = 'w'; i.textContent = s; i.style.setProperty('--n', n++); w.append(i); f.append(w);
    });
    t.replaceWith(f);
  });
}
// Yozuv aralash harflardan yig'iladi
function scramble(el) {
  if (el.dataset.sc) return; el.dataset.sc = 1;
  const ns = textNodes(el).map(n => [n, n.nodeValue, n.nodeValue]), t0 = performance.now(), D = 900;
  const step = now => {
    const k = (now - t0) / D;
    ns.forEach(x => { const [n, s, was] = x; if (n.nodeValue !== was) return; /* til almashdi — yangi matnga tegmaymiz */ const c = Math.floor(s.length * k); n.nodeValue = k >= 1 ? s : s.slice(0, c) + [...s.slice(c)].map(ch => (ch === ' ' ? ' ' : GLYPH[Math.floor(Math.random() * GLYPH.length)])).join(''); x[2] = n.nodeValue; });
    if (k < 1) requestAnimationFrame(step); else delete el.dataset.sc;
  };
  requestAnimationFrame(step);
}

const els = { mq: [], say: [], line: [], depth: [], fresh: true };
const all = q => [...document.querySelectorAll(q)];

// Sahifa yoki til almashganda: elementlarni kuzatish
export function bindPage() {
  if (reducedMotion()) return () => {};
  document.querySelectorAll('h2.rv,.page h1.rv,.say').forEach(split);
  Object.assign(els, { mq: all('.mq'), say: all('.say'), line: all('[data-line]'), depth: all('[data-depth]'), fresh: true });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
    if (e.target.matches('.lbl')) scramble(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv:not(.in)').forEach(el => {
    const sib = [...el.parentElement.children].filter(x => x.classList.contains('rv'));
    el.style.setProperty('--rd', Math.min(sib.indexOf(el), 8) * 0.08 + 's'); io.observe(el);
  });
  return () => io.disconnect();
}

// Bir marta: scroll va sichqonchaga bog'langan global effektlar
export function initFx() {
  if (reducedMotion()) return () => {};
  const root = document.documentElement, fine = matchMedia('(pointer:fine)').matches;
  let y0 = scrollY, vel = 0, raf = 0, mx = 0;

  const near = (r, vh) => r.top < vh + 80 && r.bottom > -80, prog = document.querySelector('.prog'), cur = document.querySelector('.cur');
  let lastY = -1;
  const paint = () => {
    raf = document.hidden ? 0 : requestAnimationFrame(paint);
    const y = scrollY, dy = y - y0, vh = innerHeight; y0 = y; vel += (Math.max(-60, Math.min(60, dy)) - vel) * 0.18; mx += 1.1 + Math.abs(vel) * 0.5;
    const moved = y !== lastY || els.fresh; lastY = y; els.fresh = false;
    // avval hammasi o'lchanadi, keyin yoziladi — brauzer sahifani qayta-qayta hisoblamaydi
    const mq = els.mq.map(m => [m, m.getBoundingClientRect(), m.firstElementChild.scrollWidth / 2]).filter(x => near(x[1], vh));
    const get = l => (moved ? l.map(s => [s, s.getBoundingClientRect()]).filter(x => near(x[1], vh)) : []);
    const say = get(els.say), line = get(els.line), depth = get(els.depth), H = moved ? root.scrollHeight - vh : 1;
    if (moved && prog) prog.style.transform = `scaleX(${(y / Math.max(1, H)).toFixed(4)})`;
    mq.forEach(([m, , w]) => { if (w) m.firstElementChild.style.transform = `translate3d(${m.classList.contains('flip') ? (mx % w) - w : -(mx % w)}px,0,0) skewX(${(vel * -0.35).toFixed(2)}deg)`; });
    say.forEach(([s, r]) => { const w = s.querySelectorAll('.w>span'), k = (vh * 0.88 - r.top) / (vh * 0.5) * w.length; w.forEach((x, i) => { x.style.opacity = Math.max(0.14, Math.min(1, k - i)); }); }); // matn scroll bilan "yonadi"
    line.forEach(([s, r]) => s.style.setProperty('--ln', Math.max(0, Math.min(1, (vh * 0.75 - r.top) / r.height)).toFixed(3))); // jarayon chizig'i
    depth.forEach(([s, r]) => s.style.setProperty('--dp', Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.8))).toFixed(3))); // bo'limlar chuqurlikdan chiqadi
  };
  const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(paint); };
  wake(); document.addEventListener('visibilitychange', wake);

  let mag = null, tilt = null;
  const move = e => {
    if (cur) cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    // magnit tugmalar
    const b = e.target.closest?.('.btn,.pill,.tg,.fab>button'); if (mag && mag !== b) { mag.style.translate = ''; } mag = b;
    if (b) { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.32}px`; b.style.setProperty('--bx', e.clientX - r.left + 'px'); b.style.setProperty('--by', e.clientY - r.top + 'px'); }
    // yorug'lik kursor ortidan yuradi
    const s = e.target.closest?.('.spot,.dc,.lgs>div,.ros summary,.lst a,.pcta'); if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--sx', e.clientX - r.left + 'px'); s.style.setProperty('--sy', e.clientY - r.top + 'px'); }
    // kartalar to'plami 3D og'adi
    const d = document.querySelector('.deck'); const on = d && d.contains(e.target); if (tilt && !on) { tilt.style.transform = ''; tilt = null; }
    if (on) { tilt = d; const r = d.getBoundingClientRect(); d.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 16}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 14}deg)`; }
    // yakuniy yozuv harflari
    const g = e.target.closest?.('.big'); if (g) g.querySelectorAll('b').forEach(l => { const r = l.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 260); l.style.translate = `0 ${-k * 22}%`; l.style.color = k > 0.45 ? 'var(--gold)' : ''; });
  };
  const over = e => { const a = e.target.closest?.('.links a'); if (a && !a.contains(e.relatedTarget)) scramble(a); };
  // bosilganda uchqunlar
  const spark = e => {
    if (!e.target.closest?.('.btn,.qa button,.pill,.gl button')) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'); s.className = 'spark'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.append(s);
      const a = (i / 14) * 6.283, d = 40 + Math.random() * 70;
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove();
    }
  };
  if (fine) { addEventListener('pointermove', move, { passive: true }); addEventListener('pointerover', over, { passive: true }); root.classList.add('fine'); }
  addEventListener('click', spark);
  return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', wake); removeEventListener('pointermove', move); removeEventListener('pointerover', over); removeEventListener('click', spark); };
}
