// E-mail through Resend (https://resend.com), used by every form (contact, bestil, oensker, css, linkbuilding).
// Files starting with _ are not deployed as their own endpoint.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY  required
//   CONTACT_TO      where leads and orders go (default: hej@webleads.dk)
//   CONTACT_FROM    sender of the receipts to visitors (default: Webleads <hej@webleads.dk>)
//
// Mail to ourselves has its own sender, formular@webleads.dk: hej@webleads.dk is one of our own addresses in Gmail,
// and Gmail files a mail from yourself under "Sendt" instead of the inbox (Mikkel, 22 Dec 2026). The address needs no
// mailbox: a reply goes to the visitor (reply_to).
//
// Both senders need webleads.dk to be verified in Resend. If Resend refuses, mail to us is sent again from
// Resend's test sender (which may only mail the account's own address), and the receipt to the visitor is skipped.

const API = 'https://api.resend.com/emails';
const TEST_FROM = 'Webleads <onboarding@resend.dev>';
export const FROM = process.env.CONTACT_FROM || 'Webleads <hej@webleads.dk>';
export const FORM_FROM = 'Webleads formular <formular@webleads.dk>';
export const TO = process.env.CONTACT_TO || 'hej@webleads.dk';
export const SITE = 'https://webleads.dk';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

async function post(key, payload) {
  for (let tries = 0; ; tries++) {
    const r = await fetch(API, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000)
    });
    // Resend allows a few requests per second; wait once if we hit the limit
    if (r.status !== 429 || tries) return r;
    await wait(1100);
  }
}

// Sends one e-mail. `toUs` marks mail to ourselves: it comes from FORM_FROM and may fall back to the test sender.
// Returns true when Resend accepted it. Never throws.
export async function sendMail(payload, { toUs = false, tag = 'mail' } = {}) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error(`${tag}: RESEND_API_KEY is not set`); return false; }
  const from = toUs ? FORM_FROM : FROM;
  try {
    let r = await post(key, { from, ...payload });
    if (!r.ok && toUs && r.status >= 400 && r.status < 500) {
      const why = (await r.text()).slice(0, 200);
      console.error(`${tag}: ${from} was refused (${r.status}: ${why}), sending from the test sender instead. Verify webleads.dk in Resend.`);
      r = await post(key, { from: TEST_FROM, ...payload });
    }
    if (!r.ok) {
      const why = (await r.text()).slice(0, 300);
      console.error(`${tag}: Resend error ${r.status}${toUs ? '' : ' (receipt to the visitor; is webleads.dk verified in Resend?)'}: ${why}`);
    }
    return r.ok;
  } catch (x) {
    console.error(`${tag}: Resend failed`, x.message);
    return false;
  }
}

// First name only, for a friendly greeting that cannot carry links or spam: a word of letters
// (and - or '), else no name at all
export const firstName = navn => {
  const w = (String(navn || '').trim().split(/\s+/)[0] || '').replace(/[.,!?]+$/, '');
  return /^\p{L}[\p{L}'-]{0,29}$/u.test(w) ? w[0].toUpperCase() + w.slice(1) : '';
};

// A short receipt in Webleads' style: greeting, paragraphs, one button, signature.
// Only our own text goes in: the visitor's message is never repeated back.
// `words` translates the fixed parts for a receipt in another language (api/css.js); Danish by default.
export function receipt({ navn, paras, button }, words = {}) {
  const { lang = 'da', hello = 'Hej', regards = 'Venlig hilsen', phone = '41 82 67 99' } = words;
  const hej = firstName(navn) ? `${hello} ${firstName(navn)}` : hello;
  const text = [hej, ...paras, button ? `${button.label}: ${button.href}` : '', `${regards}\nWebleads`, `hej@webleads.dk · ${phone} · webleads.dk`]
    .filter(Boolean).join('\n\n');
  const p = s => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#111">${esc(s)}</p>`;
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#fbfaf8">
<div style="max-width:520px;margin:0 auto;padding:36px 24px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#111">
<p style="margin:0 0 28px;font-size:22px;font-weight:800;letter-spacing:-0.5px">webleads<span style="color:#e0552b">.</span></p>
${p(hej)}
${paras.map(p).join('\n')}
${button ? `<p style="margin:24px 0 28px"><a href="${esc(button.href)}" style="display:inline-block;background:#e0552b;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 24px;border-radius:999px">${esc(button.label)} →</a></p>` : ''}
<p style="margin:0 0 28px;font-size:16px;line-height:1.55;color:#111">${regards}<br>Webleads</p>
<p style="margin:0;padding-top:18px;border-top:1px solid #ecebe7;font-size:13px;line-height:1.6;color:#6b6760">
<a href="mailto:hej@webleads.dk" style="color:#6b6760">hej@webleads.dk</a> · <a href="sms:+4541826799" style="color:#6b6760">${phone}</a> · <a href="${SITE}" style="color:#6b6760">webleads.dk</a><br>Webleads (Frost Digital ApS), Rødovre · CVR 45737632</p>
</div>
</body></html>`;
  return { html, text };
}
