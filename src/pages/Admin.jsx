// Arizalar paneli: /admin — kalit (ADMIN_TOKEN) bilan kiriladi
import { useCallback, useEffect, useState } from 'react';
import { CFG } from '../config.js';

const ST = { new: 'Yangi', contacted: 'Bog‘lanildi', won: 'Mijoz bo‘ldi', lost: 'Rad etdi' };
const SRC = { form: 'Forma', quiz: 'Audit testi', calculator: 'Kalkulyator', vacancy: 'Vakansiya' };

export default function Admin() {
  const [token, setToken] = useState(() => { try { return sessionStorage.getItem('imp-admin') || ''; } catch { return ''; } });
  const [input, setInput] = useState('');
  const [leads, setLeads] = useState(null);
  const [filter, setFilter] = useState('');
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { document.title = 'Arizalar — Imperator Biznes'; }, []);

  const call = useCallback(async (path, opt = {}) => {
    const r = await fetch(CFG.api + path, { ...opt, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(opt.headers || {}) } });
    if (r.status === 401) { setToken(''); try { sessionStorage.removeItem('imp-admin'); } catch {} throw new Error('Kalit noto‘g‘ri'); }
    if (!r.ok) throw new Error('Server xatosi: ' + r.status);
    return r;
  }, [token]);

  const load = useCallback(async () => {
    try { setErr(''); const r = await call('/admin/leads'); setLeads((await r.json()).leads); }
    catch (e) { setErr(e.message); }
  }, [call]);

  useEffect(() => { if (token) load(); }, [token, load]);

  const login = e => { e.preventDefault(); try { sessionStorage.setItem('imp-admin', input); } catch {} setToken(input); setInput(''); };
  const patch = async (id, body) => {
    try { const r = await call('/admin/leads/' + id, { method: 'PATCH', body: JSON.stringify(body) }); const { lead } = await r.json(); setLeads(ls => ls.map(l => (l.id === id ? lead : l))); }
    catch (e) { setErr(e.message); }
  };
  const del = async id => {
    if (!window.confirm('Arizani butunlay o‘chirasizmi? Buni qaytarib bo‘lmaydi.')) return;
    try { await call('/admin/leads/' + id, { method: 'DELETE' }); setLeads(ls => ls.filter(l => l.id !== id)); }
    catch (e) { setErr(e.message); }
  };
  const csv = async () => {
    try {
      const blob = await (await call('/admin/leads.csv')).blob();
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `arizalar-${new Date().toISOString().slice(0, 10)}.csv` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { setErr(e.message); }
  };

  if (!token) return (
    <main className="adm">
      <h1>Arizalar paneli</h1>
      <form className="login" onSubmit={login}>
        <label className="lbl" htmlFor="tk">Admin kaliti (server .env dagi ADMIN_TOKEN)</label>
        <input id="tk" type="password" value={input} onChange={e => setInput(e.target.value)} autoComplete="current-password" />
        <button className="btn" type="submit" disabled={!input}>Kirish</button>
        {err && <p className="err">{err}</p>}
      </form>
    </main>
  );

  const shown = (leads || []).filter(l => (!filter || l.status === filter) && (!q || [l.name, l.phone, l.service, l.message].join(' ').toLowerCase().includes(q.toLowerCase())));
  const count = s => (leads || []).filter(l => l.status === s).length;
  return (
    <main className="adm">
      <h1>Arizalar</h1>
      <div className="cnt">{Object.entries(ST).map(([k, v]) => <div key={k}><b>{count(k)}</b><span className="lbl">{v}</span></div>)}</div>
      <div className="bar">
        <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Holat bo‘yicha"><option value="">Barchasi</option>{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input placeholder="Qidirish: ism, telefon, xizmat…" value={q} onChange={e => setQ(e.target.value)} />
        <button className="btn o" onClick={load}>Yangilash</button>
        <button className="btn o" onClick={csv}>CSV yuklab olish</button>
        <button className="btn o" onClick={() => { setToken(''); try { sessionStorage.removeItem('imp-admin'); } catch {} }}>Chiqish</button>
      </div>
      {err && <p className="err">{err}</p>}
      {!leads ? <p>Yuklanmoqda…</p> : !shown.length ? <p className="note">Arizalar yo‘q.</p> : (
        <div className="scroll">
          <table>
            <thead><tr><th>Sana</th><th>Mijoz</th><th>Xizmat / vaqt</th><th>Xabar</th><th>Holat</th><th>Izoh</th><th /></tr></thead>
            <tbody>
              {shown.map(l => (
                <tr key={l.id}>
                  <td>{new Date(l.createdAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}<br />{SRC[l.source] || l.source} · {l.lang?.toUpperCase()}</td>
                  <td><b>{l.name}</b><br /><a href={'tel:' + l.phone.replace(/[^\d+]/g, '')}>{l.phone}</a></td>
                  <td>{l.service || '—'}{l.time && <><br /><span style={{ color: 'var(--am)' }}>{l.time}</span></>}</td>
                  <td style={{ maxWidth: 320, whiteSpace: 'pre-wrap' }}>{l.message || '—'}</td>
                  <td><select className="st" value={l.status} onChange={e => patch(l.id, { status: e.target.value })}>{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                  <td style={{ minWidth: 180 }}><textarea defaultValue={l.note} onBlur={e => e.target.value !== l.note && patch(l.id, { note: e.target.value })} aria-label="Izoh" /></td>
                  <td><button className="del" onClick={() => del(l.id)} aria-label="O‘chirish">✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
