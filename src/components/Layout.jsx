import { useEffect, useState } from 'react';
import { useI18n, T } from '../lib/i18n.jsx';
import { Link } from '../lib/router.jsx';
import { CFG } from '../config.js';

const SUN = <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></>;
const MOON = <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />;

export function Nav() {
  const { lang, setLang, u } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(() => document.documentElement.dataset.mode || 'light');
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    try { localStorage.setItem('imp-mode', mode); } catch {}
  }, [mode]);

  return (
    <header className="nav">
      <Link className="wm" to="/"><span className="tile"><span className="lg" /></span><span>Imperator<i>.</i></span></Link>
      <T as="button" k="k68" className="mb" aria-controls="links" aria-expanded={open} onClick={() => setOpen(o => !o)} />
      <T as="nav" k="k69" className={'links' + (open ? ' open' : '')} id="links" onClick={e => e.target.tagName === 'A' && setOpen(false)} />
      <T as="a" k="k70" className="pill" href="#aloqa" />
      <div className="lng" role="group" aria-label="Til / Язык / Language">
        {['uz', 'ru', 'en'].map(l => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
      </div>
      <button className="tg" aria-label={mode === 'light' ? u('mDark') : u('mLight')} onClick={() => setMode(m => (m === 'light' ? 'dark' : 'light'))}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{mode === 'light' ? MOON : SUN}</svg>
      </button>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cl">
      <div className="top">
        <div><T as="h2" k="k71" className="rv" /><T as="p" k="k72" className="fine rv" /></div>
        <T as="div" k="k73" className="acts rv" />
      </div>
      <div className="strip lbl">
        <span>© {new Date().getFullYear()} Imperator Biznes</span>
        <nav>
          {[['k74', 'xizmatlar'], ['k75', 'haqimizda'], ['k76', 'natijalar'], ['k77', 'blog'], ['k79', 'aloqa']].map(([k, id]) => <T key={k} as="a" k={k} href={'#' + id} />)}
          <T as="a" k="ft.priv" href="/maxfiylik" data-link="" />
        </nav>
      </div>
      <div className="big rv" aria-hidden="true"><span className="lg" style={{ height: '.72em', marginRight: '.06em', verticalAlign: '-.02em' }} />{[...'Imperator'].map((c, i) => <b key={i} style={{ '--n': i }}>{c}</b>)}<i>.</i></div>
    </footer>
  );
}

export function Fab() {
  const { u } = useI18n();
  const [open, setOpen] = useState(false);
  const tel = CFG.phone.replace(/[^\d+]/g, '');
  return (
    <div className={'fab' + (open ? ' open' : '')}>
      <div className="menu" onClick={e => e.target.closest('a') && setOpen(false)}>
        {CFG.phone && <a href={'tel:' + tel}>{u('fCall')} <small>{CFG.phone}</small></a>}
        {CFG.telegram && <a href={'https://t.me/' + CFG.telegram}>{u('fTg')}</a>}
        {CFG.instagram && <a href={'https://instagram.com/' + CFG.instagram}>{u('fIg')}</a>}
        <a href="#aloqa">{u('fReq')}</a>
      </div>
      <button aria-expanded={open} aria-label={u('fReq')} onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" /></svg>
      </button>
    </div>
  );
}
