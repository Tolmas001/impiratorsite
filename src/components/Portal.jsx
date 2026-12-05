import { useEffect, useRef } from 'react';
import { useI18n, T } from '../lib/i18n.jsx';
import { reducedMotion } from '../lib/hooks.js';

const CUE = { uz: 'Pastga suring', ru: 'Листайте вниз', en: 'Scroll down' };
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Hero: ikki panel scroll bilan ochiladi, sarlavha kattalashib ikkiga ajraladi.
// Hamma qiymat scroll holatiga bog'langan — yuqoriga qaytilsa portal yopiladi.
export default function Portal() {
  const { lang } = useI18n();
  const r = useRef({});
  const set = k => el => { r.current[k] = el; };

  useEffect(() => {
    if (reducedMotion()) return;
    const el = r.current;
    const [s1, s2] = el.mark.children;
    let w1 = 0, w2 = 0, geo = {}, last = -1, tick = false;
    const measure = () => {
      el.mark.style.transform = 'translateY(-50%)'; el.mark.style.letterSpacing = '';
      s1.style.transform = s2.style.transform = '';
      w1 = s1.offsetWidth; w2 = s2.offsetWidth;
      geo = { vh: innerHeight, vw: innerWidth, pt: el.portal.offsetTop, ps: el.portal.offsetHeight - innerHeight };
    };
    const frame = () => {
      const { vh, vw, pt, ps } = geo;
      const p = Math.min(1, Math.max(0, (scrollY - pt) / ps)), e = ease(Math.min(1, p * 1.25));
      if (e === last) return; last = e;
      el.pl.style.transform = `translate3d(${-e * 105}%,0,0)`; el.pr.style.transform = `translate3d(${e * 105}%,0,0)`;
      el.scene.style.transform = `scale(${1.16 - 0.16 * e})`; el.duo.style.opacity = (e * 0.32).toFixed(3);
      el.da.style.transform = `translate3d(${-e * vw * 0.4}px,${-e * vh * 0.36}px,0)`; el.db.style.transform = `translate3d(${e * vw * 0.4}px,${e * vh * 0.36}px,0)`;
      el.da.style.opacity = el.db.style.opacity = (1 - p * 0.6).toFixed(2);
      el.mark.style.transform = `translateY(-50%) scale(${1 + 0.16 * e})`; el.mark.style.letterSpacing = (0.06 - 0.09 * e).toFixed(4) + 'em';
      s1.style.transform = `translate3d(${-e * w1 * 0.3}px,0,0)`; s2.style.transform = `translate3d(${e * w2 * 0.3}px,0,0)`;
      el.cue.style.opacity = Math.max(0, 1 - p * 3).toFixed(2);
      el.stage.style.setProperty('--e', e.toFixed(3));
      el.hl.style.transform = `translate(-50%,-50%) translateY(${-e * vh * 0.12}px) scale(${1 - e * 0.25})`; el.hl.style.opacity = (1 - e * 0.15).toFixed(2);
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { measure(); last = -1; frame(); }, 120); };
    measure(); frame();
    document.fonts?.ready.then(() => { measure(); last = -1; frame(); });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize, { passive: true });
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); clearTimeout(rt); };
  }, []);

  return (
    <section className="portal" id="bosh" ref={set('portal')} aria-label="Imperator Biznes">
      <div className="stage" ref={set('stage')}>
        <img className="scene" ref={set('scene')} src="/hero-1920.webp" srcSet="/hero-800.webp 800w, /hero-1200.webp 1200w, /hero-1920.webp 1920w" sizes="max(100vw, 160vh)" width="1920" height="1200" fetchpriority="high" decoding="async" alt="Imperator Biznes" />
        <div className="duo" ref={set('duo')} />
        <div className="veil" />
        <div className="pan l" ref={set('pl')} /><div className="pan r" ref={set('pr')} />
        <i className="dot a" ref={set('da')} /><i className="dot b" ref={set('db')} />
        <div className="hl" ref={set('hl')} aria-hidden="true"><span className="lg" /></div>
        <h1 className="mark" ref={set('mark')}><span>Imperator</span><span>Biznes</span></h1>
        <div className="meta t"><T className="lbl" k="k0" /><T className="lbl" k="k1" /></div>
        <div className="meta b"><T as="p" className="tag" k="k2" /><span className="cue lbl" ref={set('cue')}><i />{CUE[lang]}</span></div>
      </div>
    </section>
  );
}
