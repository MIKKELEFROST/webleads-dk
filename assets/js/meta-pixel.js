// Meta Pixel, only after a yes to ads in the cookie box (samtykke.js). Until then nothing is loaded from Meta
// and no cookies are set. A no afterwards revokes the pixel and deletes its cookies.
//
// Every event goes to Meta twice with the same event id: from the browser (fbq) and from our server through
// /api/meta (Conversions API), so ad blockers do not lose it and Meta counts it once. The Lead is sent from
// /api/contact, /api/bestil and /api/css instead, with e-mail and name hashed. The cookies _fbp and _fbc are
// shared by webleads.dk and its subdomains, and we make them ourselves when Meta's script is blocked, so Meta can
// still match a lead to the ad the visitor clicked.
//
// Used on every webleads.dk address. On the subdomains the file is loaded from webleads.dk, so HOME is where
// it came from, and the server copy goes there.

import { onChoice, live, draft, setCookie, dropCookies } from './samtykke.js';

const PIXEL_ID = '2323320305173396';
const HOME = new URL('/', import.meta.url).origin;
const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

let on = false;

/* -------- Server copy (Conversions API) -------- */

let queue = [];
let timer = null;
function flush() {
  clearTimeout(timer); timer = null;
  if (!queue.length) return;
  const body = JSON.stringify({ events: queue.splice(0, 20) });
  // text/plain: a plain request, so the subdomains can send it to webleads.dk without asking first
  const sent = navigator.sendBeacon && navigator.sendBeacon(HOME + '/api/meta', new Blob([body], { type: 'text/plain' }));
  if (!sent) fetch(HOME + '/api/meta', { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, mode: 'no-cors', credentials: 'include', keepalive: true }).catch(() => {});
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
  bestil_step: p => ['BestilStep', { step: p.step, name: p.name }, true],
  // Webleads Shopping
  search: p => ['Search', { search_string: p.search_term }, false],
  view_item: p => ['ViewContent', { content_name: p.product, content_category: p.category, value: p.value, currency: p.currency }, false],
  // The price is the shop's, not our income, so it is not sent as `value`
  shop_click: p => ['ShopClick', { shop: p.shop, content_name: p.product, price: p.price, currency: p.currency }, true]
};
export function fromAnalytics(name, params = {}) {
  const map = FROM_GA[name];
  if (!map || !on) return;
  const m = map(params);
  if (m) metaTrack(m[0], m[1], { custom: m[2] });
}

/* -------- On and off -------- */

// Meta's own cookies in Meta's own format (fb.<level>.<time>.<value>): _fbp is the browser, _fbc the ad click
function metaCookies() {
  const has = n => new RegExp('(?:^|;\\s*)' + n + '=').test(document.cookie);
  const click = new URLSearchParams(location.search).get('fbclid');
  if (click && /^[\w-]{10,500}$/.test(click)) setCookie('_fbc', `fb.1.${Date.now()}.${click}`, 90 * 86400);
  if (!has('_fbp')) setCookie('_fbp', `fb.1.${Date.now()}.${Math.floor(1e9 + Math.random() * 9e9)}`, 90 * 86400);
}

let started = false;
function grant() {
  if (on || !live) return;
  on = true;
  metaCookies();
  if (window.fbq) { window.fbq('consent', 'grant'); return; }
  // Meta's standard base code
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  // Without this Meta counts a page view of its own every time a script changes the address (search, a product window)
  window.fbq.disablePushState = true;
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
  if (!draft) dropCookies(['_fbp', '_fbc']); // a draft is the customer's site: an earlier yes on ours still counts
}

onChoice(c => { if (c.ads) grant(); else revoke(); });

// Someone reaching out by text, e-mail or phone
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-ping], a[href^="sms:"], a[href^="mailto:"], a[href^="tel:"]')) metaTrack('Contact');
});
