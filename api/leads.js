// Saytdagi aloqa formasidan kelgan arizani amoCRM / Kommo'ga yangi lid sifatida yuboradi.
// Vercel serverless funksiyasi: POST /api/leads
//
// Vercel → Project → Settings → Environment Variables:
//   AMO_DOMAIN        imperator.amocrm.ru  (yoki imperator.kommo.com)
//   AMO_TOKEN         uzoq muddatli token (amoCRM → Sozlamalar → Integratsiyalar → o'z integratsiyangiz → Kalitlar)
//   AMO_PIPELINE_ID   (ixtiyoriy) qaysi voronkaga tushsin
//   AMO_STATUS_ID     (ixtiyoriy) voronkaning qaysi bosqichiga tushsin
//   AMO_USER_ID       (ixtiyoriy) mas'ul menejer ID si

const LIMIT = 5, WINDOW = 10 * 60 * 1000; // bitta IP dan 10 daqiqada 5 ta ariza
const hits = new Map();

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

async function amo(path, body) {
  const r = await fetch(`https://${process.env.AMO_DOMAIN}/api/v4${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.AMO_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`amoCRM ${path} ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

  // Honeypot: bot yashirin maydonni to'ldirgan bo'lsa, jim qabul qilamiz
  if (b.company) return res.status(200).json({ ok: true });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ error: 'rate' });

  const name = clean(b.name, 100);
  const phone = clean(b.phone, 30);
  const fields = {};
  if (name.length < 2) fields.name = true;
  if (phone.replace(/\D/g, '').length < 9) fields.phone = true;
  if (!b.consent) fields.consent = true;
  if (Object.keys(fields).length) return res.status(422).json({ error: 'invalid', fields });

  if (!process.env.AMO_DOMAIN || !process.env.AMO_TOKEN) {
    console.error('AMO_DOMAIN yoki AMO_TOKEN sozlanmagan');
    return res.status(500).json({ error: 'config' });
  }

  const service = clean(b.service, 200);
  const source = clean(b.source, 50);
  const page = clean(b.page, 500);
  const utm = {};
  try { new URL(page).searchParams.forEach((v, k) => { if (k.startsWith('utm_')) utm[k] = v; }); } catch {}

  const lead = {
    name: `Sayt: ${service || 'Ariza'} — ${name}`,
    _embedded: {
      contacts: [{
        first_name: name,
        custom_fields_values: [{ field_code: 'PHONE', values: [{ value: phone, enum_code: 'WORK' }] }],
      }],
      tags: [{ name: 'sayt' }, ...(source ? [{ name: source }] : []), ...(utm.utm_source ? [{ name: utm.utm_source }] : [])],
    },
  };
  if (process.env.AMO_PIPELINE_ID) lead.pipeline_id = Number(process.env.AMO_PIPELINE_ID);
  if (process.env.AMO_STATUS_ID) lead.status_id = Number(process.env.AMO_STATUS_ID);
  if (process.env.AMO_USER_ID) lead.responsible_user_id = Number(process.env.AMO_USER_ID);

  const note = [
    `Ism: ${name}`,
    `Telefon: ${phone}`,
    service && `Xizmat: ${service}`,
    b.time && `Qulay vaqt: ${clean(b.time, 30)}`,
    b.message && `Xabar: ${String(b.message).trim().slice(0, 3000)}`,
    `Til: ${clean(b.lang, 5)}`,
    `Manba: ${source || 'form'}`,
    Object.keys(utm).length && `UTM: ${Object.entries(utm).map(([k, v]) => `${k}=${v}`).join(', ')}`,
    page && `Sahifa: ${page}`,
  ].filter(Boolean).join('\n');

  try {
    const [created] = await amo('/leads/complex', [lead]);
    await amo(`/leads/${created.id}/notes`, [{ note_type: 'common', params: { text: note } }]).catch(e => console.error(e));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'crm' });
  }
}
