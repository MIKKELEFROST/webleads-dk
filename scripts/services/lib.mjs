// The building blocks of the generated pages: head, menu, hero, sections, contact and footer, in the
// same markup and classes as /services/hjemmesider (the old front page). Used by build.mjs and by the
// extra pages in scripts/services/pages/*.mjs, so every page keeps the same DNA.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, services, pages, front, segments, groups, short } from './data.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const V = { css: '20261223b', js: '20261223b' };
export const GENERATED = '<!-- Genereret af scripts/services/build.mjs (indhold i scripts/services/). Ret der, ikke her. -->';

// The page is hidden until main.js runs (the orange intro on the front page, the headline and .motion [data-reveal] everywhere).
// So a script that cannot be fetched must never leave it that way: every script tag below calls wlFejl on error. The page is
// then loaded once more (not for search engines), and if that does not help, everything is shown without motion. The same
// happens if main.js has not set wlKlar (its last line) after 6 seconds. Nothing is stored. Test: scripts/dev/check-net.mjs
export const NET = `<script>
  // A script that cannot be fetched must never leave the page hidden (scripts/services/lib.mjs, NET)
  window.wlFejl = function (igen) {
    var n = performance.navigation;
    if (igen && n && n.type !== 1 && performance.now() < 5000 && !/bot|google|crawl|spider/i.test(navigator.userAgent)) return setTimeout(function () { location.reload(); }, 1000);
    document.documentElement.classList.remove('motion');
  };
  setTimeout(function () { if (!window.wlKlar) wlFejl(); }, 6000);
</script>`;

/* What the visitor sells: the tabs above the menu (data.mjs → segments, assets/js/segment.js) */
// Runs in <head> before the page is drawn, so the visitor's own choice is shown at once. Only a choice made in
// the tabs counts: no links and no guessing.
export const SEG_HEAD = `<script>
  // What the visitor sells (assets/js/segment.js): only the visitor's own choice in the tabs
  (function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('wl-seg') || 'null'); } catch (e) {}
    if (s && s.src === 'faner' && (s.seg === 'ydelser' || s.seg === 'webshop')) document.documentElement.setAttribute('data-seg', s.seg);
  })();
</script>`;
export const SEG_BAR = `<div class="segbar" data-seg-bar data-nudge="${segments.nudge.replace(/"/g, '&quot;')}" data-order-ydelser="${segments.order.ydelser.join(',')}" data-order-webshop="${segments.order.webshop.join(',')}">
      <div class="segbar__in">
        <span class="segbar__q" id="seg-q">${segments.tabs.q.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))}</span>
        <div class="segbar__tabs" role="group" aria-labelledby="seg-q">
          <button type="button" class="segbar__tab" data-seg-set="ydelser" aria-pressed="false">${segments.tabs.ydelser}</button>
          <button type="button" class="segbar__tab" data-seg-set="webshop" aria-pressed="false">${segments.tabs.webshop}</button>
        </div>
      </div>
    </div>`;

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ld = o => JSON.stringify(o, null, 2).replace(/</g, '\\u003c');
export const pad = n => String(n).padStart(2, '0');
export const url = slug => slug ? `${SITE}/services/${slug}` : `${SITE}/`;

/* ------------------------------------------------------------------ */
/* Shared pieces (copied 1:1 from the old front page)                  */
/* ------------------------------------------------------------------ */

export const LOADER_WORD = `<div class="loader__word"><span class="loader__icon"><img src="/assets/logo-icon-inverse.svg" alt="" width="64" height="64"></span>${'webleads.'.split('').map((c, i) => `<span style="transition-delay:${((i + 1) * 0.06).toFixed(2)}s">${c}</span>`).join('')}</div>`;

export const TRUST = `<!-- Review badges. Fill in the real score, count and profile link; a badge without a score stays hidden. -->
        <div class="trust" data-reveal="5" data-trust hidden>
          <a class="trust__item trust__item--google" data-review data-rating="4.9" data-reviews="29" href="" target="_blank" rel="noopener" data-event="Hero: Google-anmeldelser" hidden>
            <svg class="trust__logo" width="28" height="28" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            <span class="trust__txt"><span class="trust__top"><b data-score></b><span class="trust__stars trust__stars--google" data-stars aria-hidden="true"></span></span><span class="trust__sub">Google · <span data-num></span> anmeldelser</span></span>
          </a>
          <a class="trust__item trust__item--tp" data-review data-rating="4.5" data-reviews="10" href="" target="_blank" rel="noopener" data-event="Hero: Trustpilot-anmeldelser" hidden>
            <svg class="trust__logo" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path fill="#00b67a" d="M12 1.5l2.68 8.25h8.67l-7.01 5.1 2.68 8.25L12 18l-7.02 5.1 2.68-8.25-7.01-5.1h8.67z"/><path fill="#005128" d="M16.1 14.7l-.6-1.86L12 18z"/></svg>
            <span class="trust__txt"><span class="trust__top"><b class="trust__tpname">Trustpilot</b><span class="trust__stars trust__stars--tp" data-stars aria-hidden="true"></span></span><span class="trust__sub">TrustScore <b data-score></b> · <span data-num></span> anmeldelser</span></span>
          </a>
        </div>`;

export const TEAM = `<section id="teamet" class="team" data-sec="teamet">
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">Teamet</div>
          <h2 class="h2">Dem, du taler med.<br><span class="dim">Er dem, der laver det.</span></h2>
        </div>
        <p class="sec-head__lead">Ingen mellemled. Du har direkte kontakt til den, der bygger din side eller kører dine annoncer.</p>
      </div>
      <div class="team__grid">
        <button type="button" class="member" data-reveal="0" data-modal="team-0">
          <span class="member__photo" data-tilt><span class="ph"><span class="ph__glyph">A</span><span class="ph__tag">Kommer snart</span></span></span>
          <span class="member__info"><span class="member__role">Hjemmesider</span><span class="member__name">Alexander</span><span class="member__desc">Designer og bygger din hjemmeside.</span></span>
        </button>
        <button type="button" class="member" data-reveal="1" data-modal="team-1">
          <span class="member__photo" data-tilt><span class="ph"><span class="ph__glyph">M</span><span class="ph__tag">Kommer snart</span></span></span>
          <span class="member__info"><span class="member__role">Google Ads</span><span class="member__name">Malthe</span><span class="member__desc">Skaffer dig kunder fra Google med annoncer og SEO.</span></span>
        </button>
        <button type="button" class="member" data-reveal="2" data-modal="team-2">
          <span class="member__photo" data-tilt><span class="ph"><span class="ph__glyph">A</span><span class="ph__tag">Kommer snart</span></span></span>
          <span class="member__info"><span class="member__role">Meta Ads</span><span class="member__name">Anna</span><span class="member__desc">Skaffer dig kunder fra Facebook og Instagram.</span></span>
        </button>
        <button type="button" class="member" data-reveal="3" data-modal="team-3">
          <span class="member__photo" data-tilt><span class="ph"><span class="ph__glyph">M</span><span class="ph__tag">Kommer snart</span></span></span>
          <span class="member__info"><span class="member__role">IT-udvikling</span><span class="member__name">Mikkel</span><span class="member__desc">Bygger interne systemer og automations.</span></span>
        </button>
      </div>
    </section>`;

