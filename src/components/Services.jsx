import { useEffect, useMemo, useRef } from 'react';
import { useI18n, T, Html } from '../lib/i18n.jsx';
import { DeptArt } from './Fx.jsx';
import { navigate } from '../lib/router.jsx';
import { SERVICE_SLUGS } from '../config.js';
import { pad, reducedMotion } from '../lib/hooks.js';

export const useServices = () => {
  const { d } = useI18n();
  return useMemo(() => d.G.flatMap(g => g.items.map(s => ({ ...s, g: g.name, gid: g.id }))).map((s, i) => ({ ...s, slug: SERVICE_SLUGS[i], i })), [d]);
};

const pose = k => `translate(${k * 11}px,${-k * 11}px) scale(${1 - k * 0.045}) rotate(${(k % 2 ? 1 : -1) * k * 1.4}deg)`;

// Xizmatlar to'plami: kartani tortib chetga tashlash, ← → tugmalari, Enter — sahifa
export default function Services() {
  const { d, u } = useI18n();
  const ALL = useServices();
  const deckRef = useRef(null), dotsRef = useRef(null), ctrRef = useRef(null), glRef = useRef(null);
  const order = useRef(ALL.map((_, i) => i));
  const api = useRef({});

  useEffect(() => {
    const deck = deckRef.current;
    const cards = () => [...deck.children];
    const red = reducedMotion();
    const W = () => deck.clientWidth;
    const layout = skip => {
      const cs = cards();
      order.current.forEach((ci, k) => {
        const c = cs[ci]; if (!c || c === skip) return;
        Object.assign(c.style, { zIndex: 200 - k, transform: pose(Math.min(k, 3)), opacity: k < 4 ? 1 : 0, visibility: k < 5 ? 'visible' : 'hidden', pointerEvents: k ? 'none' : 'auto' });
        c.setAttribute('aria-hidden', k ? 'true' : 'false');
      });
      const t = order.current[0];
      [...dotsRef.current.children].forEach((x, i) => x.classList.toggle('on', i === t));
      ctrRef.current.textContent = `${pad(t + 1)} / ${ALL.length}`;
      [...glRef.current.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.g === ALL[t].gid));
    };
    const thr = dir => {
      const c = cards()[order.current[0]];
      c.style.transition = 'transform .5s cubic-bezier(.3,.6,.3,1),opacity .5s';
      c.style.transform = `translate(${dir * W() * 1.15}px,-46px) rotate(${dir * 26}deg)`; c.style.opacity = 0;
      order.current.push(order.current.shift()); layout(c);
      setTimeout(() => { c.style.transition = 'none'; c.style.transform = pose(3); void c.offsetWidth; c.style.transition = ''; layout(); }, red ? 0 : 260);
    };
    const prev = () => {
      order.current.unshift(order.current.pop());
      const c = cards()[order.current[0]];
      Object.assign(c.style, { transition: 'none', transform: `translate(${-W() * 1.15}px,-46px) rotate(-26deg)`, opacity: 0, visibility: 'visible', zIndex: 300 });
      void c.offsetWidth; c.style.transition = ''; layout();
    };
    const goto = i => { order.current = ALL.map((_, k) => (k + i) % ALL.length); cards().forEach(c => (c.style.transition = 'none')); layout(); void deck.offsetWidth; cards().forEach(c => (c.style.transition = '')); };
    const open = () => navigate('/xizmat/' + ALL[order.current[0]].slug);
    api.current = { goto, open, layout };

    let drag = null;
    const down = e => { const c = e.target.closest('.dc'); if (!c || c !== cards()[order.current[0]]) return; drag = { c, x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId }; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; c.classList.add('drag'); };
    const move = e => { if (!drag || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x; drag.c.style.transform = `translate(${drag.dx}px,${(e.clientY - drag.y) * 0.25}px) rotate(${drag.dx * 0.06}deg) scale(1.03)`; };
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { c, dx } = drag; drag = null; c.classList.remove('drag'); c.style.transition = '';
      if (Math.abs(dx) > W() * 0.1) thr(Math.sign(dx)); else { layout(); if (Math.abs(dx) < 5 && e.type === 'pointerup') open(); }
    };
    const key = e => { if (e.key === 'ArrowRight') { e.preventDefault(); thr(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
    deck.addEventListener('pointerdown', down); deck.addEventListener('pointermove', move);
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end); deck.addEventListener('keydown', key);
    cards().forEach(c => (c.style.transition = 'none')); layout(); void deck.offsetWidth; cards().forEach(c => (c.style.transition = ''));
    return () => { deck.removeEventListener('pointerdown', down); deck.removeEventListener('pointermove', move); deck.removeEventListener('pointerup', end); deck.removeEventListener('pointercancel', end); deck.removeEventListener('keydown', key); };
  }, [ALL]);

  return (
    <section className="band rel" id="xizmatlar">
      <div className="wrap">
        <div>
          <T as="p" k="k37" className="lbl rv" />
          <T as="h2" k="k38" className="rv" style={{ marginTop: 18 }} />
          <T as="p" k="k39" className="lead rv" />
          <div className="gl rv" ref={glRef}>
            {d.G.map(g => <button key={g.id} data-g={g.id} aria-pressed="false" onClick={() => api.current.goto(ALL.findIndex(s => s.gid === g.id))}>{g.name}</button>)}
          </div>
          <div className="acts rv"><T as="button" k="k40" className="btn" onClick={() => api.current.open()} /><T as="a" k="k41" className="btn o" href="#aloqa" /></div>
        </div>
        <div>
          <div className="deck" ref={deckRef} tabIndex={0} role="group" aria-roledescription="carousel" aria-label={u('svc')}>
            {ALL.map((s, i) => (
              <article className="dc" key={s.slug}>
                <span className="gh">{pad(i + 1)}</span>
                <div className="hd"><span className="lbl"><b>{s.g}</b></span><span className="lbl">{pad(i + 1)} / {ALL.length}</span></div>
                <DeptArt id={s.gid} />
                <Html as="h3" html={s.t} />
                <Html as="p" className="s" html={s.s} />
                <ul>{s.r.slice(0, 2).map((x, j) => <Html as="li" key={j} html={x} />)}</ul>
                <span className="more">{u('more')}</span>
              </article>
            ))}
          </div>
          <div className="dk"><div className="dots" ref={dotsRef} aria-hidden="true">{ALL.map(s => <i key={s.slug} />)}</div><span className="ctr" ref={ctrRef} /></div>
          <T as="p" k="k42" className="lbl hint" />
        </div>
      </div>
    </section>
  );
}
