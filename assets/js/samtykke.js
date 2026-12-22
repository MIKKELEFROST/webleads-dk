// The cookie question and its answer, for every webleads.dk address (webleads.dk, shopping. and linkbuilding.).
// One answer counts on all of them: it is kept for a year in the cookie wl-samtykke on .webleads.dk.
//
// Two purposes, answered together with "Ja tak" / "Nej tak" or one by one under "Læs mere":
//   stat  Google Analytics with cookies (google.js)
//   ads   Meta Pixel (meta-pixel.js) and Google's ad signals (google.js)
// Until a yes, and after a no, nothing is loaded from Google Analytics or Meta. Our own count of visits without
// cookies (analytics.js → /api/collect) runs either way (Mikkel, 22 Dec 2026), and the box says so.
//
// The box is small on purpose: it must not cover the main button on a first visit (scripts/dev/check-boks.mjs).
// Any element with data-consent-open opens it again. Visitors with Global Privacy Control or Do Not Track are
// not asked, but can still say yes through that link. Languages: <html lang>, Danish when we have no text for it.

const NAME = 'wl-samtykke'; // two digits: stat, ads. '11' = yes to both, '00' = no
const OLD = 'wl-meta-consent'; // localStorage until Dec 2026, when we only asked about Meta
const YEAR = 31536000;
const root = document.documentElement;

// The real site. On previews and local servers the box works, but Google's tag and Meta Pixel are never loaded.
export const live = /(^|\.)webleads\.dk$/.test(location.hostname);
export const optOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
// Customer drafts (/udkast, /mit-udkast) are the customer's site, not ours: no question and nothing from Google or Meta
export const draft = !!document.querySelector('[data-draft]');

export const setCookie = (name, value, seconds) => {
  document.cookie = `${name}=${value}; Max-Age=${seconds}; Path=/; SameSite=Lax${live ? '; Domain=webleads.dk' : ''}${location.protocol === 'https:' ? '; Secure' : ''}`;
};
// Cookies the tags have set may sit on the host or on the whole domain: remove both
export const dropCookies = names => names.forEach(n => ['', location.hostname, 'webleads.dk'].forEach(d => { document.cookie = `${n}=; Max-Age=0; Path=/${d ? '; Domain=' + d : ''}`; }));

const HOME = new URL('/', import.meta.url).origin;
function save(c) {
  const v = `${+c.stat}${+c.ads}`;
  setCookie(NAME, v, YEAR);
  // Safari deletes cookies made by a script after 7 days, so the server sets the same one again
  if (live) fetch(HOME + '/api/maal', { method: 'POST', body: JSON.stringify({ valg: v }), headers: { 'Content-Type': 'text/plain' }, mode: 'no-cors', credentials: 'include', keepalive: true }).catch(() => {});
}
function read() {
  const m = document.cookie.match(/(?:^|;\s*)wl-samtykke=([01])([01])/);
  if (m) return { stat: m[1] === '1', ads: m[2] === '1' };
  try {
    const old = localStorage.getItem(OLD);
    if (old) localStorage.removeItem(OLD);
    // An old no still counts. An old yes was only about Meta, so we ask again.
    if (old === 'denied') { const no = { stat: false, ads: false }; save(no); return no; }
  } catch (x) { /* blocked storage */ }
  return null;
}

let current = draft ? { stat: false, ads: false } : read();
const listeners = [];
export const choice = () => current;
// Runs at once when there is an answer already, and again every time it changes
export function onChoice(fn) { listeners.push(fn); if (current) fn(current); }

/* -------- The box -------- */

