import { useMemo, useState } from 'react';
import { useI18n, T } from '../lib/i18n.jsx';
import { Link, scrollToId } from '../lib/router.jsx';
import { usePrefill } from '../lib/prefill.jsx';
import { AREA_ID, REC } from '../config.js';
import { useServices } from './Services.jsx';
import { pad, usd, num } from '../lib/hooks.js';
import uz from '../content/uz.json';

export default function Tools() {
  const [tab, setTab] = useState('pq');
  return (
    <section className="band tl" id="vositalar" data-depth>
      <div className="wrap">
        <T as="p" k="tl.l" className="lbl rv" />
        <T as="h2" k="tl.h" className="rv" style={{ marginTop: 18 }} />
        <div className="tabs2 rv" role="tablist">
          <T as="button" k="tl.t1" role="tab" aria-selected={tab === 'pq'} onClick={() => setTab('pq')} />
          <T as="button" k="tl.t2" role="tab" aria-selected={tab === 'pc'} onClick={() => setTab('pc')} />
        </div>
        <div className="pane" role="tabpanel" hidden={tab !== 'pq'}><Quiz /></div>
        <div className="pane" role="tabpanel" hidden={tab !== 'pc'}><Calculator /></div>
      </div>
    </section>
  );
}

function Quiz() {
  const { d, u } = useI18n();
  const ALL = useServices();
  const { prefill } = usePrefill();
  const [ans, setAns] = useState([]);
  const Q = d.AQ, A = d.AREA, qi = ans.length;

  if (qi < Q.length) {
    return (
      <div className="qz">
        <div>
          <p className="qn">{u('qN')} {pad(qi + 1)} / {Q.length} · <span style={{ color: 'var(--te2)' }}>{A[AREA_ID.indexOf(Q[qi][0])]}</span></p>
          <p className="qt" key={qi}>{Q[qi][1]}</p>
          <div className="qa">{[[2, 'yes'], [1, 'part'], [0, 'no']].map(([v, k]) => <button key={k} onClick={() => setAns([...ans, v])}>{u(k)}</button>)}</div>
          <div className="qbar"><i style={{ width: (qi / Q.length) * 100 + '%' }} /></div>
          {qi > 0 && <button className="qback" onClick={() => setAns(ans.slice(0, -1))}>{u('qBack')}</button>}
        </div>
        <div>
          <p className="note" style={{ margin: 0 }}>{u('qIntro')}</p>
          <div className="areas" style={{ marginTop: 22 }}>{A.map(a => <div className="ar" key={a}><span>{a}</span><div className="b"><i style={{ width: 0 }} /></div><em>—</em></div>)}</div>
        </div>
      </div>
    );
  }

  const sc = AREA_ID.map(id => { const ix = Q.map((q, i) => (q[0] === id ? i : -1)).filter(i => i >= 0); return Math.round((ix.reduce((s, i) => s + ans[i], 0) / (ix.length * 2)) * 100); });
  const tot = Math.round((ans.reduce((s, v) => s + v, 0) / (Q.length * 2)) * 100);
  const tier = tot < 40 ? 'tLow' : tot < 70 ? 'tMid' : 'tHigh';
  const recs = AREA_ID.map((id, i) => [id, sc[i]]).filter(x => x[1] < 100).sort((a, b) => a[1] - b[1]).slice(0, 2).flatMap(([id]) => REC[id]).map(sl => ALL.find(s => s.slug === sl));
  const send = () => {
    prefill({ service: recs[0]?.t || '', message: u('qMsg') + tot + '/100 (' + A.map((a, i) => a + ' ' + sc[i] + '%').join(', ') + ')\n', source: 'quiz' });
    scrollToId('aloqa');
  };
  return (
    <div className="qz">
      <div>
        <p className="qn">{u('qRes')}</p>
        <p className="big2" style={{ marginTop: 14 }}>{tot}<small> / 100</small></p>
        <p className="qt" style={{ fontSize: 'clamp(18px,2vw,24px)', minHeight: 0, marginTop: 18 }}>{u(tier)}</p>
        <div className="acts" style={{ marginTop: 8 }}><button className="btn" onClick={send}>{u('qSend')}</button><button className="btn o" onClick={() => setAns([])}>{u('qAgain')}</button></div>
      </div>
      <div>
        <div className="areas">{A.map((a, i) => <div className="ar" key={a}><span>{a}</span><div className="b"><i style={{ width: sc[i] + '%' }} /></div><em>{sc[i]}%</em></div>)}</div>
        {recs.length > 0 && <>
          <p className="lbl" style={{ marginTop: 30 }}><b>{u('qRec')}</b></p>
          <div className="rec">{recs.map(s => <Link key={s.slug} to={'/xizmat/' + s.slug}><span>{s.t}</span><span>→</span></Link>)}</div>
        </>}
      </div>
    </div>
  );
}

// Hisob mijozlarning haqiqiy keyslaridagi lid narxi va konversiyaga asoslangan
const K = (() => {
  const rows = uz.R.map(c => ({ b: +String(c[4]).match(/\$([\d ]+)/)[1].replace(/ /g, ''), l: c[2], cv: parseInt(c[3]) / 100 }));
  const cpl = rows.map(x => x.b / x.l), cv = rows.map(x => x.cv);
  return { cl: Math.min(...cpl), ch: Math.max(...cpl), vl: Math.min(...cv), vh: Math.max(...cv) };
})();

function Calculator() {
  const { u } = useI18n();
  const { prefill } = usePrefill();
  const [b, setB] = useState(800), [c, setC] = useState(300);
  const r = useMemo(() => { const lL = b / K.ch, lH = b / K.cl, cL = lL * K.vl, cH = lH * K.vh; return { lL, lH, cL, cH, rL: cL * c, rH: cH * c }; }, [b, c]);
  const note = u('cNote').replace('{a}', K.cl.toFixed(2)).replace('{b}', K.ch.toFixed(2)).replace('{c}', Math.round(K.vl * 100)).replace('{d}', Math.round(K.vh * 100));
  const send = () => { prefill({ message: u('cMsg').replace('{b}', num(b)).replace('{c}', num(c)) + '\n', source: 'calculator' }); scrollToId('aloqa'); };
  return (
    <div className="cc">
      <div>
        <div className="fld"><div className="row2"><T k="cl.b" className="lbl" /><output>{usd(b)}</output></div><input type="range" min="200" max="5000" step="50" value={b} onChange={e => setB(+e.target.value)} aria-label="Budget, USD" /></div>
        <div className="fld"><div className="row2"><T k="cl.c" className="lbl" /><output>{usd(c)}</output></div><input type="range" min="10" max="3000" step="10" value={c} onChange={e => setC(+e.target.value)} aria-label="Average order, USD" /></div>
        <p className="note">{note}</p>
      </div>
      <div className="out">
        <div><span>{u('cLeads')}</span><b>{num(r.lL)} – {num(r.lH)}</b></div>
        <div><span>{u('cClients')}</span><b>{num(r.cL)} – {num(r.cH)}</b></div>
        <div className="hi"><span>{u('cRev')}</span><b>{usd(r.rL)} – {usd(r.rH)}</b></div>
        <div><span>{u('cRoi')}</span><b>{(r.rL / b).toFixed(1)}× – {(r.rH / b).toFixed(1)}×</b></div>
        <div style={{ border: 0, paddingTop: 24 }}><button className="btn" onClick={send}>{u('cCta')}</button></div>
      </div>
    </div>
  );
}
