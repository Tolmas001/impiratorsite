import { useEffect } from 'react';
import { useI18n, Html } from '../lib/i18n.jsx';
import { Link, navigate } from '../lib/router.jsx';
import { usePrefill } from '../lib/prefill.jsx';
import { CFG, CASE_SLUGS, BLOG_SLUGS } from '../config.js';
import { useServices } from '../components/Services.jsx';
import { Marquee } from '../components/Fx.jsx';
import Portal from '../components/Portal.jsx';
import About from '../components/About.jsx';
import Services from '../components/Services.jsx';
import Results, { Trust } from '../components/Results.jsx';
import Tools from '../components/Tools.jsx';
import Contact, { Lists } from '../components/Contact.jsx';

export function Home() {
  return (
    <>
      <Portal />
      <Marquee />
      <About />
      <Services />
      <Results />
      <Trust />
      <Marquee flip />
      <Tools />
      <Lists />
      <Contact />
    </>
  );
}

const List = ({ items, className = 'chk' }) => <ul className={className}>{items.map((x, i) => <Html as="li" key={i} html={x} />)}</ul>;

function Crumb({ to, label, current }) {
  const { u } = useI18n();
  return <p className="crumb lbl"><Link to="/">{u('home')}</Link><span>/</span><a href={'/' + to}>{label}</a>{current && <><span>/</span><span style={{ color: 'var(--ink)' }}>{current}</span></>}</p>;
}

function Cta({ title, service }) {
  const { u } = useI18n();
  const { prefill } = usePrefill();
  return (
    <div className="pcta rv">
      <h2>{title}</h2>
      <a className="btn" href="/#aloqa" onClick={e => { e.preventDefault(); if (service) prefill({ service }); navigate('/#aloqa'); }}>{u('ctaSvc')}</a>
    </div>
  );
}

const useTitle = title => useEffect(() => { document.title = title + ' — Imperator Biznes'; }, [title]);

export function ServicePage({ slug }) {
  const { u } = useI18n();
  const ALL = useServices();
  const i = ALL.findIndex(s => s.slug === slug);
  const s = ALL[i];
  useTitle(s ? s.t : '404');
  if (!s) return <NotFound />;
  const p = ALL[(i - 1 + ALL.length) % ALL.length], n = ALL[(i + 1) % ALL.length];
  return (
    <main className="page" tabIndex={-1}>
      <Crumb to="#xizmatlar" label={u('svc')} current={s.g} />
      <Html as="h1" className="rv" html={s.t} />
      <Html as="p" className="lead rv" html={s.s} />
      <div className="pg2">
        {s.p && <div className="blk rv"><h2>{s.pl || u('problem')}</h2><Html as="p" html={s.p} /></div>}
        <div className="blk rv"><h2>{s.yl || u('solution')}</h2><Html as="p" html={s.y} /></div>
      </div>
      <div className="tline rv"><p className="lbl"><b>{s.jl || u('process')}</b></p><List items={s.j} className="" /></div>
      <div className="pg2">
        <div className="blk rv"><h2>{u('result')}</h2><List items={s.r} /></div>
        <div className="blk rv"><h2>{u('benefits')}</h2><List items={s.a} /></div>
      </div>
      <Cta title={u('ctaH')} service={s.t} />
      <nav className="pnav">
        <Link to={'/xizmat/' + p.slug}><span className="lbl">← {u('prev')}</span><b>{p.t}</b></Link>
        <Link to={'/xizmat/' + n.slug}><span className="lbl">{u('next')} →</span><b>{n.t}</b></Link>
      </nav>
    </main>
  );
}

