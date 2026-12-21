import { useEffect, useRef } from 'react';
import { useI18n, T, Html } from '../lib/i18n.jsx';
import { Link } from '../lib/router.jsx';
import { CASE_SLUGS, CFG } from '../config.js';
import { reducedMotion } from '../lib/hooks.js';

const KP = [['2–5×', 'k46'], ['30–50%', 'k47'], ['+40%', 'k48'], ['70%', 'k49']];
const HEAD = ['k51', 'k52', 'k53', 'k54', 'k55', 'k56', 'k57'];

export default function Results() {
  const { d, t, u } = useI18n();
  const kp = useRef(null);

  // KPI raqamlari 0 dan sanab chiqadi
  useEffect(() => {
    if (reducedMotion()) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.disconnect();
      e.target.querySelectorAll('b').forEach(el => {
        const src = el.textContent, t0 = performance.now();
        const step = now => { const k = Math.min(1, (now - t0) / 1500), ee = 1 - Math.pow(1 - k, 3); el.textContent = src.replace(/\d+/g, m => Math.round(+m * ee)); if (k < 1) requestAnimationFrame(step); else el.textContent = src; };
        requestAnimationFrame(step);
      });
    }), { threshold: 0.5 });
    io.observe(kp.current);
    return () => io.disconnect();
  }, []);

  const H = HEAD.map(k => t(k).replace(/<[^>]+>/g, ''));
  return (
    <section className="band res" id="natijalar" data-depth>
      <div className="wrap">
        <T as="p" k="k43" className="lbl rv" />
        <T as="h2" k="k44" className="rv" style={{ marginTop: 18 }} />
        <T as="p" k="k45" className="lead rv" />
        <div className="kp rv" ref={kp}>{KP.map(([n, k]) => <div key={k}><b>{n}</b><T k={k} /></div>)}</div>
        <div className="ros">
          {d.R.map((c, i) => (
            <details className="rv" key={CASE_SLUGS[i]}>
              <summary><span className="lbl">{c[1]}</span><b>{c[0]}</b><em>{c[7]}</em></summary>
              <ul>{c[8].map((x, j) => <Html as="li" key={j} html={x} />)}<li><Link to={'/keys/' + CASE_SLUGS[i]} style={{ color: 'var(--am)' }}>{u('caseOpen')}</Link></li></ul>
            </details>
          ))}
        </div>
        <div className="tb rv">
          <T as="p" k="k50" className="lbl" />
          <div style={{ marginTop: 18 }}>
            <table>
              <thead><tr>{HEAD.map(k => <T as="th" key={k} k={k} />)}</tr></thead>
              <tbody>
                {d.R.map((c, i) => (
                  <tr key={CASE_SLUGS[i]}>
                    <td data-l={H[0]}><Link to={'/keys/' + CASE_SLUGS[i]} style={{ textDecoration: 'none' }}>{c[0]}</Link></td>
                    {[c[2], c[3], c[4], c[5], c[6], c[7]].map((v, j) => <td key={j} data-l={H[j + 1]}>{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <T as="p" k="k58" className="cap" />
        </div>
      </div>
    </section>
  );
}

const PH = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="12" cy="8.5" r="4" /><path d="M4 21c1.2-4 4.2-6 8-6s6.8 2 8 6" /></svg>;

export function Trust() {
  const { d, u } = useI18n();
  const f = CFG.founder, rv = CFG.reviews;
  return (
    <section className="band tr" id="ishonch">
      <div className="wrap">
        {(f.name || CFG.preview) && (
          <div className="fd">
            {f.name ? <>
              <div className="ph rv">{f.photo ? <img src={f.photo} alt={f.name} loading="lazy" /> : PH}</div>
              <div><p className="lbl rv"><b>{u('fdL')}</b></p><blockquote className="rv">{f.text}</blockquote><div className="who rv"><b>{f.name}</b><span className="lbl">{f.role}</span></div></div>
            </> : <>
              <div className="ph slot">{PH}<span>{u('fdSlot')}</span></div>
              <div><p className="lbl"><b>{u('fdL')}</b></p><div className="slot" style={{ marginTop: 18, minHeight: 160 }}>{u('fdText')}</div></div>
            </>}
          </div>
        )}
        <div>
          <T as="p" k="tr.l1" className="lbl rv" />
          <div className="lgs rv">{d.R.map(c => <div key={c[0]}>{CFG.logos[c[0]] ? <img src={CFG.logos[c[0]]} alt={c[0]} loading="lazy" /> : c[0]}</div>)}</div>
        </div>
        {(rv.length > 0 || CFG.preview) && (
          <div>
            <T as="p" k="tr.l2" className="lbl rv" />
            <div className="rvs">
              {rv.length ? rv.map((r, i) => (
                <figure className="rvw rv" style={{ margin: 0 }} key={i}>
                  {r.video && <video src={r.video} controls preload="none" playsInline />}
                  {r.text && <p>“{r.text}”</p>}
                  <figcaption className="au">{r.photo && <img src={r.photo} alt="" loading="lazy" />}<div><b>{r.name}</b><span>{[r.role, r.company].filter(Boolean).join(', ')}</span></div></figcaption>
                </figure>
              )) : [1, 2, 3].map(i => <div className="slot" style={{ minHeight: 200 }} key={i}>{u('rvSlot')}</div>)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
