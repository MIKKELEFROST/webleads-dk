// Keeps our own first-party cookies alive. Safari (every iPhone) deletes a cookie made by a script after 7 days;
// one that our server sets lasts as long as we say. Files starting with _ are not deployed as their own endpoint.
//
//   wl-samtykke   the answer in the cookie box (assets/js/samtykke.js), 12 months. Only set when the page has just
//                 sent an answer, so a slow reply can never bring an old one back.
//   _ga           the visitor number in Google Analytics, 12 months, only after a yes to statistics
//   _fbp, _fbc    Meta's browser number and ad click, 90 days, only after a yes to ads
//
// Values are checked before they are sent back, and only on webleads.dk and its subdomains.

import { cookies } from './_meta.js';

const DAY = 86400;
const SHARED = '; Domain=webleads.dk; Path=/; SameSite=Lax; Secure';

export function keepCookies(req, res, answer = '') {
  if (!/^([a-z0-9-]+\.)*webleads\.dk$/i.test(String(req.headers.host || '').split(':')[0])) return;
  const c = cookies(req), out = [], told = /^[01]{2}$/.test(answer);
  const v = told ? answer : c['wl-samtykke'] || '';
  if (told) out.push(`wl-samtykke=${answer}; Max-Age=${365 * DAY}${SHARED}`);
  if (/^1[01]$/.test(v) && /^GA1\.\d\.\d{1,12}\.\d{1,12}$/.test(c._ga || '')) out.push(`_ga=${c._ga}; Max-Age=${365 * DAY}${SHARED}`);
  if (/^[01]1$/.test(v)) {
    for (const n of ['_fbp', '_fbc']) if (/^fb\.\d\.\d{10,16}\.[\w-]{5,500}$/.test(c[n] || '')) out.push(`${n}=${c[n]}; Max-Age=${90 * DAY}${SHARED}`);
  }
  if (out.length) res.setHeader('Set-Cookie', out);
}
