// Vercel serverless function for the sign-up form on the link subscription (linkbuilding-abonnement/, shown at
// https://linkbuilding.webleads.dk/abonnement by the rules in vercel.json). Same origin, so no CORS.
// It sends the sign-up to us and a short receipt to the customer through Resend (api/_mail.js). After a yes to
// ads the Lead also goes to Meta, with the same id as the browser's (linkbuilding-abonnement/lb.js).
//
// Environment variables: the same as api/contact.js (RESEND_API_KEY, CONTACT_TO, CONTACT_FROM, META_CAPI_TOKEN).

import { sendToMeta, userData } from './_meta.js';
import { sendMail, receipt, esc, TO } from './_mail.js';

const PAGE = 'https://linkbuilding.webleads.dk/abonnement';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const body = typeof req.body === 'string' ? safeJson(req.body) : (req.body || {});
  if (body._gotcha) return res.status(200).json({ ok: true }); // honeypot

  const s = (v, n) => String(v ?? '').trim().slice(0, n);
  const navn = s(body.navn, 200);
  const firma = s(body.firma, 200);
  const email = s(body.email, 200);
  const telefon = s(body.telefon, 40);
  const cvr = s(body.cvr, 20).replace(/\s/g, '');
  const hjemmeside = s(body.hjemmeside, 200);
  const adresse = s(body.adresse, 300);

  if (!navn || !firma || !adresse || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Navn, firma, e-mail og adresse er påkrævet.' });
  }
  if (!/^\d{8}$/.test(cvr)) return res.status(400).json({ error: 'CVR skal være 8 cifre.' });
  if (!/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(hjemmeside)) {
    return res.status(400).json({ error: 'Skriv adressen på din hjemmeside.' });
  }
  if (body.betingelser !== true) return res.status(400).json({ error: 'Du skal godkende betingelserne.' });

  const rows = [['Navn', navn], ['Firma', firma], ['CVR', cvr], ['E-mail', email], ['Telefon', telefon || '–'],
    ['Hjemmeside', hjemmeside], ['Adresse', adresse], ['Betingelser', 'Godkendt']];
  const ok = await sendMail({
    to: [TO],
    reply_to: email,
    subject: `Linkbuilding-abonnement: ${firma} (${hjemmeside})`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<p>${rows.map(([k, v]) => `<b>${k}:</b> ${esc(v)}`).join('<br>')}</p>`
  }, { toUs: true, tag: 'linkbuilding' });
  if (!ok) return res.status(502).json({ error: 'Tilmeldingen kunne ikke sendes.' });

  const kvittering = await sendMail({
    to: [email],
    reply_to: TO,
    subject: 'Tak for din tilmelding til Webleads Linkbuilding',
    ...receipt({
      navn,
      paras: ['Tak for din tilmelding. Vi har fået den.',
        'Inden for 24 timer sender vi dig en faktura og din adgang til listen over sider.'],
      button: { label: 'Se Webleads Linkbuilding', href: `${PAGE}?utm_source=kvittering&utm_medium=email&utm_campaign=linkbuilding-tilmelding` }
    })
  }, { tag: 'linkbuilding' });

  if (body.meta_consent === 'yes' && typeof body.meta_event_id === 'string') {
    await sendToMeta([{
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: body.meta_event_id.slice(0, 64),
      action_source: 'website',
      event_source_url: PAGE,
      user_data: userData(req, { email, name: navn }),
      custom_data: { content_name: 'Linkbuilding-abonnement', value: 999, currency: 'DKK' }
    }]);
  }
  return res.status(200).json({ ok: true, kvittering });
}

function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
