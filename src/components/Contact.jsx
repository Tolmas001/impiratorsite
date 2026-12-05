import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n, T } from '../lib/i18n.jsx';
import { Link } from '../lib/router.jsx';
import { usePrefill } from '../lib/prefill.jsx';
import { CFG, BLOG_SLUGS } from '../config.js';
import { track } from '../lib/analytics.js';

export function Lists() {
  const { d, u } = useI18n();
  const { prefill } = usePrefill();
  return (
    <>
      <section className="band" id="blog">
        <div className="wrap">
          <T as="p" k="k59" className="lbl rv" />
          <T as="h2" k="k60" className="rv" style={{ marginTop: 18 }} />
          <div className="lst">
            {d.B.map((p, i) => <Link key={BLOG_SLUGS[i]} to={'/blog/' + BLOG_SLUGS[i]} className="rv"><span className="lbl">{p[0]}</span><div><b>{p[1]}</b><p>{p[2]}</p></div><em>{u('read')}</em></Link>)}
          </div>
        </div>
      </section>
      <section className="band" id="vakansiya" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <T as="p" k="k62" className="lbl rv" />
          <T as="h2" k="k63" className="rv" style={{ marginTop: 18 }} />
          <div className="lst">
            {d.J.map(j => <a key={j[1]} href="#aloqa" className="rv" onClick={() => prefill({ service: u('vac'), message: u('pos') + j[1] + '\n', source: 'vacancy' })}><span className="lbl">{j[0]}</span><div><b>{j[1]}</b><p>{j[2]}</p></div><em>{u('apply')}</em></a>)}
          </div>
          <T as="p" k="k64" className="smp" />
        </div>
      </section>
    </>
  );
}

const SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00'];
const nextDays = () => { const a = [], dd = new Date(); dd.setHours(12, 0, 0, 0); while (a.length < 12) { dd.setDate(dd.getDate() + 1); if (dd.getDay() !== 0) a.push(new Date(dd)); } return a; };
const ymd = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;

export default function Contact() {
  const { d, u, t, lang } = useI18n();
  const pf = usePrefill();
  const days = useMemo(nextDays, []);
  const [f, setF] = useState({ name: '', phone: '', service: '', message: '', consent: false, company: '' });
  const [day, setDay] = useState(null), [slot, setSlot] = useState(null);
  const [state, setState] = useState({ status: 'idle', error: '' });
  const source = useRef('form');

  useEffect(() => {
    if (!pf.n) return;
    setF(x => ({ ...x, service: pf.service || x.service, message: pf.message || x.message }));
    source.current = pf.source || 'form';
  }, [pf.n]);

  const set = k => e => setF(x => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setState({ status: 'idle', error: u('eName') });
    if (f.phone.replace(/\D/g, '').length < 9) return setState({ status: 'idle', error: u('ePhone') });
    if (!f.consent) return setState({ status: 'idle', error: u('eCons') });
    setState({ status: 'sending', error: '' });
    const time = day !== null ? ymd(days[day]) + (slot ? ' ' + slot : '') : '';
    try {
      const r = await fetch(CFG.api + '/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, time, lang, source: source.current, page: location.href }) });
      if (r.status === 429) throw new Error(lang === 'ru' ? 'Слишком много заявок. Попробуйте позже.' : lang === 'en' ? 'Too many requests. Please try again later.' : 'Juda ko‘p so‘rov. Birozdan so‘ng urinib ko‘ring.');
      if (r.status === 422) { const j = await r.json(); throw new Error(j.fields?.phone ? u('ePhone') : j.fields?.name ? u('eName') : u('eCons')); }
      if (!r.ok) throw new Error('server');
      track('lead', { service: f.service, source: source.current });
      setState({ status: 'done', error: '' });
    } catch (err) {
      const msg = err.message === 'server' || err.name === 'TypeError'
        ? (lang === 'ru' ? 'Не удалось отправить. Позвоните нам или попробуйте ещё раз.' : lang === 'en' ? 'Could not send. Please call us or try again.' : 'Yuborib bo‘lmadi. Qo‘ng‘iroq qiling yoki qayta urinib ko‘ring.')
        : err.message;
      setState({ status: 'idle', error: msg });
    }
  };

  const tel = CFG.phone.replace(/[^\d+]/g, '');
  const v = x => x || '________';
  return (
    <section className="band ct" id="aloqa">
      <div className="wrap">
        <div>
          <T as="p" k="k65" className="lbl rv" />
          <T as="h2" k="k66" className="rv" style={{ marginTop: 18 }} />
          <T as="p" k="k67" className="lead rv" />
          <div className="inf rv">
            <div><span>{u('iPhone')}</span><b>{CFG.phone ? <a href={'tel:' + tel}>{CFG.phone}</a> : v()}</b></div>
            <div><span>{u('iTg')}</span><b>{CFG.telegram ? <a href={'https://t.me/' + CFG.telegram}>@{CFG.telegram}</a> : v()}</b></div>
            <div><span>{u('iIg')}</span><b>{CFG.instagram ? <a href={'https://instagram.com/' + CFG.instagram}>@{CFG.instagram}</a> : v()}</b></div>
            <div><span>{u('iAddr')}</span><b>{v(CFG.address)}{CFG.mapUrl && <> <a href={CFG.mapUrl} style={{ color: 'var(--am)', fontWeight: 500 }}>{u('iMap')}</a></>}</b></div>
            <div><span>{u('iHours')}</span><b>{v(CFG.hours)}</b></div>
          </div>
        </div>
        <form className={state.status === 'sending' ? 'sending' : undefined} onSubmit={submit} noValidate>
          <label><T k="f.name" className="lbl" /><input autoComplete="name" value={f.name} onChange={set('name')} /></label>
          <label><T k="f.ph" className="lbl" /><input type="tel" inputMode="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" value={f.phone} onChange={set('phone')} /></label>
          <label className="hp" aria-hidden="true">Company<input tabIndex={-1} autoComplete="off" value={f.company} onChange={set('company')} /></label>
          <label><T k="f.svc" className="lbl" />
            <select value={f.service} onChange={set('service')}>
              <option value="">{u('notsure')}</option>
              {d.G.map(g => <optgroup key={g.id} label={g.name}>{g.items.map(s => <option key={s.t}>{s.t}</option>)}</optgroup>)}
              <option>{u('vac')}</option>
            </select>
          </label>
          <div className="bk">
            <T k="f.when" className="lbl" />
            <div className="days" role="radiogroup">
              {days.map((x, i) => <button type="button" role="radio" key={i} aria-checked={day === i} onClick={() => setDay(i)}><span>{u('dows')[x.getDay()]}</span><b>{x.getDate()}</b><span>{u('mons')[x.getMonth()]}</span></button>)}
            </div>
            <div className="slots" role="radiogroup">
              {SLOTS.map(s => <button type="button" role="radio" key={s} aria-checked={slot === s} disabled={day === null} style={day === null ? { opacity: 0.4 } : undefined} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <T as="p" k="f.bkn" className="note" />
          </div>
          <label><T k="f.msg" className="lbl" /><textarea placeholder={t('f.msgp')} value={f.message} onChange={set('message')} /></label>
          <label className="cons"><input type="checkbox" checked={f.consent} onChange={set('consent')} /><T k="f.cons" /></label>
          <p className="err" role="alert">{state.error}</p>
          <div><T as="button" k="f.send" className="btn" type="submit" disabled={state.status !== 'idle'} /></div>
          {state.status === 'done' && <T as="p" k="f.ok" className="ok" role="status" style={{ display: 'block' }} />}
        </form>
      </div>
    </section>
  );
}