const T = {
  da: {
    q: 'Må Google og Meta bruge cookies til at måle besøg og vise annoncer?', more: 'Læs mere', less: 'Luk', no: 'Nej tak', yes: 'Ja tak', keep: 'Gem valg',
    stat: ['Statistik', 'Google viser os, hvor mange der besøger siden, og hvor de kommer fra.'],
    ads: ['Annoncer', 'Google og Meta måler, om vores annoncer virker, og viser dem til folk, der har været her.'],
    note: 'Siger du nej, tæller vi stadig besøg, men uden cookies. Dit svar gælder alle sider på webleads.dk i 12 måneder, og du kan altid ændre det under »Cookies« nederst på siden.', policy: 'Privatlivspolitik'
  },
  sv: {
    q: 'Får Google och Meta använda cookies för att mäta besök och visa annonser?', more: 'Läs mer', less: 'Stäng', no: 'Nej tack', yes: 'Ja tack', keep: 'Spara val',
    stat: ['Statistik', 'Google visar oss hur många som besöker sidan och varifrån de kommer.'],
    ads: ['Annonser', 'Google och Meta mäter om våra annonser fungerar och visar dem för personer som har varit här.'],
    note: 'Säger du nej räknar vi ändå besök, men utan cookies. Ditt svar gäller alla sidor på webleads.dk i 12 månader, och du kan alltid ändra det under ”Cookies” längst ner på sidan.', policy: 'Integritetspolicy'
  },
  nb: {
    q: 'Kan Google og Meta bruke informasjonskapsler til å måle besøk og vise annonser?', more: 'Les mer', less: 'Lukk', no: 'Nei takk', yes: 'Ja takk', keep: 'Lagre valg',
    stat: ['Statistikk', 'Google viser oss hvor mange som besøker siden, og hvor de kommer fra.'],
    ads: ['Annonser', 'Google og Meta måler om annonsene våre virker, og viser dem til folk som har vært her.'],
    note: 'Sier du nei, teller vi fortsatt besøk, men uten informasjonskapsler. Svaret ditt gjelder alle sider på webleads.dk i 12 måneder, og du kan alltid endre det under «Informasjonskapsler» nederst på siden.', policy: 'Personvern'
  },
  fi: {
    q: 'Saavatko Google ja Meta käyttää evästeitä käyntien mittaamiseen ja mainosten näyttämiseen?', more: 'Lue lisää', less: 'Sulje', no: 'Ei kiitos', yes: 'Kyllä kiitos', keep: 'Tallenna valinta',
    stat: ['Tilastot', 'Google näyttää meille, kuinka moni käy sivustolla ja mistä he tulevat.'],
    ads: ['Mainokset', 'Google ja Meta mittaavat, toimivatko mainoksemme, ja näyttävät niitä täällä käyneille.'],
    note: 'Jos vastaat ei, laskemme käynnit silti, mutta ilman evästeitä. Vastauksesi koskee kaikkia webleads.dk-sivuja 12 kuukauden ajan, ja voit muuttaa sitä milloin tahansa sivun alareunan kohdasta ”Evästeet”.', policy: 'Tietosuoja'
  },
  nl: {
    q: 'Mogen Google en Meta cookies gebruiken om bezoeken te meten en advertenties te tonen?', more: 'Lees meer', less: 'Sluiten', no: 'Nee, bedankt', yes: 'Ja, prima', keep: 'Keuze opslaan',
    stat: ['Statistieken', 'Google laat ons zien hoeveel mensen de site bezoeken en waar ze vandaan komen.'],
    ads: ['Advertenties', 'Google en Meta meten of onze advertenties werken en tonen ze aan mensen die hier zijn geweest.'],
    note: 'Zeg je nee, dan tellen we bezoeken nog steeds, maar zonder cookies. Je antwoord geldt 12 maanden voor alle pagina’s van webleads.dk en je kunt het altijd wijzigen via ‘Cookies’ onderaan de pagina.', policy: 'Privacybeleid'
  }
};

const CSS = `
.cc{position:fixed;z-index:2147483000;left:16px;bottom:16px;width:min(580px,calc(100vw - 32px));box-sizing:border-box;display:grid;grid-template:"t b" / minmax(0,1fr) auto;gap:0 16px;align-items:center;max-height:calc(100dvh - 32px);overflow:auto;background:#111;color:#fff;border-radius:20px;padding:10px 10px 10px 18px;box-shadow:0 14px 40px rgba(0,0,0,.28);font:14px/1.4 "DM Sans","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;opacity:0;transform:translateY(12px);transition:opacity .3s,transform .3s cubic-bezier(.2,.8,.2,1)}
.cc.is-in{opacity:1;transform:none}
.cc p{margin:0}
.cc__t{grid-area:t}
.cc__l{all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
.cc__m{grid-area:m;display:grid;gap:14px;padding:14px 0 16px}
.cc__m[hidden]{display:none}
.cc__o{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;cursor:pointer}
.cc__o b{display:block;font-size:15px}
.cc__o span,.cc__m p{color:rgba(255,255,255,.78)}
.cc__o b{color:#fff}
.cc__o input{appearance:none;-webkit-appearance:none;margin:0;width:46px;height:28px;border-radius:999px;background:#5d5a55;cursor:pointer;position:relative;transition:background .2s}
.cc__o input::after{content:"";position:absolute;left:4px;top:4px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}
.cc__o input:checked{background:#2f9e5b}
.cc__o input:checked::after{transform:translateX(18px)}
.cc__m a{color:#fff;text-decoration:underline;text-underline-offset:2px}
.cc__b{grid-area:b;display:flex;gap:8px}
.cc__b button{-webkit-appearance:none;appearance:none;flex:1 1 auto;margin:0;border:0;border-radius:999px;min-height:44px;padding:0 18px;background:#fff;color:#111;font:700 14px/1 "DM Sans","Helvetica Neue",Arial,sans-serif;white-space:nowrap;cursor:pointer}
.cc__b button[hidden]{display:none}
.cc.is-open{grid-template:"t" "m" "b" / minmax(0,1fr);padding:18px}
.cc.is-open .cc__t{font-weight:700;font-size:15px}
.cc__b button:focus-visible,.cc__l:focus-visible,.cc__m a:focus-visible,.cc__o input:focus-visible{outline:2px solid #e0552b;outline-offset:3px;border-radius:999px}
@media (max-width:599px){.cc{left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));width:calc(100vw - 16px);max-height:calc(100dvh - 16px);grid-template:"t" "b" / minmax(0,1fr);gap:8px;padding:10px 10px 10px 14px;border-radius:18px;font-size:13.5px;line-height:1.35}.cc.is-open{padding:16px 14px 12px}.cc.is-open{gap:0}.cc__b button{min-height:42px;padding:0 10px}}
@media (prefers-reduced-motion:reduce){.cc,.cc__o input,.cc__o input::after{transition:none}}`;

