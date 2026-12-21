import { useEffect, useRef } from 'react';
import { T } from '../lib/i18n.jsx';
import { reducedMotion } from '../lib/hooks.js';

const STEPS = [['01', 'k8', 'k9'], ['02', 'k10', 'k11'], ['03', 'k12', 'k13'], ['04', 'k14', 'k15']];
const VALUES = [['k17', 'k18', 'k19'], ['k20', 'k21', 'k22'], ['k23', 'k24', 'k25'], ['k26', 'k27', 'k28'], ['k29', 'k30', 'k31']];
const SPOKES = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return [200 + Math.cos(a) * 74, 200 + Math.sin(a) * 74, 200 + Math.cos(a) * 146, 200 + Math.sin(a) * 146]; });

export default function About() {
  const sec = useRef(null), orb = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    let tick = false;
    const frame = () => {
      const r = sec.current.getBoundingClientRect(), vh = innerHeight;
      if (r.top > vh || r.bottom < 0) return;
      const q = (vh - r.top) / (vh + r.height);
      orb.current.style.transform = `translate3d(0,${(q - 0.5) * -160}px,0) rotate(${q * 90}deg)`;
    };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } };
    addEventListener('scroll', on, { passive: true }); frame();
    return () => removeEventListener('scroll', on);
  }, []);

  return (
    <section className="band st" id="haqimizda" ref={sec}>
      <div className="orb" ref={orb} aria-hidden="true">
        <svg viewBox="0 0 400 400">
          <defs><radialGradient id="og" cx=".42" cy=".38" r=".7"><stop offset="0" stopColor="#3a3430" /><stop offset=".6" stopColor="#16191b" /><stop offset="1" stopColor="#0a0c0e" /></radialGradient></defs>
          <circle cx="200" cy="200" r="200" fill="url(#og)" />
          <g fill="none" stroke="#EDE7DC" strokeOpacity=".5"><circle cx="200" cy="200" r="150" /><circle cx="200" cy="200" r="118" strokeDasharray="3 9" /><circle cx="200" cy="200" r="70" /></g>
          <g stroke="#FFCF13" strokeOpacity=".55" strokeWidth="2">{SPOKES.map((s, i) => <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} />)}</g>
          <circle cx="200" cy="200" r="22" fill="none" stroke="#5fa4ab" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map(i => <g key={i} className="sat" style={{ '--i': i }}><circle cx="200" cy={i % 2 ? 82 : 50} r={i % 2 ? 6 : 9} fill={i % 2 ? '#5fa4ab' : '#FFCF13'} /></g>)}
        </svg>
      </div>
      <div className="wrap">
        <T as="p" k="k3" className="lbl rv" />
        <T as="p" k="k4" className="say rv" />
        <T as="p" k="k5" className="lead rv" />
        <div className="idx rv"><b>10 000+</b><T as="p" k="k6" /></div>
        <div className="cols2">
          <div>
            <T as="p" k="k7" className="lbl rv" />
            <div className="rows line" data-line style={{ marginTop: 16 }}>
              {STEPS.map(([n, a, b]) => <div className="rv" key={n}><span>{n}</span><div><T as="b" k={a} /><T as="p" k={b} /></div></div>)}
            </div>
          </div>
          <div>
            <T as="p" k="k16" className="lbl rv" />
            <div className="rows" style={{ marginTop: 16 }}>
              {VALUES.map(([n, a, b]) => <div className="rv" key={n}><T k={n} /><div><T as="b" k={a} /><T as="p" k={b} /></div></div>)}
            </div>
          </div>
        </div>
        <div className="why rv">{['k32', 'k33', 'k34', 'k35', 'k36'].map(k => <T key={k} k={k} />)}</div>
      </div>
    </section>
  );
}
