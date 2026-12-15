// Meta Pixel, only after the visitor says yes.
// Until then nothing is loaded from Meta and no cookies are set. The choice is kept in
// localStorage so we only ask once; any link with data-consent-open opens the question
// again so the choice can be changed. Visitors with Global Privacy Control or Do Not Track
// are not asked, but can still say yes through the link.
//
// Every event goes to Meta twice with the same event id: from the browser (fbq) and from
// our server through /api/meta (Conversions API), so ad blockers do not lose it and Meta
// counts it once. The Lead is sent from /api/contact instead, with e-mail and name hashed.
//
// Google Ads conversion tracking uses the same question. Once ADS_ID and ADS_LEAD_LABEL are filled in
// (Google Ads → Mål → Konverteringer → the conversion → Tagopsætning → "Brug Google-tag": AW-… and the
// label after the slash), a yes also loads Google's tag, which keeps the ad click (gclid) in a first-party
// cookie, and every generate_lead is sent to Google Ads as a conversion. Until then nothing from Google
// loads and the question only names Meta. Both values are public (they are in every page's tag anyway).

const PIXEL_ID = '2323320305173396';
const KEY = 'wl-meta-consent';
// Google Ads (see the top). Empty = off.
const ADS_ID = '';            // 'AW-123456789'
const ADS_LEAD_LABEL = '';    // the label of the lead conversion, e.g. 'AbCdEfGhIjKlMnOp'
const ADS_CONTACT_LABEL = ''; // optional: a separate conversion for clicks on phone, sms and mail
const ads = /^AW-\d+$/.test(ADS_ID);
// The stored choice: 'granted' = yes to Meta (the question before Google Ads), 'all' = yes to Meta and
// Google Ads, 'denied' = no. A yes from before Google Ads is asked again once, when Google Ads is on.
const metaOk = c => c === 'granted' || c === 'all';
const adsOk = c => ads && c === 'all';
const optOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';

const read = () => { try { return localStorage.getItem(KEY); } catch (x) { return null; } };
const save = v => { try { localStorage.setItem(KEY, v); } catch (x) { /* private mode: we ask again next time */ } };
const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

let on = false;
let gOn = false;

/* -------- Server copy (Conversions API) -------- */