// "Til alle …": a band of words (main.js fills it). With p.seg the label and the words follow the visitor's
// choice in the tabs (data-words-<segment>, segment.js tells main.js when it changes).
export function trades(t = {}) {
  const label = t.label || 'Til alle servicefag';
  const words = t.words || ['Frisør', 'Tømrer', 'Rengøring', 'Fysioterapeut', 'Elektriker', 'Revisor', 'Klinik', 'VVS', 'Personlig træner', 'Maler'];
  const segs = ['ydelser', 'webshop'].filter(k => t[k]);
  const labels = segs.length ? `<span data-seg-only="neutral">${esc(label)}</span>${segs.map(k => `<span data-seg-only="${k}">${esc(t[k].label)}</span>`).join('')}` : esc(label);
  return `<section class="trades" data-trades data-words="${esc(words.join('|'))}"${segs.map(k => ` data-words-${k}="${esc(t[k].words.join('|'))}"`).join('')} data-sec="fag">
      <div class="trades__label kicker" data-reveal="0">${labels}</div>
      <div class="track" data-track aria-hidden="true"></div>
      <div class="track track--outline" data-track2 aria-hidden="true"></div>
      <p class="sr-only">${esc(words.join(', '))}.</p>
    </section>`;
}
export const TRADES = trades();

export const PIT = `<section class="pit-sec" data-sec="alt-under-et-tag">
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">Alt under ét tag</div>
          <h2 class="h2">Alt, vi kan hjælpe med.<br><span class="dim">Kast rundt. Klik for at læse mere.</span></h2>
        </div>
        <button type="button" class="shake" data-shake data-burst>Ryst dem ↻</button>
      </div>
      <div class="pit" data-pit></div>
    </section>`;

export const WM = `<section class="wm" data-wm aria-hidden="true" data-sec="bund">
      <div class="wm__word">${'webleads.'.split('').map(c => `<span data-wl>${c}</span>`).join('')}</div>
    </section>`;

// The company at the bottom of every page: the law asks for name, address, e-mail and CVR on the site
// (e-handelsloven § 7; the e-mail is under Kontakt). /privatliv, /referencer and linkbuilding-abonnement/
// are written by hand, and so are the data for Google on /services/hjemmesider: change a new address there too.
export const FIRMA = { navn: 'Frost Digital ApS', gade: 'Rødovre Parkvej 237, 2. th.', postnr: '2610', by: 'Rødovre', cvr: '45737632' };
const firmalinje = `${FIRMA.navn} · ${FIRMA.gade.replace('2. th.', '2.&nbsp;th.')}, ${FIRMA.postnr}&nbsp;${FIRMA.by} · CVR&nbsp;${FIRMA.cvr}`;

export const FOOTER = `<footer class="footer">
    <span>© 2026 Webleads</span><a href="https://www.instagram.com/webleads.dk/" target="_blank" rel="noopener" data-event="Footer: Instagram">Instagram</a><a href="/privatliv">Privatlivspolitik</a><a href="/privatliv#cookies" data-consent-open>Cookies</a><span class="footer__firma">${firmalinje}</span>
  </footer>`;

export const MODAL = `<div class="modal" data-modal-root hidden role="dialog" aria-modal="true" aria-labelledby="m-title">
  <div class="modal__box" data-modal-box>
    <button type="button" class="modal__close" data-modal-close aria-label="Luk">✕</button>
    <div class="modal__scroll" data-modal-scroll></div>
  </div>
</div>`;

// Every service, above the footer on every page (also on /services/hjemmesider, see the end)
export const sitemap = current => `<!-- sitemap:start (fra scripts/services/build.mjs) -->
  <nav class="sitemap" aria-label="Alle services"><b>Services</b>${services.map(s => `<a href="/services/${s.slug}"${s.slug === current ? ' aria-current="page"' : ''} data-event="Bund: ${esc(s.t)}">${esc(s.t)}</a>`).join('')}</nav>
  <!-- sitemap:end -->`;

/* ------------------------------------------------------------------ */
/* Sections                                                             */
/* ------------------------------------------------------------------ */