// The box reports itself to analytics.js with a DOM event (no import, so no loop between the files)
const ga = (name, params) => document.dispatchEvent(new CustomEvent('wl:track', { detail: { name, params } }));
const word = c => (c.stat && c.ads ? 'ja' : c.stat ? 'kun-statistik' : c.ads ? 'kun-annoncer' : 'nej');
export const choiceWord = () => (current ? word(current) : 'ikke-valgt');

export function ask(trigger = 'automatisk') {
  if (document.querySelector('.cc')) return;
  const t = T[root.lang.slice(0, 2)] || T.da, shown = performance.now();
  if (!document.querySelector('style[data-cc]')) {
    const st = document.createElement('style'); st.dataset.cc = ''; st.textContent = CSS; document.head.appendChild(st);
  }
  const el = document.createElement('div');
  el.className = 'cc';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', 'cc-t');
  const option = k => `<label class="cc__o"><span><b>${t[k][0]}</b>${t[k][1]}</span><input type="checkbox" role="switch" data-k="${k}"${current && current[k] ? ' checked' : ''}></label>`;
  el.innerHTML = `<p class="cc__t"><span id="cc-t">${t.q}</span> <button type="button" class="cc__l" aria-expanded="false" aria-controls="cc-m">${t.more}</button></p>`
    + `<div class="cc__m" id="cc-m" hidden>${option('stat')}${option('ads')}<p>${t.note} <a href="${root.dataset.privacy || '/privatliv'}#cookies">${t.policy}</a></p></div>`
    + `<div class="cc__b"><button type="button" data-v="00">${t.no}</button><button type="button" data-v="valg" hidden>${t.keep}</button><button type="button" data-v="11">${t.yes}</button></div>`;
  const more = el.querySelector('.cc__l');
  const open = on => {
    el.classList.toggle('is-open', on);
    el.querySelector('.cc__m').hidden = !on;
    el.querySelector('[data-v="valg"]').hidden = !on;
    more.textContent = on ? t.less : t.more;
    more.setAttribute('aria-expanded', String(on));
  };
  more.addEventListener('click', () => { const on = !el.classList.contains('is-open'); open(on); if (on) ga('consent_more', { trigger }); });
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    const on = k => (b.dataset.v === 'valg' ? el.querySelector(`[data-k="${k}"]`).checked : b.dataset.v === '11');
    const c = { stat: on('stat'), ads: on('ads') };
    ga('consent_choice', { choice: word(c), trigger, seconds: Math.round((performance.now() - shown) / 1000) });
    current = c;
    save(c);
    listeners.forEach(fn => { try { fn(c); } catch (x) { /* one tag must not stop the others */ } });
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 350);
  });
  // Opened from "Cookies": show the current answer and what it covers right away
  if (trigger === 'link') open(true);
  document.body.appendChild(el);
  ga('consent_view', { trigger });
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
}

if (!current && !optOut) setTimeout(ask, document.querySelector('html:not(.intro-seen) [data-loader]') ? 2800 : 600); // after the intro on the front page
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-consent-open]')) { e.preventDefault(); ask('link'); }
});