let queue = [];
let timer = null;
function flush() {
  clearTimeout(timer); timer = null;
  if (!queue.length) return;
  const body = JSON.stringify({ events: queue.splice(0, 20) });
  const sent = navigator.sendBeacon && navigator.sendBeacon('/api/meta', new Blob([body], { type: 'application/json' }));
  if (!sent) fetch('/api/meta', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  if (queue.length) flush();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

// Standard events (Lead, Contact, ViewContent …) or custom ones ({ custom: true }).
// Sends nothing without consent.
export function metaTrack(event, params = {}, { custom = false, id = uid(), mirror = true } = {}) {
  if (!on || !window.fbq) return;
  try { window.fbq(custom ? 'trackCustom' : 'track', event, params, { eventID: id }); } catch (x) { /* tracking must never break the page */ }
  if (mirror) {
    queue.push({ event_name: event, event_id: id, custom_data: params, url: location.href.split('#')[0] });
    if (!timer) timer = setTimeout(flush, 1000);
  }
}

// Extra fields for the contact form, so /api/contact can send the Lead with the same id
export function metaLeadFields() {
  return on ? { meta_consent: 'yes', meta_event_id: uid() } : {};
}

// Events from analytics.js that also go to Meta (a mapping may return nothing to skip one)
const FROM_GA = {
  scroll: p => ([25, 50, 75, 90].includes(p.percent_scrolled) ? ['Scroll', { percent: p.percent_scrolled }, true] : null),
  cta_click: p => ['CTAClick', { button: p.button }, true],
  addon_add: p => ['CustomizeProduct', { content_name: p.addon }, false],
  addon_remove: p => ['RemoveAddon', { content_name: p.addon }, true],
  popup_open: p => ['ViewContent', { content_name: p.popup, content_category: String(p.popup || '').split('-')[0] }, false],
  section_view: p => ['SectionView', { section: p.section }, true],
  form_start: () => ['FormStart', {}, true],
  form_error: () => ['FormError', {}, true],
  bestil_open: () => ['InitiateCheckout', { content_name: 'Bestil en hjemmeside' }, false],
  bestil_step: p => ['BestilStep', { step: p.step, name: p.name }, true]
};
export function fromAnalytics(name, params = {}) {
  if (gOn) googleFromAnalytics(name, params);
  const map = FROM_GA[name];
  if (!map || !on) return;
  const m = map(params);
  if (m) metaTrack(m[0], m[1], { custom: m[2] });
}

// The banner's own statistics go to GA4 through analytics.js (no import, so no loop between the files)
const ga = (name, params) => document.dispatchEvent(new CustomEvent('wl:track', { detail: { name, params } }));

/* -------- Google Ads (only with consent, only when ADS_ID is set) -------- */

function gtag() { window.dataLayer.push(arguments); }
function grantGoogle() {
  if (!ads) return;
  gOn = true;
  window.dataLayer = window.dataLayer || [];
  if (window.wlGtag) { gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' }); return; }
  window.wlGtag = true;
  // Ads only: no Google Analytics from the browser (our statistics go through /api/collect without cookies)
  gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'denied' });
  gtag('js', new Date());
  gtag('config', ADS_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
  document.head.appendChild(s);
}
function revokeGoogle() {
  gOn = false;
  if (window.wlGtag) gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  // Remove the cookies Google's tag sets on our own domain
  const host = location.hostname.replace(/^www\./, '');
  for (const name of ['_gcl_au', '_gcl_aw', '_gcl_gb', '_gcl_dc', '_gcl_gs']) {
    for (const domain of ['', host, '.' + host]) document.cookie = `${name}=; Max-Age=0; path=/${domain ? '; domain=' + domain : ''}`;
  }
}
// A lead (both forms, counted on /tak/<side> or after "Bestil en hjemmeside") and, if wanted, a contact click
function googleFromAnalytics(name, p) {
  try {
    if (name === 'generate_lead' && ADS_LEAD_LABEL) {
      gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_LEAD_LABEL}`, value: +p.value || 0, currency: 'DKK', transaction_id: uid() });
    } else if (name === 'contact_click' && ADS_CONTACT_LABEL) {
      gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_CONTACT_LABEL}` });
    }
  } catch (x) { /* tracking must never break the page */ }
}

/* -------- Consent -------- */

let started = false;
function grant() {
  on = true;
  if (window.fbq) { window.fbq('consent', 'grant'); return; }
  // Meta's standard base code
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', PIXEL_ID);
  metaTrack('PageView');
  if (started) return;
  started = true;
  // Active time on the page: 30 s, 1, 2 and 5 minutes while the tab is visible
  const marks = [30, 60, 120, 300];
  let seconds = 0;
  const tick = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    seconds++;
    if (seconds >= marks[0]) metaTrack('EngagedVisit', { seconds: marks.shift() }, { custom: true });
    if (!marks.length) clearInterval(tick);
  }, 1000);
}

function revoke() {
  on = false;
  queue = [];
  if (window.fbq) window.fbq('consent', 'revoke');
  // Remove the cookies Meta Pixel sets on our own domain
  const host = location.hostname.replace(/^www\./, '');
  for (const name of ['_fbp', '_fbc']) {
    for (const domain of ['', host, '.' + host]) document.cookie = `${name}=; Max-Age=0; path=/${domain ? '; domain=' + domain : ''}`;
  }
}