export function CasePage({ slug }) {
  const { d, u } = useI18n();
  const i = CASE_SLUGS.indexOf(slug);
  const c = d.R[i];
  useTitle(c ? c[0] : '404');
  if (!c) return <NotFound />;
  const pr = CFG.proofs[slug] || [];
  const p = (i - 1 + CASE_SLUGS.length) % CASE_SLUGS.length, n = (i + 1) % CASE_SLUGS.length;
  return (
    <main className="page" tabIndex={-1}>
      <Crumb to="#natijalar" label={u('cases')} current={c[0]} />
      <p className="lbl rv" style={{ marginTop: 22, color: 'var(--te2)' }}>{c[1]}</p>
      <h1 className="rv" style={{ marginTop: 12 }}>{c[0]}</h1>
      <div className="mets rv">
        <div><b>{c[2]}</b><span>{u('mLeads')}</span></div>
        <div><b>{c[3]}</b><span>{u('mConv')}</span></div>
        <div><b>{c[4]}</b><span>{u('mBudget')}</span></div>
        <div><b style={{ color: 'var(--am)' }}>{c[7]}</b><span>{c[6]}</span></div>
      </div>
      <div className="pg2">
        <div className="blk rv"><h2>{u('works')}</h2><List items={c[8]} /></div>
        <div className="blk rv"><h2>{u('proof')}</h2>
          <div className="prf" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {pr.length ? pr.map(src => <img key={src} src={src} alt={c[0]} loading="lazy" />) : CFG.preview && <><div className="slot">{u('proofSlot')}</div><div className="slot">{u('proofSlot')}</div></>}
          </div>
        </div>
      </div>
      {slug === 'oil-bank' && (
        <div className="blk rv" style={{ marginTop: 'clamp(48px,7vw,90px)' }}>
          <h2>{u('ba')}</h2>
          <div className="ba">
            {u('baRows').map(r => { const m = Math.max(r[1], r[2]) || 1; return (
              <div className="r" key={r[0]}><span>{r[0]}</span><div className="bars"><div className="o" style={{ width: Math.max((r[1] / m) * 100, 8) + '%' }}>{u('before')}: {r[3]}</div><div className="n" style={{ width: (r[2] / m) * 100 + '%' }}>{u('after')}: {r[4]}</div></div></div>
            ); })}
          </div>
        </div>
      )}
      <Cta title={u('ctaH2')} />
      <nav className="pnav">
        <Link to={'/keys/' + CASE_SLUGS[p]}><span className="lbl">← {u('prev')}</span><b>{d.R[p][0]}</b></Link>
        <Link to={'/keys/' + CASE_SLUGS[n]}><span className="lbl">{u('next')} →</span><b>{d.R[n][0]}</b></Link>
      </nav>
    </main>
  );
}

const readMin = html => Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length / 160));

export function BlogPage({ slug }) {
  const { d, u } = useI18n();
  const i = BLOG_SLUGS.indexOf(slug), b = d.B[i], n = BLOG_SLUGS.length, p = (i - 1 + n) % n, q = (i + 1) % n;
  useTitle(b ? b[1] : '404');
  if (!b) return <NotFound />;
  return (
    <main className="page" tabIndex={-1}>
      <Crumb to="#blog" label={u('blog')} />
      <p className="lbl rv" style={{ marginTop: 22, color: 'var(--te2)' }}>{b[0]} · {readMin(b[3])} {u('rt')}</p>
      <h1 className="rv" style={{ marginTop: 12 }}>{b[1]}</h1>
      <p className="lead rv">{b[2]}</p>
      <Html as="article" className="art" html={b[3]} />
      <Cta title={u('ctaH')} />
      <nav className="pnav">
        <Link to={'/blog/' + BLOG_SLUGS[p]}><span className="lbl">← {u('prev')}</span><b>{d.B[p][1]}</b></Link>
        <Link to={'/blog/' + BLOG_SLUGS[q]}><span className="lbl">{u('next')} →</span><b>{d.B[q][1]}</b></Link>
      </nav>
    </main>
  );
}

export function PrivacyPage() {
  const { d, u } = useI18n();
  const P = d.PRIV;
  useTitle(P.t);
  return (
    <main className="page" tabIndex={-1}>
      <p className="crumb lbl"><Link to="/">{u('home')}</Link><span>/</span><span>{u('privL')}</span></p>
      <h1>{P.t}</h1>
      <p className="lead">{P.i}</p>
      <div className="art">
        {P.s.map(x => <div key={x[0]}><h2>{x[0]}</h2><p>{x[1]}</p></div>)}
        <h2>{P.c}</h2><p>{CFG.legalName || '________'} · {CFG.phone || '________'}</p>
        <p className="note">{P.n}</p>
      </div>
    </main>
  );
}

export function NotFound() {
  const { u } = useI18n();
  useTitle('404');
  return <main className="nf"><div><p className="big2">404</p><p className="lead" style={{ margin: '18px auto 28px' }}>—</p><Link className="btn" to="/">{u('home')}</Link></div></main>;
}