export function head(p) {
  return `<!DOCTYPE html>
<html lang="da" data-page="${p.pageType}">
<head>
${GENERATED}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${p.redirect ? `
<script>
  // Old links to the website offer (/#pris, /#tilvalg …) now live on /services/hjemmesider
  if (/^#(saadan|pris|tilvalg|video)$/.test(location.hash)) location.replace('/services/hjemmesider' + location.search + location.hash);
</script>` : ''}
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="${p.robots || 'index, follow, max-image-preview:large, max-snippet:-1'}">
<meta name="author" content="Webleads">
<meta name="theme-color" content="#fbfaf8">
<!-- Share links (Facebook, LinkedIn, Messenger, SMS, Slack, X) -->
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="da_DK">
<meta property="og:url" content="${p.url}">
<meta property="og:site_name" content="Webleads">
<meta property="og:image" content="${SITE}${p.og}">
<meta property="og:image:secure_url" content="${SITE}${p.og}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${SITE}${p.og}">
<meta name="twitter:image:alt" content="${esc(p.ogAlt)}">
<link rel="canonical" href="${p.url}">
<link rel="alternate" hreflang="da-DK" href="${p.url}">
<!-- Icons: browser tab, Google results, iPhone home screen, Android -->
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/logo-icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<!-- Structured data for Google -->
<script type="application/ld+json">
${ld(p.ld)}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/main.css?v=${V.css}">
<link rel="stylesheet" href="/assets/css/bestil.css?v=3">${(p.css || []).map(h => `
<link rel="stylesheet" href="${h}">`).join('')}
<script>
  // Turn on the motion layer before first paint so revealed content never flashes${p.home ? `,
  // and skip the intro curtain when the visit has already begun.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');
  try { if (sessionStorage.getItem('wl-intro')) document.documentElement.classList.add('intro-seen'); } catch (e) {}` : `.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('motion');`}
</script>
${NET}
${SEG_HEAD}
<script type="module" src="/assets/js/main.js?v=${V.js}" onerror="wlFejl(1)"></script>${(p.js || []).map(s => `
<script type="module" src="${s}" onerror="wlFejl(1)"></script>`).join('')}
</head>`;
}

export function top(p) {
  // The intro curtain belongs to the front page only (Mikkel, 22 Dec 2026)
  return `${p.home ? `<div class="loader" data-loader aria-hidden="true">
  ${LOADER_WORD}
  <div class="loader__trust trust" data-loader-trust hidden></div>
  <div class="loader__count" data-lc>000</div>
  <div class="loader__tag">${esc(p.tag)}</div>
</div>
` : ''}<div class="page">
  <a href="#top" class="totop" data-sec="til-toppen" data-totop aria-label="Til toppen" data-burst>
    <svg viewBox="0 0 60 60" aria-hidden="true"><circle class="totop__track" cx="30" cy="30" r="27"></circle><circle class="totop__ring" data-totop-ring cx="30" cy="30" r="27"></circle></svg>
    <span aria-hidden="true">↑</span>
  </a>
  <!-- Contact button: a pre-filled text message on phones, a pre-filled e-mail elsewhere (href set in main.js) -->
  <a href="mailto:hej@webleads.dk" class="ping" data-sec="flydende-knap" data-ping data-phone="+4541826799" data-email="hej@webleads.dk" data-subject="${esc(p.subject)}" data-msg="${esc(p.msg)}">
    <svg class="ping__mail" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>
    <svg class="ping__sms" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.5 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></svg>
    <span data-ping-label>Skriv til os</span>
  </a>
  <div class="progress" data-bar></div>
  <div class="orb" data-orb aria-hidden="true"></div>${p.bar ? `
  <div class="draft-bar" role="note">${esc(p.bar)}</div>` : ''}

  <header class="nav" data-nav>
    ${SEG_BAR}
    <div class="nav__in">
      <a href="${p.home ? '#top' : '/'}" class="logo" aria-label="${p.home ? 'Webleads, til toppen' : 'Webleads, til forsiden'}"><img class="logo__icon" src="/assets/logo-icon.svg" alt="" width="24" height="24"><span>webleads<span class="logo__dot">.</span></span></a>
      <nav class="nav__links" aria-label="Hovedmenu">
        ${p.nav.map(([t, h]) => t === 'Services' ? mega(p) : `<a href="${h}" data-roll>${esc(t)}</a>`).join('\n        ')}
        <a href="${p.kontakt || '#kontakt'}" class="nav__cta" data-magnet data-roll data-event="Menu: Kontakt">Kontakt</a>
      </nav>
    </div>
  </header>`;
}

export function h1(h) {
  const w = (t, cls = '') => `<span class="w"><span data-word${cls ? ` class="${cls}"` : ''}>${t}</span></span>`;
  return `<h1>
          ${h.a.map(t => w(esc(t))).join('\n          ')}
          ${w(`<span class="hot" data-scramble style="display:inline-block">${esc(h.hot)}</span>`)}
          <br>
          ${h.dim.split(' ').map(t => w(esc(t), 'dim')).join('\n          ')}
          ${w(`<span data-underline>${esc(h.mark)}</span>`, 'hot')}
        </h1>`;
}

export function hero(p) {
  const [fa, fb, fc] = p.floats;
  return `<section id="top" class="hero" data-sec="hero">
      <canvas class="hero__dots" data-dots aria-hidden="true"></canvas>
      <div class="float float--a" data-float="1.4" data-rot="7" aria-hidden="true">${esc(fa)}</div>
      <div class="float float--b" data-float="0.8" data-rot="-6" aria-hidden="true"><i></i>${esc(fb)}</div>
      <div class="float float--c" data-float="2" data-rot="-9" aria-hidden="true">${esc(fc)}</div>
      <div class="float float--d" data-float="1.1" data-rot="0" aria-hidden="true">
        <svg data-spin viewBox="0 0 200 200"><defs><path id="vcirc" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"></path></defs><circle cx="100" cy="100" r="99" fill="#fbfaf8" stroke="#111" stroke-width="1.5"></circle><text><textPath href="#vcirc" textLength="486" lengthAdjust="spacing">${esc(p.ring)}</textPath></text><circle cx="100" cy="100" r="22" fill="#e0552b"></circle></svg>
      </div>
      <!-- Review badges floating on desktop; filled from the badges under the buttons -->
      <div class="float float--g" data-float="1.6" data-rot="5" data-float-review="google" hidden></div>
      <div class="float float--t" data-float="0.9" data-rot="-4" data-float-review="tp" hidden></div>
      <div class="hero__in" data-hero>
        <div class="hero__badge" data-reveal="0"><i></i>${p.badge}<span class="hero__flip" data-flip data-words="${esc(p.words.join('|'))}"${p.seg ? Object.entries(p.seg).map(([k, v]) => ` data-words-${k}="${esc(v.words.join('|'))}"`).join('') : ''}>${esc(p.words[0])}</span></div>
        ${h1(p.h1)}
        <p class="hero__lead" data-reveal="3">${p.seg ? `<span data-seg-only="neutral">${esc(p.lead)}</span>${Object.entries(p.seg).map(([k, v]) => `<span data-seg-only="${k}">${esc(v.lead)}</span>`).join('')}` : esc(p.lead)}</p>
        <div class="hero__ctas" data-reveal="4">
          <a href="#kontakt" class="btn btn--dark" data-magnet data-burst data-roll data-event="Hero: ${esc(p.cta)}">${esc(p.cta)}</a>
          <a href="${p.more[1]}" class="hero__more" data-event="Hero: ${esc(p.more[0])}">${esc(p.more[0])} <span>↓</span></a>
        </div>${p.ctaNote ? `
        <p class="hero__note" data-reveal="4">${esc(p.ctaNote)}</p>` : ''}
        ${TRUST}
      </div>
    </section>`;
}

export function card(s, i) {
  return `<div class="addon-slot" data-slug="${s.slug}">
            <div class="addon" data-tilt data-addon="${esc(s.t)}" data-value="${s.value}">
              <div class="glare" data-glare></div>
              <span class="addon__n">${pad(i + 1)}</span>
              <div class="addon__head"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>
              <div class="addon__price">${esc(s.price)}</div>
              <ul>${s.ex.map(x => `<li><span class="check" aria-hidden="true">✓</span>${esc(x)}</li>`).join('')}</ul>
              <div class="addon__actions">
                <button type="button" class="addon__toggle" data-toggle="${esc(s.t)}" data-burst aria-pressed="false">+ Tilføj</button>
                <a class="addon__more" href="/services/${s.slug}" aria-label="Læs mere om ${esc(s.t)}" data-event="Services: ${esc(s.t)}">Læs mere →</a>
              </div>
            </div>
          </div>`;
}

// Front page: every service in a grid, the most important first (data.mjs → front.featured, and
// segments.order once the visitor has chosen). The first three show, the next row is half visible under
// a soft blur, and "Vis flere" opens the rest (assets/js/main.js → data-fsv). Same cards and buttons as
// the track, so + Tilføj works the same way.
export function frontServices({ list }) {
  return `<section id="services" class="fsv" data-fsv data-sec="services">
      <div class="wrap sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">Services</div>
          <h2 class="h2">Det, vi kan.<br><span class="dim">Vælg det, du har brug for.</span></h2>
        </div>
        <p class="sec-head__lead">Tilføj det, du er interesseret i, så giver vi dig en fast pris. Eller læs mere om hver enkelt.</p>
      </div>
      <div class="wrap">
        <div class="fsv__box" data-fsv-box>
          <div class="fsv__grid" id="fsv-grid" data-seg-sort>
          ${list.map(card).join('\n          ')}
          </div>
          <div class="fsv__fade" data-fsv-fade aria-hidden="true"></div>
        </div>
        <div class="fsv__foot">
          <button type="button" class="fsv__more" data-fsv-more aria-expanded="false" aria-controls="fsv-grid" data-burst data-event="Services: Vis flere"><span data-fsv-label>Vis flere</span><i aria-hidden="true">↓</i></button>
          <a class="fsv__all" href="/services" data-event="Services: Alle på én side">Alle ${list.length} på én side →</a>
        </div>
      </div>
    </section>`;
}

// The mega menu under "Services" in the menu on every page (assets/js/mega.js, styles in main.css):
// the services in their groups (data.mjs → groups, short), the three most chosen for the visitor's
// segment, and a way to a fixed price. On phones it opens as a sheet under the menu.
export const GICON = {
  web: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 9h18M6.5 6.8h.01M9.5 6.8h.01"/>',
  ads: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
  some: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  sale: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  auto: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'
};
const bySlug = Object.fromEntries(services.map(s => [s.slug, s]));
// Four columns of about the same height (a group not named here goes in the last column)
const MEGA_COLS = [['web', 'salg'], ['annoncer'], ['synlig', 'auto'], ['some']];
const megaCols = () => {
  const cols = MEGA_COLS.map(ids => ids.map(id => groups.find(g => g.id === id)).filter(Boolean));
  const placed = new Set(MEGA_COLS.flat());
  cols[cols.length - 1].push(...groups.filter(g => !placed.has(g.id)));
  return cols;
};
export function mega(p = {}) {
  const kontakt = p.kontakt || '#kontakt';
  const pick = (seg, list) => `<div class="mega__picks" data-seg-only="${seg}">${list.slice(0, 3).map((slug, i) => {
    const s = bySlug[slug];
    return `<a class="mega__pick" href="/services/${slug}" data-event="Menu: ${esc(s.t)}"><span class="mega__pn">${pad(i + 1)}</span><b>${esc(s.t)}</b><span>${esc(s.price)}</span><i aria-hidden="true">→</i></a>`;
  }).join('')}</div>`;
  return `<div class="mega" data-mega>
          <button type="button" class="mega__btn" data-mega-btn aria-expanded="false" aria-controls="mega-menu"><span class="mega__lbl">Services</span><svg class="mega__chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg><svg class="mega__burger" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
          <div class="mega__panel" id="mega-menu" data-mega-panel hidden>
            <div class="mega__in">
              <div class="mega__groups">
                ${megaCols().map(col => `<div class="mega__col">${col.map(g => `<div class="mega__g">
                  <div class="mega__gh"><span class="mega__ic" aria-hidden="true"><svg viewBox="0 0 24 24">${GICON[g.icon]}</svg></span>${esc(g.name)}</div>
                  <ul>${g.slugs.map(slug => `<li><a href="/services/${slug}"${slug === p.slug ? ' aria-current="page"' : ''} data-event="Menu: ${esc(bySlug[slug].t)}"><b>${esc(bySlug[slug].t)}</b><span>${esc(short[slug])}</span></a></li>`).join('')}</ul>
                </div>`).join('')}</div>`).join('\n                ')}
              </div>
              <aside class="mega__aside">
                <div class="mega__k">Mest valgt</div>
                ${pick('neutral', front.featured)}${pick('ydelser', segments.order.ydelser)}${pick('webshop', segments.order.webshop)}
                <div class="mega__cta">
                  <b>Ikke sikker på, hvad du skal bruge?</b>
                  <p>Fortæl os om din virksomhed. Så får du et forslag med en fast pris inden for 24 timer.</p>
                  <a href="${kontakt}" class="mega__btn2" data-event="Menu: Få en fast pris">Få en fast pris →</a>
                </div>
                <a class="mega__all" href="/services" data-event="Menu: Alle services">Se alle ${services.length} services på én side →</a>
              </aside>
            </div>
          </div>
        </div>`;
}

export function track({ id, kicker, h2, lead, list }) {
  return `<section id="${id}" class="addons" data-hs data-sec="${id}">
      <div class="addons__sticky" data-hsticky>
        <div class="wrap sec-head" style="width:100%">
          <div class="sec-head__title">
            <div class="kicker">${esc(kicker)}</div>
            <h2 class="h2">${h2}</h2>
          </div>
          <p class="sec-head__lead">${esc(lead)}</p>
        </div>
        <div class="addons__wrap" data-hwrap>
          <div class="addons__track" data-htrack data-seg-sort>
          ${list.map(card).join('\n          ')}
          </div>
        </div>
        <div class="wrap addons__meter" style="width:100%">
          <span data-hnum>01</span>
          <div class="addons__bar"><div data-hbar></div></div>
          <span>${pad(list.length)}</span>
        </div>
      </div>
    </section>`;
}

export function cards({ id, sec, kicker, h2, list }) {
  const n = list.length;
  return `<section${id ? ` id="${id}"` : ''} class="promise" data-sec="${sec}">
      <div class="promise__head" data-reveal="0">
        <div class="kicker">${esc(kicker)}</div>
        <h2 class="h2">${h2}</h2>
      </div>
      <div class="promise__list">
        ${list.map(([t, d, g], i) => `<div class="pcard" data-card>
          <div class="pcard__body"><span class="pcard__n">${pad(i + 1)} / ${pad(n)}</span><h3>${esc(/[.!?]$/.test(t) ? t : t + ".")}</h3><p>${esc(d)}</p></div>
          <span class="pcard__g" aria-hidden="true">${esc(g)}</span>
        </div>`).join('\n        ')}
      </div>
    </section>`;
}

export function price(p) {
  const a = p.price;
  return `<section id="pris" class="price-sec" data-sec="pris">
      <div class="spot price" data-reveal="0" data-spot>
        <div class="price__main">
          <div class="kicker">${esc(p.name)}</div>
          <h2>${esc(p.priceH2[0])}<br><span>${esc(p.priceH2[1])}</span></h2>
          ${a ? `<div class="price__amount">${a.pre ? `<span>${esc(a.pre)}</span>` : ''}<span class="odo" data-odo>${esc(a.amount)}</span><span>${esc(a.post)}</span></div>
          <div class="price__vat">${esc(a.note)}</div>
          ` : ''}<p class="price__lead">${esc(p.priceLead)}</p>
          <div class="price__cta"><a href="#kontakt" class="btn btn--accent" data-magnet data-burst data-event="Pris: Få en fast pris">Få en fast pris →</a></div>
        </div>
        <div class="incl">
          ${p.items.map(([t, d]) => `<div class="incl__item"><span class="check" aria-hidden="true">✓</span><span class="incl__txt"><b>${esc(t)}</b><span>${esc(d)}</span></span></div>`).join('\n          ')}
        </div>
      </div>
    </section>`;
}

// An optional third element on a question, [href, text], adds a link after the answer (not in the structured data)
const faqLink = l => l ? ` <a class="faq__more" href="${esc(l[0])}" data-event="Spørgsmål: ${esc(l[1])}">${esc(l[1])} →</a>` : '';

export function faq(list) {
  return `<section id="faq" class="faq" data-sec="faq">
      <h2 class="h2" data-reveal="0">Spørgsmål?</h2>
      <div class="faq__list" data-faq>
        ${list.map(([q, a, l], i) => `<div class="faq__item${i === 0 ? ' is-open' : ''}" data-reveal="${i}">
          <button type="button" class="faq__q" aria-expanded="${i === 0}" aria-controls="faq-${i}">${esc(q)}<span class="faq__icon" aria-hidden="true">+</span></button>
          <div class="faq__a" id="faq-${i}"><div><p>${esc(a)}${faqLink(l)}</p></div></div>
        </div>`).join('\n        ')}
      </div>
    </section>`;
}

export function contact({ h2 = 'Klar til flere kunder?', lead, base, value, placeholder }) {
  return `<section id="kontakt" class="contact-sec" data-sec="kontakt">
      <div class="spot contact" data-reveal="0" data-spot>
        <div class="contact__info">
          <h2>${esc(h2)}</h2>
          <p class="contact__lead">${esc(lead)}</p>
          <div class="contact__links">
            <a href="mailto:hej@webleads.dk" data-event="Kontakt: E-mail">hej@webleads.dk</a>
            <a href="/bestil" data-bestil="kontakt" data-event="Kontakt: Bestil udkast">Se et gratis udkast til din hjemmeside →</a>
          </div>
        </div>
        <form class="form" data-form data-base="${esc(base)}" data-value="${value}" novalidate>
          <div class="form__chosen" data-chosen hidden>Du har valgt: <strong data-chosen-val></strong></div>
          <input type="hidden" name="valgt" data-chosen-input>
          <label class="sr-only" for="f-navn">Dit navn</label>
          <input class="field" id="f-navn" name="navn" required placeholder="Dit navn" autocomplete="name">
          <label class="sr-only" for="f-email">Din e-mail</label>
          <input class="field" id="f-email" name="email" required type="email" placeholder="Din e-mail" autocomplete="email">
          <label class="sr-only" for="f-besked">Besked</label>
          <textarea class="field" id="f-besked" name="besked" rows="4" placeholder="${esc(placeholder)}"></textarea>
          <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="form__error" data-form-error hidden></p>
          <div style="display:flex"><button type="submit" class="form__submit" data-magnet data-burst>Send besked →</button></div>
          <p class="form__note">Vi bruger dine oplysninger til at svare dig. Har du sagt ja til annoncer i cookie-boksen, sender vi også din e-mail krypteret til Meta. Læs vores <a href="/privatliv">privatlivspolitik</a>.</p>
        </form>
        <div class="thanks" data-thanks hidden>
          <div class="thanks__h">Tak! 🎉</div>
          <p>Vi kontakter dig inden for 24 timer.</p>
          <p data-thanks-mail hidden>Du har fået en kvittering på mail.</p>
        </div>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* More sections, so the service pages are not built the same way       */
/* Each page puts them in its own order (layout in data.mjs). Styles:   */
/* assets/css/sections.css, behaviour: assets/js/sections.js.           */
/* ------------------------------------------------------------------ */

// Small inline icons (our own drawings, stroke or fill in currentColor)
const ICON = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true" class="is-fill"><path d="M12 2.5c.7 5 2.6 7.1 7.6 7.9-5 .8-6.9 2.9-7.6 7.9-.7-5-2.6-7.1-7.6-7.9 5-.8 6.9-2.9 7.6-7.9z"/><path d="M19 15.5c.3 2 1 2.8 3 3.1-2 .3-2.7 1.1-3 3.1-.3-2-1-2.8-3-3.1 2-.3 2.7-1.1 3-3.1z"/></svg>',
  cursor: '<svg viewBox="0 0 24 24" aria-hidden="true" class="is-fill"><path d="M5.5 3.2 19 10.1l-6 1.7-2.5 5.9z"/></svg>'
};
const UNDERLINE = '<svg class="sx-u__l" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 20 C 60 6, 120 4, 170 12 S 260 26, 296 8"/></svg>';
const lead = t => t ? `<p class="sec-head__lead">${esc(t)}</p>` : '';
const h2 = ([a, b], dim = 'dim') => `<h2 class="h2">${esc(a)}<br><span class="${dim}">${esc(b)}</span></h2>`;
const cap = t => t.charAt(0).toLocaleUpperCase('da-DK') + t.slice(1);

// statement: one big sentence. In the text *…* is orange, _…_ is grey, {…} is a small pill
// (the icon in pill: search, spark, cursor or mail) and | breaks the line on wider screens.
// The words light up one by one when the sentence comes into view; the last orange word is underlined.
export function statement(p) {
  const st = p.statement;
  // 1: words with their colour; a pill keeps the punctuation right after it
  let hot = false, dim = false;
  const words = st.text.match(/\{[^}]*\}\S*|\||\S+/g).map(w => {
    if (w === '|') return { br: true };
    if (w.startsWith('{')) { const [, t, rest] = w.match(/^\{([^}]*)\}(.*)$/); return { pill: t, rest }; }
    let t = w;
    if (t.startsWith('*')) { hot = true; t = t.slice(1); }
    if (t.startsWith('_')) { dim = true; t = t.slice(1); }
    const word = { t: t.replace(/[*_]([.,!?]*)$/, '$1'), cls: hot ? 'hot' : dim ? 'dim' : '' };
    if (/\*[.,!?]*$/.test(t)) hot = false;
    if (/_[.,!?]*$/.test(t)) dim = false;
    return word;
  });
  // 2: the last orange word gets the hand-drawn line
  const last = words.map(w => w.cls === 'hot').lastIndexOf(true);
  let i = 0;
  const html = words.map((w, j) => {
    if (w.br) return '<br class="sx-br">';
    if (w.pill !== undefined) {
      const typed = st.pill === 'search';
      return `<span class="sx-w sx-w--pill" style="--i:${i++}"><span class="sx-pill sx-pill--${st.pill || 'plain'}">${ICON[st.pill] || ''}<span class="sx-pill__t"${typed ? ' data-stm-type aria-hidden="true"' : ''}>${esc(w.pill)}</span>${typed ? `<span class="sr-only">${esc(w.pill)}</span><i class="sx-pill__caret" aria-hidden="true"></i>` : ''}</span>${w.rest ? `<b>${esc(w.rest)}</b>` : ''}</span>`;
    }
    const u = j === last;
    return `<span class="sx-w${w.cls ? ' ' + w.cls : ''}${u ? ' sx-u' : ''}" style="--i:${i++}">${esc(w.t)}${u ? UNDERLINE : ''}</span>`;
  }).join(' ').replace(/ <br class="sx-br"> /g, ' <br class="sx-br">');
  return `<section class="sx sx-stm" data-sec="pointe" data-stm style="--n:${i}">
      ${st.kicker ? `<div class="kicker sx-stm__k" data-reveal="0">${esc(st.kicker)}</div>` : ''}
      <h2 class="sx-stm__text">${html}</h2>
      ${st.sub ? `<p class="sx-stm__sub" data-reveal="2">${esc(st.sub)}</p>` : ''}
    </section>`;
}

// compare: "Uden …" and "Med …" side by side, row by row. On a phone a switch shows one at a time.
export function compare(p) {
  const c = p.compare, n = c.rows.length;
  const cell = (side, t, row, i) => `<div class="sx-vs__cell is-${side}" style="grid-row:${row};--i:${i}"><span class="sx-vs__mk" aria-hidden="true">${side === 'med' ? '✓' : '✕'}</span><span><span class="sr-only">${esc(side === 'med' ? c.med : c.uden)}: </span>${esc(t)}</span></div>`;
  return `<section id="forskel" class="sx sx-vs" data-sec="uden-med" data-vs>
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">${esc(c.kicker || 'Forskellen')}</div>
          ${h2(c.h2)}
        </div>
        <div class="sx-vs__side">
          ${lead(c.lead)}
          <div class="seg sx-vs__seg" role="group" aria-label="Vis ${esc(c.uden.toLocaleLowerCase('da-DK'))} eller ${esc(c.med.toLocaleLowerCase('da-DK'))}">
            <button type="button" data-vs-go="uden" aria-pressed="false">${esc(c.uden)}</button>
            <button type="button" data-vs-go="med" class="is-on" aria-pressed="true">${esc(c.med)}</button>
          </div>
        </div>
      </div>
      <div class="sx-vs__board" data-vs-board data-show="med" style="grid-template-rows:repeat(${n + 1}, auto)">
        <div class="sx-vs__bg is-uden" aria-hidden="true"></div>
        <div class="sx-vs__bg is-med" aria-hidden="true"></div>
        <div class="sx-vs__head is-uden" style="grid-row:1;--i:0"><span class="sx-vs__mk" aria-hidden="true">✕</span>${esc(c.uden)}</div>
        <div class="sx-vs__head is-med" style="grid-row:1;--i:1"><img src="/assets/logo-icon.svg" alt="" width="28" height="28">${esc(c.med)}</div>
        ${c.rows.map(([u, m], k) => cell('uden', u, k + 2, 2 * k + 2) + '\n        ' + cell('med', m, k + 2, 2 * k + 3)).join('\n        ')}
      </div>
    </section>`;
}

// facts: three or four big, true facts about the offer. A number at the start counts up (main.js).
export function facts(p) {
  const f = p.facts;
  const big = t => esc(t).replace(/^(\d[\d.]*)/, '<span data-count>$1</span>');
  return `<section class="sx sx-facts" data-sec="fakta" data-facts>
      <h2 class="kicker sx-facts__k" data-reveal="0">${esc(f.kicker || 'Kort fortalt')}</h2>
      <dl class="sx-facts__list" style="--n:${f.items.length}">
        ${f.items.map(([l, b, t], i) => `<div class="sx-fact" style="--i:${i}">
          <dt class="sx-fact__lbl">${esc(l)}</dt>
          <dd class="sx-fact__big"><span>${big(b)}</span></dd>
          <dd class="sx-fact__txt">${esc(t)}</dd>
        </div>`).join('\n        ')}
      </dl>
    </section>`;
}

// The price's small print split into lines: "Pr. kanal · hver ekstra kanal … · ekskl. moms"
const noteLines = a => a ? a.note.split(' · ').filter(x => !/moms/.test(x)).map(cap) : [];
// The button under a price: "Få en fast pris", or the page's own words (p.cta, fx "Kom i gang gratis" for Google CSS)
const priceCta = (where, cls = 'btn btn--dark', label = 'Få en fast pris') => `<a href="#kontakt" class="${cls}" data-magnet data-burst data-event="${where}: ${esc(label)}">${esc(label)} →</a>`;

// receipt: the price drawn as a receipt that prints when it comes into view. Every item is "inkl.",
// the total rolls (data-odo in main.js). Without a price the total says "Fast pris efter en snak".
export function receipt(p) {
  const a = p.price, r = p.receipt || {};
  const unit = !a ? 'Fast pris efter en snak' : /md\./.test(a.post) ? 'Fast pris pr. måned' : /time/.test(a.post) ? 'Timepris' : 'Fast pris';
  const notes = [...noteLines(a), ...(r.notes || [])];
  return `<section id="pris" class="sx sx-rcpt" data-sec="pris" data-rcpt>
      <div class="sx-rcpt__text" data-reveal="0">
        <div class="kicker">${esc(r.kicker || 'Det får du')}</div>
        ${h2(r.h2 || p.priceH2)}
      </div>
      <div class="sx-rcpt__stage">
        <div class="sx-rcpt__slot" aria-hidden="true"></div>
        <div class="sx-rcpt__feed">
          <div class="sx-rcpt__paper">
            <div class="sx-rcpt__brand" aria-hidden="true">webleads<span>.</span></div>
            <div class="sx-rcpt__meta"><b>${esc(p.name)}</b><span>${esc(unit)}</span></div>
            <ul class="sx-rcpt__items">
              ${p.items.map(([t]) => `<li><span>${esc(t)}</span><i aria-hidden="true"></i><b>inkl.</b></li>`).join('\n              ')}
            </ul>
            <div class="sx-rcpt__total">
              <span class="sx-rcpt__lbl">I alt</span>
              ${a ? `<span class="sx-rcpt__sum">${a.pre ? `<small>${esc(a.pre)}</small>` : ''}<span class="odo" data-odo>${esc(a.amount)}</span><small>${esc(a.post)}</small></span>` : '<span class="sx-rcpt__sum sx-rcpt__sum--txt">Fast pris efter en snak</span>'}
            </div>
            <div class="sx-rcpt__vat">${a ? 'Ekskl. moms' : 'Svar inden for 24 timer'}</div>
            ${notes.length ? `<ul class="sx-rcpt__notes">${notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
            <div class="sx-rcpt__bar" aria-hidden="true"></div>
            <div class="sx-rcpt__bye" aria-hidden="true">Tak, fordi du kiggede med</div>
          </div>
        </div>
      </div>
      <div class="sx-rcpt__after" data-reveal="1">
        <p class="sx-rcpt__lead">${esc(p.priceLead)}</p>
        ${priceCta('Pris', undefined, p.cta)}
      </div>
    </section>`;
}

// band: a light price band. The big number on the left, four of the included items as chips (the rest
// opens under them), a button.
export function band(p) {
  const a = p.price, b = p.band || {};
  const pick = b.chips ? b.chips.map(t => p.items.find(([x]) => x === t) || [t, '']) : p.items.slice(0, 4);
  const rest = p.items.length - pick.length;
  // Without a number the big text already says "Fast pris efter en snak", so the heading says the rest
  const title = b.h2 || (a ? p.priceH2 : ['Du kender prisen,', 'før vi går i gang.']);
  return `<section id="pris" class="sx sx-band" data-sec="pris" data-band>
      <div class="sx-band__box" data-reveal="0">
        <div class="sx-band__price">
          <div class="kicker">${esc(p.name)}</div>${b.sticker ? `
          <span class="sx-band__sticker">${esc(b.sticker)}</span>` : ''}
          ${a ? `<div class="sx-band__amount">${a.pre ? `<span>${esc(a.pre)}</span>` : ''}<span class="odo" data-odo>${esc(a.amount)}</span><span>${esc(a.post)}</span></div>
          <div class="sx-band__note">${esc(a.note)}</div>` : `<div class="sx-band__amount sx-band__amount--txt">Fast pris<span>efter en snak</span></div>`}
        </div>
        <div class="sx-band__body">
          <h2 class="sx-band__h">${esc(title[0])} <span>${esc(title[1])}</span></h2>
          <p class="sx-band__lead">${esc(p.priceLead)}</p>
          <ul class="sx-band__chips">
            ${pick.map(([t], i) => `<li class="sx-chip" style="--i:${i}"><span class="check" aria-hidden="true">✓</span>${esc(t)}</li>`).join('\n            ')}${rest > 0 ? `
            <li style="--i:${pick.length}"><button type="button" class="sx-chip sx-chip--more" data-band-more aria-expanded="false" aria-controls="sx-band-all">Se alt, der er med <span aria-hidden="true">+</span></button></li>` : ''}
          </ul>
          ${rest > 0 ? `<div class="sx-band__all" id="sx-band-all" data-band-all><div><ul>
            ${p.items.map(([t, d]) => `<li><span class="check" aria-hidden="true">✓</span><span><b>${esc(t)}</b>${esc(d)}</span></li>`).join('\n            ')}
          </ul></div></div>` : ''}
          <div class="sx-band__cta">${priceCta('Pris', undefined, p.cta)}</div>${b.alt ? `
          <p class="sx-band__alt">${esc(b.alt[0])} <a href="${esc(b.alt[1])}" data-event="Pris: ${esc(b.alt[2])}">${esc(b.alt[2])} →</a></p>` : ''}
        </div>
      </div>
    </section>`;
}

// timeline: the steps on a line that draws itself, the nodes light up as it passes (vertical on phones)
export function timeline(p) {
  const f = p.flow || {};
  return `<section id="saadan" class="sx sx-tl" data-sec="saadan" data-tl>
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">${esc(f.kicker || 'Sådan foregår det')}</div>
          ${h2(f.h2 || ['Fra første snak.', 'Til det kører.'])}
        </div>
        ${lead(f.lead)}
      </div>
      <div class="sx-tl__track" style="--n:${p.steps.length}">
        <div class="sx-tl__rail" aria-hidden="true"><i data-tl-fill></i></div>
        <ol class="sx-tl__list">
          ${p.steps.map(([t, d, g], i) => `<li class="sx-tl__step" style="--i:${i}"><span class="sx-tl__node" aria-hidden="true"><span>${esc(g)}</span></span><h3>${esc(/[.!?]$/.test(t) ? t : t + '.')}</h3><p>${esc(d)}</p></li>`).join('\n          ')}
        </ol>
        <span class="sx-tl__end" aria-hidden="true"><i></i>${esc(f.end || 'Så kører det')}</span>
      </div>
    </section>`;
}

// trend: one number over time with a moment that changes it: the average click price, week by week, before and
// after the switch, and what the same budget buys (clicks) at each average. A made-up example, so it always
// carries the Eksempel tag and the page's own small print (p.trend.note). The line is an SVG stretched over the
// plot (vector-effect keeps it 2px); dots, labels and the marker are HTML placed in % on top, so the text never
// stretches. sections.js draws it in, grows the bars and adds the crosshair; main.js counts the numbers up.
export function trend(p) {
  const t = p.trend, v = t.values, n = v.length, at = t.switchAt - 1, from = t.settled - 1;
  const X = i => +(i / (n - 1) * 100).toFixed(2), Y = x => +((1 - x / t.max) * 100).toFixed(2);
  const num = x => x.toFixed(2).replace('.', ','), int = x => Math.round(x).toLocaleString('da-DK');
  const pts = (a, b) => v.slice(a, b).map((x, j) => `${X(a + j)},${Y(x)}`).join(' ');
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  // The labels say "Gns. 5,00 kr." and "Gns. 4,00 kr.": the made-up weeks must really average that
  const [a0, a1] = t.avg;
  if (Math.abs(mean(v.slice(0, at + 1)) - a0) > 0.005 || Math.abs(mean(v.slice(from)) - a1) > 0.005) throw new Error(`${p.slug}: trend.values passer ikke med trend.avg`);
  const c0 = t.budget / a0, c1 = t.budget / a1, w = c0 / c1;
  const ticks = []; for (let k = 0; k <= t.max; k += t.step) ticks.push(k);
  const weeks = [1, ...t.xTicks, n];
  const phase = i => i <= at ? t.names[0] : t.names[1];
  const lbl = `${t.sub}. ${t.names[0]}: gennemsnitligt ${num(a0)} ${t.unit} pr. klik i uge 1 til ${t.switchAt}. ${t.marker} i uge ${t.switchAt}. ${t.names[1]}: gennemsnitligt ${num(a1)} ${t.unit} pr. klik fra uge ${t.settled}. Eksempel med opdigtede tal.`;
  const bar = (cls, name, avg, clicks, wd) => `<li class="sx-cpc__bar${cls}" style="--w:${wd.toFixed(3)}">
                <span class="sx-cpc__bar-l"><i class="sx-cpc__key${cls ? ' sx-cpc__key--b' : ''}"></i>${esc(name)} · ${num(avg)} ${esc(t.unit)} pr. klik</span>
                <span class="sx-cpc__bar-t"><span class="sx-cpc__bar-f"></span><b><span data-count>${int(clicks)}</span> klik</b></span>
              </li>`;
  return `<section id="kurve" class="sx sx-cpc" data-sec="kurve" data-cpc>
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">${esc(t.kicker)}</div>
          ${h2(t.h2)}
        </div>
        ${lead(t.lead)}
      </div>
      <figure class="sx-cpc__fig" data-reveal="1">
        <div class="sx-cpc__top">
          <span class="tag-eks">Eksempel</span>
          <ul class="sx-cpc__keys">
            <li><i class="sx-cpc__key"></i>${esc(t.names[0])}</li>
            <li><i class="sx-cpc__key sx-cpc__key--b"></i>${esc(t.names[1])}</li>
          </ul>
        </div>
        <p class="sx-cpc__sub">${esc(t.sub)}</p>
        <div class="sx-cpc__chart">
          <div class="sx-cpc__y" aria-hidden="true">
            ${ticks.map(k => `<span style="top:${Y(k)}%">${k} ${esc(t.unit)}</span>`).join('')}
          </div>
          <div class="sx-cpc__plot" data-cpc-plot tabindex="0" role="img" aria-label="${esc(lbl)}"
               data-values="${v.join(',')}" data-names="${esc(t.names.join('|'))}" data-at="${at}" data-max="${t.max}" data-unit="${esc(t.unit)}">
            ${ticks.map(k => `<i class="sx-cpc__grid${k === 0 ? ' is-base' : ''}" style="top:${Y(k)}%"></i>`).join('')}
            <i class="sx-cpc__avg" style="left:0;width:${X(at)}%;top:${Y(a0)}%"></i>
            <i class="sx-cpc__avg sx-cpc__avg--b" style="left:${X(from)}%;right:0;top:${Y(a1)}%"></i>
            <svg class="sx-cpc__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline class="sx-cpc__line" points="${pts(0, at + 1)}"></polyline>
              <polyline class="sx-cpc__line sx-cpc__line--b" points="${pts(at, n)}"></polyline>
            </svg>
            <span class="sx-cpc__mark" style="left:${X(at)}%;top:${Y(v[at])}%" aria-hidden="true"></span>
            <span class="sx-cpc__pill" style="left:${X(at)}%" aria-hidden="true"><i></i>${esc(t.marker)}</span>
            <span class="sx-cpc__dot" style="left:${X(at)}%;top:${Y(v[at])}%" aria-hidden="true"></span>
            <span class="sx-cpc__dot sx-cpc__dot--b" style="left:100%;top:${Y(v[n - 1])}%" aria-hidden="true"></span>
            <span class="sx-cpc__val" style="left:0%;top:${Y(a0)}%" aria-hidden="true">Gns. ${num(a0)} ${esc(t.unit)}<span class="sx-cpc__long"> pr. klik</span></span>
            <span class="sx-cpc__val sx-cpc__val--b" style="left:100%;top:${Y(a1)}%" aria-hidden="true">Gns. ${num(a1)} ${esc(t.unit)}<span class="sx-cpc__long"> pr. klik</span></span>
            <div class="sx-cpc__cross" data-cpc-cross aria-hidden="true"><i></i><span class="sx-cpc__hdot"></span><div class="sx-cpc__tip"><b data-cpc-v></b><span data-cpc-w></span></div></div>
          </div>
          <div class="sx-cpc__x" aria-hidden="true">
            ${weeks.map(wk => `<span style="left:${X(wk - 1)}%">Uge ${wk}</span>`).join('')}
          </div>
        </div>
        <div class="sx-cpc__res" data-cpc-res>
          <div class="sx-cpc__res-main">
            <h3 class="sx-cpc__res-h">Flere klik for samme budget</h3>
            <p class="sx-cpc__res-sub">Budget: ${int(t.budget)} kr. ${esc(t.period)}</p>
            <ul class="sx-cpc__bars">
              ${bar('', t.names[0], a0, c0, w)}
              ${bar(' is-b', t.names[1], a1, c1, 1)}
            </ul>
          </div>
          <div class="sx-cpc__gain">
            <small>Op til</small>
            <strong>+<span data-count>${int(c1 - c0)}</span></strong>
            <span>flere klik ${esc(t.period)} for samme budget</span>
            <p>${esc(t.gain)}</p>
          </div>
        </div>
        <figcaption class="sx-cpc__note">${esc(t.note)}</figcaption>
        <details class="sx-cpc__table">
          <summary>Se tallene</summary>
          <table>
            <thead><tr><th scope="col">Uge</th><th scope="col">Gns. klikpris</th><th scope="col">CSS</th></tr></thead>
            <tbody>${v.map((x, i) => `<tr><td>${i + 1}</td><td>${num(x)} ${esc(t.unit)}</td><td>${esc(phase(i))}${i === at ? ` · ${esc(t.marker)}` : ''}</td></tr>`).join('')}</tbody>
          </table>
        </details>
      </figure>
    </section>`;
}

// marquee: words for the service (searches, kinds of e-mails …) on two bands that move (sections.js)
export function marquee(p) {
  const m = p.marquee, half = Math.ceil(m.words.length / 2);
  const pill = (t, i) => `<span class="sx-q${i % 3 === 1 ? ' is-hot' : ''}">${ICON[m.icon] || ''}${esc(t)}</span>`;
  const row = (list, dir, k) => `<div class="sx-mq__row" data-mq-row data-dir="${dir}"><div class="sx-mq__set">${list.map((t, i) => pill(t, i + k)).join('')}</div></div>`;
  return `<section class="sx-mq" data-sec="${esc(m.sec || 'ord')}" data-mq>
      <div class="sx-mq__head" data-reveal="0">
        <h2 class="sx-mq__h">${esc(m.h2[0])} <span>${esc(m.h2[1])}</span></h2>
        <p class="sx-mq__lead">${m.tag ? '<span class="tag-eks">Eksempel</span>' : ''}${esc(m.lead || '')}</p>
      </div>
      <div class="sx-mq__rows" aria-hidden="true">
        ${row(m.words.slice(0, half), -1, 0)}
        ${row(m.words.slice(half), 1, 1)}
      </div>
      <p class="sr-only">${esc(m.words.join(', '))}.</p>
    </section>`;
}

// faqSplit: the questions on the right; on the left a big heading and a nudge to ask us directly.
// The same data-faq markup as faq(), so main.js opens and closes the answers.
export function faqSplit(list, o = {}) {
  return `<section id="faq" class="sx sx-fq" data-sec="faq">
      <div class="sx-fq__side" data-reveal="0">
        <div class="kicker">${esc(o.kicker || 'Spørgsmål og svar')}</div>
        ${h2(o.h2 || ['Godt spørgsmål.', 'Her er svarene.'])}
        <p class="sx-fq__nudge">${esc(o.nudge || 'Står dit spørgsmål ikke her? Skriv til os, så svarer vi inden for 24 timer.')}</p>
        <a href="#kontakt" class="btn btn--dark sx-fq__cta" data-magnet data-burst data-event="Spørgsmål: Stil dit spørgsmål">Stil dit spørgsmål →</a>
        <span class="sx-fq__glyph" aria-hidden="true">?</span>
      </div>
      <div class="faq__list sx-fq__list" data-faq>
        ${list.map(([q, a, l], i) => `<div class="faq__item${i === 0 ? ' is-open' : ''}" data-reveal="${i}">
          <button type="button" class="faq__q" aria-expanded="${i === 0}" aria-controls="faq-${i}">${esc(q)}<span class="faq__icon" aria-hidden="true">+</span></button>
          <div class="faq__a" id="faq-${i}"><div><p>${esc(a)}${faqLink(l)}</p></div></div>
        </div>`).join('\n        ')}
      </div>
    </section>`;
}

// grid: "Andre services" as small cards in a grid (instead of the sideways track). Same data-addon and
// data-toggle as the track, so main.js adds them to the contact form.
export function grid({ id, kicker, h2: title, lead: text, list }) {
  return `<section id="${id}" class="sx sx-grid" data-sec="${id}" data-grid>
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">${esc(kicker)}</div>
          <h2 class="h2">${title}</h2>
        </div>
        <div class="sx-grid__side">
          ${lead(text)}
          <a href="#kontakt" class="sx-grid__sum" data-grid-sum hidden><span>I din forespørgsel</span><b data-grid-sum-txt></b><i aria-hidden="true">→</i></a>
        </div>
      </div>
      <div class="sx-grid__list" data-seg-sort>
        ${list.map((s, i) => `<div class="sx-gc" data-slug="${s.slug}" data-addon="${esc(s.t)}" data-value="${s.value}" data-reveal="${i % 5}">
          <div class="sx-gc__top"><h3>${esc(s.t)}</h3><span class="sx-gc__price">${esc(s.price)}</span></div>
          <p>${esc(s.d)}</p>
          <div class="sx-gc__actions">
            <button type="button" class="sx-gc__add" data-toggle="${esc(s.t)}" data-burst aria-pressed="false">+ Tilføj</button>
            <a class="sx-gc__more" href="/services/${s.slug}" aria-label="Læs mere om ${esc(s.t)}" data-event="Services: ${esc(s.t)}">Læs mere →</a>
          </div>
        </div>`).join('\n        ')}
      </div>
    </section>`;
}

export const page = (p, main) => `${head(p)}
<body>
${top(p)}

  <main>
    ${main.join('\n\n    ')}

    ${WM}
  </main>

  ${sitemap(p.slug)}
  ${FOOTER}
</div>

${MODAL}
</body>
</html>
`;

/* ------------------------------------------------------------------ */
/* Structured data                                                      */
/* ------------------------------------------------------------------ */

export const ORG = { '@type': 'ProfessionalService', '@id': `${SITE}/#virksomhed`, name: 'Webleads', url: `${SITE}/` };
export const faqLd = (u, list) => ({ '@type': 'FAQPage', '@id': `${u}#faq`, mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
export const priceSpec = s => {
  if (!s.value) return null;
  if (/time/.test(s.price)) return { '@type': 'UnitPriceSpecification', price: String(s.value), priceCurrency: 'DKK', unitCode: 'HUR', unitText: 'time', valueAddedTaxIncluded: false };
  const monthly = /md\./.test(s.price);
  return monthly
    ? { '@type': 'UnitPriceSpecification', minPrice: String(s.value), priceCurrency: 'DKK', unitText: 'måned', valueAddedTaxIncluded: false }
    : { '@type': 'PriceSpecification', minPrice: String(s.value), priceCurrency: 'DKK', valueAddedTaxIncluded: false };
};

export function frontLd() {
  const u = url();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...ORG,
        logo: `${SITE}/assets/icon-512.png`,
        image: `${SITE}/assets/og/forside.png`,
        description: front.description,
        email: 'hej@webleads.dk',
        vatID: `DK${FIRMA.cvr}`,
        taxID: FIRMA.cvr,
        areaServed: { '@type': 'Country', name: 'Danmark' },
        address: { '@type': 'PostalAddress', streetAddress: FIRMA.gade, postalCode: FIRMA.postnr, addressLocality: FIRMA.by, addressCountry: 'DK' },
        priceRange: 'Fra 995 kr.',
        sameAs: ['https://www.instagram.com/webleads.dk/'],
        knowsAbout: [...services.map(s => s.t), 'Interne systemer'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Services',
          itemListElement: services.map(s => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.t, description: s.d, url: url(s.slug) },
            ...(priceSpec(s) ? { priceSpecification: priceSpec(s) } : {})
          }))
        }
      },
      { '@type': 'WebSite', '@id': `${SITE}/#website`, url: u, name: 'Webleads', inLanguage: 'da-DK', publisher: { '@id': `${SITE}/#virksomhed` } },
      { '@type': 'WebPage', '@id': `${SITE}/#forside`, url: u, name: front.title, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#virksomhed` }, primaryImageOfPage: `${SITE}/assets/og/forside.png`, inLanguage: 'da-DK' },
      faqLd(u, front.faqs)
    ]
  };
}

export function serviceLd(p, s) {
  const u = url(p.slug);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORG,
      {
        '@type': 'Service',
        '@id': `${u}#service`,
        name: p.name,
        serviceType: p.serviceType,
        description: p.description,
        url: u,
        provider: { '@id': `${SITE}/#virksomhed` },
        areaServed: { '@type': 'Country', name: 'Danmark' },
        ...(priceSpec(s) ? { offers: { '@type': 'Offer', priceSpecification: priceSpec(s) } } : {})
      },
      { '@type': 'WebPage', '@id': `${u}#side`, url: u, name: p.title, isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${u}#service` }, breadcrumb: { '@id': `${u}#sti` }, primaryImageOfPage: `${SITE}/assets/og/${p.slug}.png`, inLanguage: 'da-DK' },
      {
        '@type': 'BreadcrumbList',
        '@id': `${u}#sti`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Forside', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE}/#services` },
          { '@type': 'ListItem', position: 3, name: p.name, item: u }
        ]
      },
      faqLd(u, p.faqs)
    ]
  };
}