const CSS = `
.cc{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:440px;box-sizing:border-box;background:#111;color:#fff;border-radius:22px;padding:20px 20px 18px;box-shadow:0 18px 50px rgba(0,0,0,.28);font:15px/1.5 "DM Sans","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;opacity:0;transform:translateY(16px);transition:opacity .35s,transform .35s cubic-bezier(.2,.8,.2,1)}
.cc.is-in{opacity:1;transform:none}
.cc__t{margin:0 0 6px;font:800 21px/1.1 "Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;letter-spacing:-.03em}
.cc__p{margin:0;color:rgba(255,255,255,.78)}
.cc__p a{color:#fff;text-decoration:underline;text-underline-offset:2px}
.cc__b{display:flex;gap:10px;margin-top:16px}
.cc__b button{flex:1;-webkit-appearance:none;appearance:none;border:0;border-radius:999px;padding:13px 16px;background:#fff;color:#111;font:700 15px/1 "DM Sans","Helvetica Neue",Arial,sans-serif;cursor:pointer}
.cc__b button:focus-visible,.cc__p a:focus-visible{outline:2px solid #e0552b;outline-offset:3px}
@media (max-width:380px),(max-height:700px){.cc{left:10px;right:10px;bottom:10px;padding:16px 16px 14px;border-radius:20px;font-size:14px;line-height:1.45}.cc__t{font-size:19px}.cc__b{margin-top:12px}}
@media (prefers-reduced-motion:reduce){.cc{transition:none}}`;

function ask(trigger = 'automatisk') {
  if (document.querySelector('.cc')) return;
  const shown = performance.now();
  ga('consent_view', { trigger });
  if (!document.querySelector('style[data-cc]')) {
    const st = document.createElement('style'); st.dataset.cc = ''; st.textContent = CSS; document.head.appendChild(st);
  }
  const el = document.createElement('div');
  el.className = 'cc';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', 'cc-t');
  el.innerHTML = '<p class="cc__t" id="cc-t">Må vi måle vores annoncer?</p>'
    + (ads
      ? '<p class="cc__p">Vi vil gerne bruge Meta Pixel og Google Ads til at måle vores annoncer på Facebook, Instagram og Google og vise dem til folk, der har besøgt siden. De sætter cookies og sender data om dit besøg til Meta og Google. Siden virker lige godt uden. <a href="/privatliv#meta">Læs mere</a></p>'
      : '<p class="cc__p">Vi vil gerne bruge Meta Pixel til at måle vores annoncer på Facebook og Instagram og vise dem til folk, der har besøgt siden. Den sætter cookies og sender data om dit besøg til Meta. Siden virker lige godt uden. <a href="/privatliv#meta">Læs mere</a></p>')
    + '<div class="cc__b"><button type="button" data-v="denied">Nej tak</button><button type="button" data-v="granted">Ja tak</button></div>';
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    ga('consent_choice', { choice: b.dataset.v === 'granted' ? 'ja' : 'nej', trigger, seconds: Math.round((performance.now() - shown) / 1000) });
    const yes = b.dataset.v === 'granted';
    save(yes ? (ads ? 'all' : 'granted') : 'denied');
    if (yes) { grant(); grantGoogle(); } else { revoke(); revokeGoogle(); }
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 350);
  });
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
}

// Not on customer drafts (/udkast): they are the customer's site, not ours
const draft = !!document.querySelector('[data-draft]');
const choice = read();
if (draft) { /* no pixel and no question */ }
else {
  if (metaOk(choice)) grant();
  if (adsOk(choice)) grantGoogle();
  // Not asked yet, or a yes from before Google Ads (asked once more, so the yes covers Google too)
  const again = choice === 'granted' && ads;
  if ((!choice && !optOut) || again) setTimeout(ask, document.querySelector('[data-loader]') ? 2800 : 600);
}

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-consent-open]');
  if (t) { e.preventDefault(); ask('link'); return; }
  // Someone reaching out by text, e-mail or phone
  if (e.target.closest && e.target.closest('[data-ping], a[href^="sms:"], a[href^="mailto:"], a[href^="tel:"]')) metaTrack('Contact');
});
