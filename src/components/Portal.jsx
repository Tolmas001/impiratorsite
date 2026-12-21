import { useEffect, useRef, useState } from 'react';
import { useI18n, T } from '../lib/i18n.jsx';
import { reducedMotion } from '../lib/hooks.js';

const CUE = { uz: 'Pastga suring', ru: 'Листайте вниз', en: 'Scroll down' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const PEEK = 0.13; // sahifa ochilganda eshiklar o'zi biroz ochilib, ichini ko'rsatadi

// Hero: scroll eshiklarni ochadi, so'ng kamera dasturiy saroy ustunlari orasidan taxtdagi imperatorgacha uchadi.
// Hamma qiymat scroll holatiga bog'langan — yuqoriga qaytilsa portal yopiladi.
export default function Portal() {
  const { lang, u } = useI18n();
  const r = useRef({});
  const set = k => el => { r.current[k] = el; };
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reducedMotion()) return;
    const el = { ...r.current }, [s1, s2] = el.mark.children, touch = matchMedia('(pointer:coarse)').matches;
    let world = null, dead = false, visible = true, geo = {}, tick = false, peek = 0, raf = 0;

    const frame = () => {
      const { vh, vw, pt, ps } = geo, p = clamp((scrollY - pt) / ps);
      const open = ease(clamp(p / 0.3)), e = Math.max(open, peek), fly = clamp((p - 0.1) / 0.82);
      el.pl.style.transform = `translate3d(${-e * 125}%,0,0) rotateY(${e * 24}deg)`; el.pr.style.transform = `translate3d(${e * 125}%,0,0) rotateY(${-e * 24}deg)`;
      el.pl.style.visibility = el.pr.style.visibility = e > 0.985 ? 'hidden' : 'visible';
      el.da.style.transform = `translate3d(${-e * vw * 0.4}px,${-e * vh * 0.36}px,0)`; el.db.style.transform = `translate3d(${e * vw * 0.4}px,${e * vh * 0.36}px,0)`;
      const out = ease(clamp((p - 0.06) / 0.26));
      s1.style.transform = `translate3d(${-out * vw * 0.62}px,0,0) skewX(${out * 14}deg)`; s2.style.transform = `translate3d(${out * vw * 0.62}px,0,0) skewX(${-out * 14}deg)`;
      el.mark.style.opacity = 1 - out; el.mark.style.visibility = out > 0.99 ? 'hidden' : 'visible';
      el.first.style.opacity = clamp(1 - p * 5); el.first.style.visibility = p > 0.2 ? 'hidden' : 'visible';
      const mid = clamp((p - 0.33) / 0.08) * (1 - clamp((p - 0.54) / 0.07)), end = ease(clamp((p - 0.84) / 0.1));
      el.mid.style.opacity = mid; el.mid.style.transform = `translateY(${(1 - mid) * 40}px)`; el.mid.style.visibility = mid > 0.01 ? 'visible' : 'hidden';
      el.end.style.opacity = end; el.end.style.transform = `translateY(${(1 - end) * 60}px)`; el.end.style.visibility = end > 0.02 ? 'visible' : 'hidden';
      el.stage.style.setProperty('--e', open.toFixed(3)); el.stage.style.setProperty('--end', end.toFixed(3));
      world?.setProgress(fly);
    };
    const measure = () => { geo = { vh: innerHeight, vw: innerWidth, pt: el.portal.offsetTop, ps: el.portal.offsetHeight - innerHeight }; world?.resize(el.stage.clientWidth, el.stage.clientHeight); frame(); };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(measure, 120); };
    const onMove = e => { const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1; world?.setPointer(x, y); el.mark.style.setProperty('--mx', x.toFixed(3)); el.mark.style.setProperty('--my', y.toFixed(3)); };
    const onTap = e => { if (e.target.closest('a')) return; world?.pulse(); el.ring.style.left = e.clientX + 'px'; el.ring.style.top = e.clientY - el.stage.getBoundingClientRect().top + 'px'; el.ring.classList.remove('go'); void el.ring.offsetWidth; el.ring.classList.add('go'); };
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (world?.ready) visible && !document.hidden ? world.start() : world.stop(); });
    const onVis = () => { if (world?.ready) visible && !document.hidden ? world.start() : world.stop(); };

    measure();
    let t0 = 0; const intro = now => { t0 ||= now; const k = clamp((now - t0) / 1500); peek = PEEK * (1 - Math.pow(1 - k, 4)); frame(); if (k < 1) raf = requestAnimationFrame(intro); };
    // Eshiklar sahna to'liq tayyor bo'lgach ochiladi (og'ir ish animatsiyaga tushmasin); internet sekin bo'lsa — 2 soniyadan keyin surat bilan
    let opened = false; const open = () => { if (!opened && !dead) { opened = true; raf = requestAnimationFrame(intro); } }; const wait = setTimeout(open, 2000);
    // 3D sahna alohida fayl; yuklanguncha (yoki WebGL bo'lmasa) xuddi shu sahnaning surati turadi
    import('../three/scene.js').then(async m => {
      await document.fonts?.ready; if (dead) return;
      try { world = m.createScene(el.canvas, { mobile: touch || innerWidth < 800 }); } catch { return; }
      measure(); await world.warm(); if (dead) return;
      onVis(); setReady(true); open();
    }).catch(() => {}).finally(() => { if (!world) open(); });
    io.observe(el.stage);
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize, { passive: true }); document.addEventListener('visibilitychange', onVis);
    if (!touch) addEventListener('pointermove', onMove, { passive: true }); el.stage.addEventListener('click', onTap);
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(rt); clearTimeout(wait); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); el.stage.removeEventListener('click', onTap); world?.dispose(); };
  }, []);

  return (
    <section className={'portal' + (ready ? ' ready' : '')} id="bosh" ref={set('portal')} aria-label="Imperator Biznes">
      <div className="stage" ref={set('stage')}>
        <img className="scene" src="/hero-1920.webp" srcSet="/hero-800.webp 800w, /hero-1200.webp 1200w, /hero-1920.webp 1920w" sizes="max(100vw, 160vh)" width="1920" height="1200" fetchPriority="high" decoding="async" alt="" />
        <canvas className="scene gl" ref={set('canvas')} aria-hidden="true" />
        <div className="veil" />
        <div className="pan l" ref={set('pl')} /><div className="pan r" ref={set('pr')} />
        <i className="dot a" ref={set('da')} /><i className="dot b" ref={set('db')} /><i className="ring" ref={set('ring')} />
        <h1 className="mark" ref={set('mark')} aria-label="Imperator Biznes">{['Imperator', 'Biznes'].map((w, j) => <span key={w} aria-hidden="true">{[...w].map((c, i) => <b key={i} style={{ '--n': i + j * 9 }}>{c}</b>)}</span>)}</h1>
        <div className="first" ref={set('first')}>
          <div className="meta t"><T className="lbl" k="k0" /><T className="lbl" k="k1" /></div>
          <div className="meta b"><T as="p" className="tag" k="k2" /><span className="cue lbl"><i />{CUE[lang]}</span></div>
        </div>
        <p className="mid" ref={set('mid')}>{u('mid')}</p>
        <div className="end" ref={set('end')}><T as="p" k="k2" className="endh" /><T as="p" k="k72" /><T as="div" k="k73" className="acts" /></div>
      </div>
    </section>
  );
}
