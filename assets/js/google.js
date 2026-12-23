// Google's own tag (gtag.js), only after a yes in the cookie box (samtykke.js).
//
// GA4: the tag gives real visits, traffic sources and returning visitors, which our own count without cookies
// cannot (Google: "Don't generate a synthetic session_id parameter on your server"). The cookies are shared by
// webleads.dk and its subdomains, so a visit that goes from webleads.dk to shopping.webleads.dk is one visit.
// analytics.js decides which way each event goes, never both, so nothing is counted twice.
//
// Google Ads: fill in ADS_ID and ADS_LEAD_LABEL (Google Ads → Mål → Konverteringer → the lead conversion →
// Tagopsætning → "Brug Google-tag": AW-… and the label after the slash). Then a yes to ads also sends every
// generate_lead to Google Ads as a conversion. Empty = off. Both are public values. The other way, without them:
// link GA4 and Google Ads and import generate_lead as a conversion.

import { live, draft, setCookie, dropCookies } from './samtykke.js';

const ID = 'G-RMB6GL0B9C';
const ADS_ID = '';            // 'AW-123456789'
const ADS_LEAD_LABEL = '';    // e.g. 'AbCdEfGhIjKlMnOp'
const ADS_CONTACT_LABEL = ''; // optional: a conversion of its own for clicks on phone, sms and mail
const COOKIES = ['_ga', '_ga_' + ID.slice(2), '_gcl_au', '_gcl_aw', '_gcl_gb', '_gcl_dc', '_gcl_gs'];

// Google's tag sends these by itself ("Forbedret måling" is on in GA4), so ours would be counted twice
const AUTO = new Set(['user_engagement', 'campaign_details', 'form_start']);

const debug = /[?&]wl_debug=1\b/.test(location.search);
const adsOn = c => c.ads && /^AW-\d+$/.test(ADS_ID);
const consent = c => ({ analytics_storage: c.stat ? 'granted' : 'denied', ad_storage: c.ads ? 'granted' : 'denied', ad_user_data: c.ads ? 'granted' : 'denied', ad_personalization: c.ads ? 'granted' : 'denied' });
function gtag() { window.dataLayer.push(arguments); }

let loading = null;
let now = { stat: false, ads: false };
const ready = new Set(); // the ids the tag has been set up with

// Resolves to true when Google's tag runs, false when it is blocked (ad blocker, privacy browser) or not wanted
export function startGoogle(c) {
  now = c;
  const ids = [c.stat && ID, adsOn(c) && ADS_ID].filter(Boolean);
  if (!live || !ids.length) return Promise.resolve(false);
  window['ga-disable-' + ID] = !c.stat;
  if (!loading) { window.dataLayer = window.dataLayer || []; gtag('consent', 'default', consent({})); }
  gtag('consent', 'update', consent(c));
  if (!loading) gtag('js', new Date());
  // page_view comes from analytics.js with our own details. The cookies last as long as the answer: a year.
  ids.filter(id => !ready.has(id)).forEach(id => {
    ready.add(id);
    gtag('config', id, id === ID ? { send_page_view: false, cookie_expires: 31536000, cookie_flags: 'SameSite=Lax;Secure', allow_google_signals: c.ads, allow_ad_personalization_signals: c.ads, ...(debug ? { debug_mode: true } : {}) } : {});
  });
  loading = loading || new Promise(done => {
    // Some blockers answer with an empty copy of the tag: only the real one registers our id
    const real = () => !!(window.google_tag_manager && window.google_tag_manager[ids[0]]);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ids[0];
    s.onload = () => done(real());
    s.onerror = () => done(false);
    setTimeout(() => done(real()), 6000);
    document.head.appendChild(s);
  });
  return loading.then(ok => {
    // Blocked: our own count takes over, with the visitor number Google's tag would have made
    if (!ok && now.stat && !/(?:^|;\s*)_ga=/.test(document.cookie)) setCookie('_ga', `GA1.1.${Math.floor(1e8 + Math.random() * 2e9)}.${Math.floor(Date.now() / 1000)}`, 31536000);
    return ok && now.stat;
  });
}

export function stopGoogle() {
  now = { stat: false, ads: false };
  if (loading) { window['ga-disable-' + ID] = true; gtag('consent', 'update', consent(now)); }
  // On a customer draft nothing runs, but an earlier yes on our own site still counts there
  if (!draft) dropCookies(COOKIES);
}

// Returns true when the event was handed to the tag
export function sendGoogle(name, params) {
  if (AUTO.has(name) || (name === 'scroll' && params.percent_scrolled === 90)) return false;
  const { engagement_time_msec: _own, debug_mode: _debug, ...p } = params; // the tag measures time itself
  gtag('event', name, { ...p, send_to: ID });
  return true;
}

// Called for every event (analytics.js): a lead, and a contact click if it has a conversion of its own
export function adsConversion(name, p) {
  if (!loading || !adsOn(now)) return;
  if (name === 'generate_lead' && ADS_LEAD_LABEL) gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_LEAD_LABEL}`, value: +p.value || 0, currency: p.currency || 'DKK' });
  else if (name === 'contact_click' && ADS_CONTACT_LABEL) gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_CONTACT_LABEL}` });
}
