import { track, leadDone } from './analytics.js';
import { metaTrack, metaLeadFields } from './meta-pixel.js';
import { openBestil, FAG } from './bestil.js';
import './segment.js';
import './mega.js';
import { trades, flipWords, included, addons, addonPages, pakker, priser, KANAL, kanalPriser, kanalPlus, SEO_TIMER, comparisons, team, balls, ballInfo, faqs, palette, bandPalette } from './content.js';

const motion = document.documentElement.classList.contains('motion');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = { addons: [] };

// Analytics: analytics.js tracks every click, scroll, section and second by itself.
// The events below say what happened on this page (README.md → Tracking).

/* ------------------------------------------------------------------ */
/* Render lists                                                         */
/* ------------------------------------------------------------------ */

// Trades marquee (two copies so the loop is seamless). The words come from the section (lib.trades), with
// words of their own for each segment where the page has them, and change when the visitor chooses (segment.js)
const tradesEl = $('[data-trades]');
const tradeWords = () => {
  const d = tradesEl ? tradesEl.dataset : {}, seg = document.documentElement.dataset.seg;
  const w = (seg && d['words' + seg.charAt(0).toUpperCase() + seg.slice(1)]) || d.words;
  return w ? w.split('|') : trades;
};
const fillTrades = () => {
  if (!$('[data-track]')) return;
  const list = tradeWords(), items = [...list, ...list].map(t => `<div class="track__item">${esc(t)}<i></i></div>`).join('');
  $('[data-track]').innerHTML = items;
  $('[data-track2]').innerHTML = items;
};
fillTrades();
document.addEventListener('wl:seg', fillTrades);

// Front page services: the first three and half of the next row, until "Vis flere" (lib.frontServices).
// The cut follows the layout (3, 2 or 1 per row) and the order (segment.js sorts the cards).
const fsv = $('[data-fsv]');
if (fsv) {
  const box = $('[data-fsv-box]', fsv), grid = $('.fsv__grid', fsv), more = $('[data-fsv-more]', fsv), label = $('[data-fsv-label]', fsv);
  let open = false;
  const cut = () => {
    const kids = [...grid.children];
    if (open || kids.length < 5) { kids.forEach(k => { k.inert = false; }); return; }
    const third = kids[2];
    let i = 3;
    while (i < kids.length && kids[i].offsetTop <= third.offsetTop + 2) i++;
    const half = kids[i];
    kids.forEach((k, n) => { k.inert = n >= i; });
    if (!half) { box.style.maxHeight = ''; fsv.classList.add('is-all'); return; }
    box.style.maxHeight = Math.round(half.offsetTop + half.offsetHeight * 0.5) + 'px';
    box.style.setProperty('--fsv-fade', Math.round(half.offsetHeight * 0.5 + 60) + 'px');
  };
  const setOpen = on => {
    open = on;
    fsv.classList.toggle('is-open', on);
    more.setAttribute('aria-expanded', String(on));
    label.textContent = on ? 'Vis færre' : 'Vis flere';
    if (on) {
      box.style.maxHeight = box.scrollHeight + 'px';
      [...grid.children].forEach(k => { k.inert = false; });
      setTimeout(() => { if (open) box.style.maxHeight = 'none'; }, motion ? 700 : 0);
    } else {
      box.style.maxHeight = box.scrollHeight + 'px';
      void box.offsetHeight;
      cut();
      const r = fsv.getBoundingClientRect();
      if (r.top < 0) scrollTo({ top: scrollY + r.top - 80, behavior: motion ? 'smooth' : 'auto' });
    }
  };
  more.addEventListener('click', () => setOpen(!open)); // analytics.js logs the click (data-event)
  fsv.classList.add('is-ready');
  cut();
  addEventListener('resize', () => { if (!open) cut(); }, { passive: true });
  document.addEventListener('wl:seg', () => { if (!open) cut(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!open) cut(); });
}

// Included list (service pages write their own list in the HTML)
const inclEl = $('[data-incl]');
if (inclEl && !inclEl.children.length) inclEl.innerHTML = included.map(([t, d]) => `
  <button type="button" class="incl__item" data-modal="inc-${esc(t)}">
    <span class="check" aria-hidden="true">✓</span>
    <span class="incl__txt"><b>${esc(t)}</b><span>${esc(d)}</span></span>
    <span class="incl__plus" aria-hidden="true">+</span>
  </button>`).join('');

// Add-on cards (the front page and service pages write their service cards in the HTML)
const htrack = $('[data-htrack]');
if (htrack && !htrack.children.length) htrack.innerHTML = addons.map((a, i) => `
  <div class="addon-slot">
    <div class="addon" data-tilt data-addon="${esc(a.t)}" data-value="${String(a.price).replace(/\D/g, '')}">
      <div class="glare" data-glare></div>
      <span class="addon__n">0${i + 1}</span>
      <div class="addon__head"><h3>${esc(a.t)}</h3><p>${esc(a.d)}</p></div>
      <div class="addon__price">${esc(a.price)}</div>
      <ul>${a.ex.map(x => `<li><span class="check" aria-hidden="true">✓</span>${esc(x)}</li>`).join('')}</ul>
      <div class="addon__actions">
        <button type="button" class="addon__toggle" data-toggle="${esc(a.t)}" data-burst aria-pressed="false">+ Tilføj</button>
        <button type="button" class="addon__more" data-modal="addon-${a.id}">Læs mere →</button>
      </div>
    </div>
  </div>`).join('');

// Review badges: only shown when a real score is filled in (data-rating, data-reviews, href)
$$('[data-review]').forEach(el => {
  const r = parseFloat(String(el.dataset.rating).replace(',', '.'));
  if (!(r > 0 && r <= 5)) return;
  const n = +el.dataset.reviews || 0;
  // No profile link yet: show the badge, but not as a link
  if (!el.getAttribute('href')) ['href', 'target', 'rel'].forEach(a => el.removeAttribute(a));
  $('[data-score]', el).textContent = r.toLocaleString('da-DK', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  $('[data-num]', el).textContent = n.toLocaleString('da-DK');
  $('[data-stars]', el).innerHTML = [0, 1, 2, 3, 4].map(i => `<i style="--f:${Math.round(Math.max(0, Math.min(1, r - i)) * 100)}%"></i>`).join('');
  el.setAttribute('aria-label', `${r.toLocaleString('da-DK')} ud af 5 stjerner, ${n} anmeldelser`);
  el.hidden = false;
  el.closest('[data-trust]').hidden = false;
  // Same badge floating in the hero on desktop
  const fl = $(`[data-float-review="${el.classList.contains('trust__item--google') ? 'google' : 'tp'}"]`);
  if (fl) { fl.append(el.cloneNode(true)); fl.hidden = false; }
  // Same badge under the logo on the intro curtain (not a link there; a click lifts the curtain)
  const lt = $('[data-loader-trust]');
  if (lt) {
    const c = el.cloneNode(true);
    ['href', 'target', 'rel', 'data-event'].forEach(a => c.removeAttribute(a));
    lt.append(c); lt.hidden = false;
  }
});

// FAQ (first one open, as in the design). Pages with their own questions write them in the HTML.
const faqEl = $('[data-faq]');
if (faqEl && !faqEl.children.length) faqEl.innerHTML = faqs.map(([q, a], i) => `
  <div class="faq__item${i === 0 ? ' is-open' : ''}" data-reveal="${i}">
    <button type="button" class="faq__q" aria-expanded="${i === 0}" aria-controls="faq-${i}">${esc(q)}<span class="faq__icon" aria-hidden="true">+</span></button>
    <div class="faq__a" id="faq-${i}"><div><p>${esc(a)}</p></div></div>
  </div>`).join('');

if (faqEl) faqEl.addEventListener('click', e => {
  const btn = e.target.closest('.faq__q'); if (!btn) return;
  const item = btn.parentElement, wasOpen = item.classList.contains('is-open');
  $$('.faq__item').forEach(it => { it.classList.remove('is-open'); $('.faq__q', it).setAttribute('aria-expanded', 'false'); });
  if (!wasOpen) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  track(wasOpen ? 'faq_close' : 'faq_open', { faq_question: btn.firstChild.textContent.trim().slice(0, 100), faq_index: $$('.faq__item').indexOf(item) + 1 });
});

// Odometer price
const odo = $('[data-odo]');
if (odo && motion) {
  const text = odo.textContent.trim();
  odo.setAttribute('aria-label', text);
  odo.innerHTML = text.split('').map((d, i) => /\d/.test(d)
    ? `<span class="odo__win" aria-hidden="true"><span class="odo__col" data-odo-col data-d="${d}" style="transition-delay:${(i * 0.12).toFixed(2)}s">${Array.from({ length: 30 }, (_, k) => `<span>${k % 10}</span>`).join('')}</span></span>`
    : `<span aria-hidden="true">${d}</span>`).join('');
}

/* ------------------------------------------------------------------ */
/* Add-ons + contact form                                               */
/* ------------------------------------------------------------------ */

const form = $('[data-form]'), thanks = $('[data-thanks]');
const kr = n => n.toLocaleString('da-DK') + ' kr.';

// What the form is about: the page's own service (data-base on the form, "Hjemmeside" when it is not
// set, empty on the front page) plus what was added. On /services/hjemmesider it is the chosen
// package, and the price calculator starts on the cheapest one.
const pakkeEl = $('[data-pakker]'), calcEl = $('[data-calc]');
state.pakke = pakkeEl || calcEl ? pakker[0].id : null;
const pakke = () => pakker.find(p => p.id === state.pakke);
const base = () => state.pakke ? pakke().t : form ? (form.dataset.base ?? 'Hjemmeside') : '';
const chosenNames = () => [base(), ...state.addons].filter(Boolean);
// Things sold by the hour (SEO): the calculator counts the hours a month chosen there; elsewhere
// they are shown with their hourly price
state.timer = SEO_TIMER.start;
const hours = () => calcEl ? state.timer : 0;
const timerTxt = h => `${h} ${h === 1 ? 'time' : 'timer'}/md.`;
const label = n => priser[n] && priser[n].time && hours() ? `${n} · ${timerTxt(hours())}` : n;
// Start price when nothing chosen has a known price (data-value on the form)
const fallbackValue = form && form.dataset.value !== undefined ? (+form.dataset.value || 0) : 2995;

// The price of a list of names (content.js → priser): one-off, a month, and the advertising
// channels, where the first costs KANAL.first and each extra KANAL.extra a month (Google Ads and Google
// Shopping Ads count as one, content.js)
const beregn = names => {
  const r = { once: 0, md: 0, kanaler: 0, fraOnce: false, fraMd: false, timepris: [] }, groups = [];
  names.forEach(n => {
    const p = priser[n]; if (!p || p.gratis) return;
    if (p.time) { if (hours()) r.md += p.time * hours(); else r.timepris.push([n, kr(p.time) + '/time']); return; }
    if (p.kanal) groups.push(p.kanal);
    r.once += p.once || 0; r.md += p.md || 0;
    if (p.fra && p.once) r.fraOnce = true;
    if (p.fra && p.md && !p.once) r.fraMd = true;
  });
  r.kanaler = new Set(groups).size;
  r.md += kanalPriser(groups).reduce((a, b) => a + b, 0);
  return r;
};
const priceText = (r, alone) => [r.once ? (r.fraOnce ? 'fra ' : '') + kr(r.once) : '', r.md ? (r.fraMd ? 'fra ' : '') + kr(r.md) + '/md.' : '',
  ...r.timepris.map(([n, t]) => alone ? t : `${n} ${t}`)].filter(Boolean).join(' + ');
// One line per thing chosen; channels in the order they were picked (first full price, then extra)
const priceLines = names => {
  const groups = [];
  return names.map(n => {
    const p = priser[n]; if (!p) return [n, 'Pris efter en snak'];
    if (p.gratis) return [n, 'Gratis'];
    if (p.time) return hours() ? [`${n} · ${timerTxt(hours())}`, kr(p.time * hours()) + '/md.'] : [n, kr(p.time) + '/time'];
    if (p.kanal) { groups.push(p.kanal); const v = kanalPriser(groups).slice(-1)[0]; return [n, v ? kr(v) + '/md.' : 'Uden ekstra pris']; }
    return [n, (p.fra ? 'fra ' : '') + [p.once ? kr(p.once) : '', p.md ? kr(p.md) + '/md.' : ''].filter(Boolean).join(' + ')];
  });
};

// Website packages as cards under the price
if (pakkeEl) pakkeEl.innerHTML = pakker.map((p, i) => `
  <div class="addon pakke" data-tilt data-pakke-card="${p.id}" data-reveal="${i}">
    <div class="glare" data-glare></div>
    <span class="addon__n">0${i + 1}</span>
    <div class="addon__head"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></div>
    <div class="addon__price">${kr(p.price)}</div>
    <ul>${p.ex.map(x => `<li><span class="check" aria-hidden="true">✓</span>${esc(x)}</li>`).join('')}</ul>
    <div class="addon__actions"><button type="button" class="addon__toggle" data-pakke="${p.id}" data-burst aria-pressed="false">Vælg ${esc(p.t.split(' ')[0])}</button></div>
  </div>`).join('');

// Price calculator: package, advertising channels and add-ons, with the total right away
const CALC = { kanaler: ['Google Ads', 'Meta Ads', 'Google Shopping Ads'], tilvalg: ['SEO', 'Automations', 'Interne systemer'] };
if (calcEl) {
  const opt = (attr, val, t) => `<button type="button" class="calc__opt" ${attr}="${esc(val)}" aria-pressed="false"><b>${esc(t)}</b><span data-calc-p></span></button>`;
  calcEl.innerHTML = `
    <div class="calc__opts">
      <div class="calc__group"><span class="calc__lbl">1 · Pakke</span>
        <div class="calc__row">${pakker.map(p => opt('data-pakke', p.id, p.t)).join('')}</div></div>
      <div class="calc__group"><span class="calc__lbl">2 · Annoncering pr. måned</span>
        <div class="calc__row">${CALC.kanaler.map(n => opt('data-toggle', n, n)).join('')}</div>
        <p class="calc__hint" data-calc-hint></p></div>
      <div class="calc__group"><span class="calc__lbl">3 · Tilvalg</span>
        <div class="calc__row">${CALC.tilvalg.map(n => opt('data-toggle', n, n)).join('')}</div>
        <div class="calc__timer" data-calc-timer hidden>
          <span>SEO-timer om måneden</span>
          <span class="calc__step"><button type="button" data-timer="-1" aria-label="Færre timer">−</button><b data-timer-val aria-live="polite">${SEO_TIMER.start}</b><button type="button" data-timer="1" aria-label="Flere timer">+</button></span>
          <span class="calc__timer-p" data-timer-p></span>
        </div></div>
    </div>
    <div class="spot calc__sum" data-spot>
      <span class="kicker">Din pris</span>
      <div class="calc__lines" data-calc-lines></div>
      <div class="calc__tot"><span>Engangsbeløb</span><b data-calc-once>${kr(pakker[0].price)}</b></div>
      <div class="calc__tot calc__tot--md"><span>Pr. måned</span><b data-calc-md>0 kr.</b></div>
      <p class="calc__note">Alle priser er ekskl. moms. Hosting og domæne koster typisk 50–100 kr. om måneden. Annoncebudgettet betaler du direkte til Google eller Meta.</p>
      <button type="button" class="btn btn--accent" data-calc-go data-magnet data-burst>Få et tilbud på det her →</button>
    </div>`;
  calcEl.addEventListener('click', e => {
    const b = e.target.closest('[data-timer]'); if (!b) return;
    const next = clamp(state.timer + +b.dataset.timer, SEO_TIMER.min, SEO_TIMER.max);
    if (next === state.timer) return;
    state.timer = next; syncAddons();
    track('calc_change', { field: 'seo_timer', value: state.timer });
  });
  $('[data-calc-go]', calcEl).addEventListener('click', () => {
    const r = beregn(chosenNames());
    track('calc_cta', { package: state.pakke, addons_total: state.addons.length, value: r.once + r.md, currency: 'DKK' });
    scrollToId('kontakt');
  });
}
// Numbers in the calculator roll to their new value
const rollTo = (el, to, suffix = '') => {
  if (!el) return;
  const from = +el.dataset.n || 0; el.dataset.n = to;
  if (!motion || from === to) { el.textContent = kr(to) + suffix; return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 600); el.textContent = kr(Math.round(from + (to - from) * ease(k))) + suffix; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const syncCalc = () => {
  if (!calcEl) return;
  const names = chosenNames(), r = beregn(names), on = new Set(names);
  // Channels counted as the visitor pays for them: Google Ads and Google Shopping Ads together are one
  const groups = state.addons.filter(n => priser[n] && priser[n].kanal).map(n => priser[n].kanal), kanaler = new Set(groups).size;
  const saved = (KANAL.first - KANAL.extra) * Math.max(0, kanaler - 1);
  $$('.calc__opt', calcEl).forEach(b => {
    const id = b.dataset.pakke, n = b.dataset.toggle, sel = id ? id === state.pakke : on.has(n);
    b.classList.toggle('is-on', sel); b.setAttribute('aria-pressed', String(sel));
    const p = id ? { once: pakker.find(x => x.id === id).price } : priser[n];
    let txt = p.time ? kr(p.time) + '/time' : (p.fra ? 'fra ' : '') + [p.once ? kr(p.once) : '', p.md ? kr(p.md) + '/md.' : ''].filter(Boolean).join(' + ');
    if (p.kanal) { const plus = kanalPlus(groups, p.kanal); txt = sel ? priceLines(names).find(l => l[0] === n)[1] : plus ? (kanaler ? '+' : '') + kr(plus) + '/md.' : 'Uden ekstra pris'; }
    $('[data-calc-p]', b).textContent = txt;
  });
  const timer = $('[data-calc-timer]', calcEl);
  timer.hidden = !on.has('SEO');
  $('[data-timer-val]', timer).textContent = state.timer;
  $('[data-timer-p]', timer).textContent = `${state.timer} × ${kr(priser.SEO.time)} = ${kr(priser.SEO.time * state.timer)}/md.`;
  $('[data-calc-lines]', calcEl).innerHTML = priceLines(names).map(([t, v]) => `<div class="calc__line"><span>${esc(t)}</span><span>${esc(v)}</span></div>`).join('');
  $('[data-calc-hint]', calcEl).innerHTML = kanaler === 0 ? `Første kanal ${kr(KANAL.first)}/md. Hver ekstra kanal kun ${kr(KANAL.extra)}/md. Google Ads og Google Shopping tæller som én.`
    : !saved ? `Tag en kanal mere for kun <b>${kr(KANAL.extra)}/md.</b>`
    : `Du sparer <b>${kr(saved)}/md.</b> ved at samle ${kanaler} kanaler hos os.`;
  rollTo($('[data-calc-once]', calcEl), r.once);
  rollTo($('[data-calc-md]', calcEl), r.md);
  $('[data-calc-once]', calcEl).dataset.fra = r.fraOnce ? '1' : '';
  $('[data-calc-md]', calcEl).dataset.fra = r.fraMd ? '1' : '';
};

const syncAddons = () => {
  $$('[data-addon]').forEach(card => {
    const on = state.addons.includes(card.dataset.addon);
    card.classList.toggle('is-added', on);
    const b = $('[data-toggle]', card);
    b.textContent = on ? '✓ Tilføjet' : '+ Tilføj';
    b.setAttribute('aria-pressed', String(on));
  });
  $$('[data-pakke-card]').forEach(card => {
    const on = card.dataset.pakkeCard === state.pakke, b = $('[data-pakke]', card);
    card.classList.toggle('is-added', on);
    b.textContent = on ? '✓ Valgt' : 'Vælg ' + pakker.find(p => p.id === card.dataset.pakkeCard).t.split(' ')[0];
    b.setAttribute('aria-pressed', String(on));
  });
  syncCalc();
  if (!form) return;
  const names = chosenNames(), chosen = names.map(label).join(' + '), pt = priceText(beregn(names), names.length === 1);
  $('[data-chosen]').hidden = !state.pakke && state.addons.length === 0;
  $('[data-chosen-val]').textContent = chosen + (pt ? ` · ${pt}` : '');
  $('[data-chosen-input]').value = (chosen || 'Generel henvendelse') + (pt ? ` (${pt}, ekskl. moms)` : '');
  // Changing the selection re-opens the form, like the design
  form.hidden = false; thanks.hidden = true;
};
const toggleAddon = (t, source = 'kort') => { const on = !state.addons.includes(t); state.addons = on ? [...state.addons, t] : state.addons.filter(x => x !== t); syncAddons(); track(on ? 'addon_add' : 'addon_remove', { addon: t, addons_total: state.addons.length, source }); };
const choosePakke = (id, source = 'kort') => { if (id === state.pakke || !pakker.some(p => p.id === id)) return; state.pakke = id; syncAddons(); track('package_select', { package: id, source }); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-toggle], [data-pakke]'); if (!b) return;
  const source = b.closest('[data-calc]') ? 'beregner' : 'kort';
  if (b.dataset.pakke) choosePakke(b.dataset.pakke, source); else toggleAddon(b.dataset.toggle, source);
});
syncAddons();

// Which add-on cards were actually seen (swiped to on phones, scrolled past on computers)
if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    track('addon_view', { addon: e.target.dataset.addon, addon_index: $$('[data-addon]').indexOf(e.target) + 1 });
  }), { threshold: 0.6 });
  $$('[data-addon]').forEach(c => seen.observe(c));
  // The price: seen when the big number is on screen
  const priceSeen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { priceSeen.disconnect(); track('price_view', { seconds: Math.round(performance.now() / 1000) }); } }, { threshold: 0.6 });
  if (odo) priceSeen.observe(odo);
}

// The page a form is on, as the end of its thank-you address: / → forside, /services/meta-ads → meta-ads,
// /viden/historien-om-google-css → historien-om-google-css
const takSide = () => {
  const p = location.pathname.replace(/\/+$/, '').toLowerCase();
  if (!p) return 'forside';
  const m = p.match(/^\/(?:services|viden)\/([a-z0-9-]{1,40})$/) || p.match(/^\/([a-z0-9-]{1,40})$/);
  return m ? m[1] : 'andet';
};

if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('[data-form-error]');
  err.hidden = true;
  if (!form.reportValidity()) return;
  const btn = $('.form__submit', form);
  btn.disabled = true;
  try {
    // For Meta: the start price of what was chosen (monthly add-ons count one month), and an
    // event id shared with /api/contact, which sends the same Lead with the e-mail hashed
    const chosen = $('[data-chosen-input]').value || base() || 'Generel henvendelse';
    const r = beregn(chosenNames()), value = r.once + r.md || fallbackValue;
    const meta = metaLeadFields();
    const side = takSide();
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), ...meta, meta_value: value, side, side_url: location.pathname }) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json().catch(() => ({}));
    $('[data-thanks-mail]').hidden = !data.kvittering;
    // The lead is counted on /tak/<side> (assets/js/show/tak.js), so every lead has an address that says
    // which page it came from. Without sessionStorage it is counted here instead, before the visitor goes.
    const lead = { side, selected: chosen, value, addons: state.addons.length, receipt: !!data.kvittering, id: meta.meta_event_id || '', t: Date.now() };
    let handed = false;
    try { sessionStorage.setItem('wl-lead', JSON.stringify(lead)); handed = !!sessionStorage.getItem('wl-lead'); } catch (x) { /* blocked storage */ }
    if (handed) leadDone();
    else {
      track('generate_lead', { selected: chosen, form_name: 'kontakt', form_page: side, addons_total: state.addons.length, value, currency: 'DKK', receipt: data.kvittering ? 'ja' : 'nej' });
      metaTrack('Lead', { content_name: chosen, value, currency: 'DKK' }, { id: meta.meta_event_id, mirror: false });
    }
    form.reset(); syncAddons();
    form.hidden = true; thanks.hidden = false;
    location.assign('/tak/' + side);
  } catch (x) {
    track('form_error', { form_name: 'kontakt', error_message: String(x.message || x).slice(0, 100) });
    err.innerHTML = 'Beskeden kunne ikke sendes. Skriv til <a href="mailto:hej@webleads.dk" style="color:#fff;text-decoration:underline">hej@webleads.dk</a>.';
    err.hidden = false;
  } finally { btn.disabled = false; }
});

/* ------------------------------------------------------------------ */
/* Pop-ups                                                              */
/* ------------------------------------------------------------------ */

const L = arr => arr.map(x => Array.isArray(x) ? { t: x[0], d: x[1] } : { t: x, d: '' });

function modalData(key) {
  const base = { w: 760, band: true, ph: false, stat: null, price: null, list: [], steps: [], sec: 'Luk', secondary: 'close', cta: 'Kontakt os', primary: 'contact', pBg: '#e0552b', color: '#111', fg: '#fff', glyph: '', kicker: '', title: '', lead: '' };
  const i = key.indexOf('-'), type = i < 0 ? key : key.slice(0, i), id = i < 0 ? '' : key.slice(i + 1);
  if (type === 'cmp') {
    const C = comparisons[+id]; if (!C) return null;
    return { ...base, kicker: 'Før og efter', title: C.t, lead: C.lead, stat: { b: C.b, a: C.a }, glyph: C.a, color: '#2f9e5b', list: L(C.l), cta: 'Få en hjemmeside som den' };
  }
  if (type === 'inc') {
    const x = included.find(r => r[0] === id); if (!x) return null;
    return { ...base, kicker: 'Med i prisen', title: id, lead: x[1], glyph: '✓', color: '#111', list: L(x[2]), cta: 'Kom i gang' };
  }
  if (type === 'addon') {
    const idx = addons.findIndex(a => a.id === id), A = addons[idx], t = addonPages[id]; if (!A || !t) return null;
    const on = state.addons.includes(A.t);
    return { ...base, w: 900, kicker: 'Tilvalg · ' + t.label, title: t.h1, lead: t.intro, glyph: '0' + (idx + 1), color: A.band[0], fg: A.band[1], price: { p: t.price, n: t.priceNote }, list: L(t.items), steps: t.steps.map(([tt, d], k) => ({ n: String(k + 1), t: tt, d })), cta: on ? '✓ Tilføjet til din pakke' : '+ Tilføj til min pakke', primary: 'toggle:' + A.t, pBg: on ? '#2f9e5b' : '#e0552b', sec: 'Kontakt os', secondary: 'contact' };
  }
  if (type === 'ball') {
    const x = ballInfo[id]; if (!x) return null;
    const c = bandPalette[Math.max(0, balls.indexOf(id)) % bandPalette.length], rel = x[1];
    return { ...base, kicker: 'Alt under ét tag', title: id, lead: x[0], glyph: id, color: c[0], fg: c[1], sec: rel ? (rel === 'pris' ? 'Se prisen' : 'Læs mere') : null, secondary: rel === 'pris' || String(rel).startsWith('link:') ? rel : 'open:' + rel };
  }
  if (type === 'team') {
    const T = team[+id]; if (!T) return null;
    return { ...base, band: false, ph: true, glyph: T.g, kicker: T.a, title: T.n, lead: T.lead, list: L(T.l), cta: 'Book et møde med ' + T.n };
  }
  return null;
}

const mRoot = $('[data-modal-root]'), mBox = $('[data-modal-box]'), mScroll = $('[data-modal-scroll]');
let mKey = null, mReturn = null, mOpened = 0;

function renderModal(keepScroll) {
  const m = modalData(mKey); if (!m) return closeModal();
  const top = keepScroll ? mScroll.scrollTop : 0;
  mBox.style.maxWidth = m.w + 'px';
  mScroll.innerHTML = `
    ${m.band ? `<div class="m-band" style="background:${m.color};color:${m.fg}"><span class="m-band__glyph" aria-hidden="true">${esc(m.glyph)}</span><span class="m-band__kicker">${esc(m.kicker)}</span></div>` : ''}
    ${m.ph ? `<div class="m-ph"><div class="ph"><span class="ph__glyph">${esc(m.glyph)}</span><span class="ph__tag">Kommer snart</span></div></div>` : ''}
    <div class="m-body">
      ${m.band ? '' : `<span class="m-kicker">${esc(m.kicker)}</span>`}
      <h2 class="m-title" id="m-title">${esc(m.title)}</h2>
      <p class="m-lead">${esc(m.lead)}</p>
      ${m.stat ? `<div class="m-stat"><div class="m-stat__col"><span class="m-stat__lbl">Typisk før</span><span class="m-stat__b">${esc(m.stat.b)}</span></div><span class="m-stat__arrow" aria-hidden="true">→</span><div class="m-stat__col"><span class="m-stat__lbl">Med Webleads</span><span class="m-stat__a">${esc(m.stat.a)}</span></div></div>` : ''}
      ${m.price ? `<div class="m-price"><b>${esc(m.price.p)}</b><span>${esc(m.price.n)}</span></div>` : ''}
      ${m.list.length ? `<div class="m-list">${m.list.map(it => `<div class="m-list__item"><span class="check" aria-hidden="true">✓</span><div class="m-list__txt"><b>${esc(it.t)}</b>${it.d ? `<span>${esc(it.d)}</span>` : ''}</div></div>`).join('')}</div>` : ''}
      ${m.steps.length ? `<div class="m-steps"><span class="m-steps__lbl">Sådan foregår det</span><div class="m-steps__grid">${m.steps.map(st => `<div class="m-step"><span class="m-step__n">${st.n}</span><b>${esc(st.t)}</b><span>${esc(st.d)}</span></div>`).join('')}</div></div>` : ''}
      <div class="m-actions">
        <button type="button" class="m-primary" data-act="${esc(m.primary)}" data-burst style="background:${m.pBg}">${esc(m.cta)}</button>
        ${m.sec ? `<button type="button" class="m-secondary" data-act="${esc(m.secondary)}">${esc(m.sec)}</button>` : ''}
      </div>
    </div>`;
  mScroll.scrollTop = top;
}

function openModal(key) {
  const m = modalData(key);
  if (!m) return;
  if (!mKey) mReturn = document.activeElement;
  track('popup_open', { popup: key, popup_type: key.split('-')[0], popup_name: m.title.slice(0, 100), source: mKey ? 'popup' : 'side' });
  mKey = key; mOpened = performance.now();
  document.documentElement.style.overflow = 'hidden';
  mRoot.hidden = false;
  renderModal(false);
  $('[data-modal-close]').focus({ preventScroll: true });
}

function closeModal(how = 'luk') {
  if (mKey) track('popup_close', { popup: mKey, popup_type: mKey.split('-')[0], action: how, seconds: Math.round((performance.now() - mOpened) / 1000) });
  mKey = null;
  mRoot.hidden = true;
  document.documentElement.style.overflow = '';
  if (mReturn && mReturn.focus) mReturn.focus({ preventScroll: true });
}

function scrollToId(id) {
  const k = document.getElementById(id);
  if (k) setTimeout(() => window.scrollTo({ top: k.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }), 40);
}

function act(a) {
  if (mKey) track('popup_action', { popup: mKey, popup_type: mKey.split('-')[0], action: (a || 'close').split(':')[0] });
  if (!a || a === 'close') return closeModal('luk-knap');
  // The price lives on /services/hjemmesider; pages without it go there
  if (a === 'pris' && !document.getElementById('pris')) { closeModal('til-pris'); location.href = '/services/hjemmesider#pris'; return; }
  if (a === 'contact' || a === 'pris') { closeModal(a === 'pris' ? 'til-pris' : 'til-kontakt'); return scrollToId(a === 'pris' ? 'pris' : 'kontakt'); }
  if (a.startsWith('link:')) { closeModal('til-side'); location.href = a.slice(5); return; }
  if (a.startsWith('toggle:')) { toggleAddon(a.slice(7), 'popup'); return renderModal(true); }
  if (a.startsWith('open:')) openModal(a.slice(5));
}

document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-modal]');
  if (el && !el.closest('[data-modal-root]')) { e.preventDefault(); openModal(el.dataset.modal); }
});
mRoot.addEventListener('click', e => {
  if (e.target === mRoot) return closeModal('baggrund');
  if (e.target.closest('[data-modal-close]')) return closeModal('kryds');
  const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act);
});
document.addEventListener('keydown', e => {
  if (!mKey) return;
  if (e.key === 'Escape') return closeModal('escape');
  if (e.key === 'Tab') { // keep focus inside the pop-up
    const f = $$('button, a[href], input, textarea', mBox).filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ------------------------------------------------------------------ */
/* Layout helpers that run regardless of motion                         */
/* ------------------------------------------------------------------ */

// Scale the "Sådan virker det" block down on short screens so nothing is cut off
// (the room under the menu is padding on the pinned frame, so it is never scaled away)
const fitEl = $('[data-fit]');
if (fitEl) {
  const fitTop = fitEl.parentElement;
  const fitNow = () => { fitEl.style.transform = ''; if (!motion) return; const s = Math.min(1, (innerHeight - parseFloat(getComputedStyle(fitTop).paddingTop)) / fitEl.scrollHeight); fitEl.style.transform = s < 1 ? `scale(${s})` : ''; };
  fitNow();
  addEventListener('resize', fitNow); addEventListener('load', fitNow);
  new ResizeObserver(fitNow).observe(fitEl);
  if (document.fonts) document.fonts.ready.then(fitNow);
}

// The demo renders at 1280px (390px on phones) and is scaled into the browser frame
const isPhone = () => innerWidth < 700;
const shot = $('[data-shot]'), demo = $('[data-demo]');
let lastW = 0;
const sizeFrame = force => { if (!shot || !shot.clientWidth) return; if (!force && shot.clientWidth === lastW) return; lastW = shot.clientWidth; const base = isPhone() ? 390 : 1280; demo.style.width = base + 'px'; const s = shot.clientWidth / base; demo.style.height = (shot.clientHeight / s) + 'px'; demo.style.transform = `scale(${s})`; };
if (shot) {
  sizeFrame(true);
  addEventListener('resize', () => sizeFrame(true));
  new ResizeObserver(() => sizeFrame(false)).observe(shot);
}

// "Prøv med din egen virksomhed": the visitor's trade, town and company name go into the
// example site, the address bar and the search in step 04–05, and on into "Bestil" from the
// button in step 05. Nothing leaves the browser; analytics only hears which field was used.
const egen = (() => {
  const KEY = 'wl-egen', DEF = { fag: 'Tømrer', by: 'København', navn: 'Nordvik' };
  const box = $('[data-egen-box]'), f = Object.fromEntries($$('[data-egen]').map(i => [i.dataset.egen, i]));
  if (!box) return null;
  const ALIAS = { massage: 'klinik', klinik: 'klinik', fysioterapi: 'fysioterapeut', fysio: 'fysioterapeut', 'el-installatør': 'elektriker', elinstallatør: 'elektriker', blikkenslager: 'vvs', rengøringsfirma: 'rengoering', pt: 'personlig-traener', træner: 'personlig-traener', bogholder: 'revisor' };
  $('[data-egen-fag]').innerHTML = FAG.filter(([id]) => id !== 'generisk').map(([, l]) => `<option value="${esc(l)}"></option>`).join('');
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (v) Object.keys(f).forEach(k => { if (typeof v[k] === 'string') f[k].value = v[k].slice(0, 60); }); } catch (x) { /* fine */ }

  const cap = t => t.charAt(0).toLocaleUpperCase('da-DK') + t.slice(1);
  // "på Frederiksberg", "på Bornholm", but "i Aarhus" (the same list as in demo/demo.js)
  const PAA = new Set(['frederiksberg', 'amager', 'nørrebro', 'østerbro', 'vesterbro', 'christianshavn', 'islands brygge', 'bornholm', 'fanø', 'mors', 'als', 'ærø', 'samsø', 'langeland', 'lolland', 'falster', 'møn', 'fyn', 'sjælland', 'djursland', 'læsø', 'anholt', 'tåsinge', 'thurø', 'rømø', 'femø', 'fejø', 'orø', 'omø', 'fur', 'venø', 'endelave', 'tunø', 'manø', 'mandø']);
  const i = by => (PAA.has(by.toLocaleLowerCase('da-DK').trim().replace(/\s+(c|k|n|s|v|ø|nv|nø|sv|sø)$/, '')) ? 'på' : 'i');
  const clean = k => f[k].value.replace(/\s+/g, ' ').trim();
  // The trade as Bestil knows it: one of its templates, else "Andet" with the typed trade
  const fagId = t => { const l = t.toLocaleLowerCase('da-DK'); const row = FAG.find(([id, lab]) => id !== 'generisk' && (lab.toLocaleLowerCase('da-DK') === l || id === l)); return row ? row[0] : ALIAS[l] || (t ? 'generisk' : ''); };
  // "Jensen & Søn ApS" → jensen-og-soen.dk
  const domain = n => {
    let d = n.toLocaleLowerCase('da-DK').replace(/\s+(aps|a\/s|ivs|i\/s|k\/s|p\/s|amba|smba)\.?$/i, '').replace(/&/g, ' og ')
      .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (d.length > 30) d = d.slice(0, 30).replace(/-[^-]*$/, '') || d.slice(0, 30);
    return (d || 'nordvik') + '.dk';
  };
  const values = () => {
    const raw = { fag: clean('fag'), by: clean('by'), navn: clean('navn') };
    const fag = cap(raw.fag || DEF.fag), by = cap(raw.by || DEF.by), navn = raw.navn || DEF.navn;
    // What people actually type: "massage", not "klinik og massage"
    const term = (fagId(fag) === 'klinik' ? 'massage' : fag).toLocaleLowerCase('da-DK');
    return { raw, fag, by, navn, domain: domain(navn), q: `${term} ${by.toLocaleLowerCase('da-DK')}`, egen: !!(raw.fag || raw.by || raw.navn) };
  };
  const put = (sel, text) => $$(sel).forEach(el => { el.textContent = text; });
  const apply = () => {
    const v = values();
    $('[data-url]').dataset.full = v.domain;
    if (!motion) $('[data-url]').textContent = v.domain;
    put('[data-egen-q]', v.q); put('[data-serp-navn]', v.navn); put('[data-serp-domain]', v.domain);
    put('[data-serp-ini]', v.navn.charAt(0).toLocaleUpperCase('da-DK'));
    put('[data-serp-title]', `${v.fag} ${i(v.by)} ${v.by} | ${v.navn}`); put('[data-serp-sted]', `${v.fag} ${i(v.by)} ${v.by}`);
    $('[data-demo]').title = `Eksempel på en hjemmeside: ${v.navn}`;
    box.classList.toggle('is-filled', v.egen);
    // The example page becomes their local business and answers with the districts around the town,
    // which the search uses: where the customer searches from, the address and the areas in the result
    const my = ++seq;
    let lokal = null;
    try { lokal = demo.contentWindow.__set({ navn: v.navn, fag: v.fag, fagId: fagId(v.fag), by: v.by, domain: v.domain, egen: v.egen }); } catch (x) { /* the example page is still loading */ }
    Promise.resolve(lokal).then(l => { if (my === seq) near(v, l); }, () => {});
    return v;
  };
  let seq = 0;
  const near = (v, l) => {
    const a = (l && l.areas) || [];
    put('[data-egen-sted]', a[0] ? ` ${i(a[0])} ${a[0]}` : '');
    put('[data-serp-adr]', (l && l.adr) || v.by);
    put('[data-serp-snip]', `${v.fag} ${i(v.by)} ${v.by} og omegn${a.length > 2 ? `, bl.a. ${a[0]}, ${a[1]} og ${a[2]}` : ''}. Ring eller skriv direkte til ${v.navn}.`);
  };
  let tm = 0;
  box.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { apply(); try { sessionStorage.setItem(KEY, JSON.stringify(values().raw)); } catch (x) { /* fine */ } }, 120); });
  // Which fields people use (once each), and the trade as one of our ids; never the typed text
  const told = new Set();
  box.addEventListener('change', e => {
    const k = e.target.dataset.egen; if (!k || told.has(k) || !clean(k)) return;
    told.add(k);
    const id = fagId(clean('fag'));
    track('demo_personalize', { field_name: { fag: 'branche', by: 'by', navn: 'firmanavn' }[k], fag: id === 'generisk' ? 'andet' : id || 'ikke-valgt' });
  });
  // Enter moves on to the next field, and closes the keyboard after the last one
  box.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.dataset.egen) return;
    e.preventDefault();
    const order = ['fag', 'by', 'navn'], next = f[order[order.indexOf(e.target.dataset.egen) + 1]];
    if (next) next.focus(); else e.target.blur();
  });
  demo.addEventListener('load', apply);
  apply();
  // Step 05: Bestil opens with the trade, name and town already filled in
  $('[data-egen-cta]').addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    const v = values(), b = fagId(v.raw.fag);
    openBestil({ from: 'saadan', svar: v.egen ? { b, f: b === 'generisk' ? v.raw.fag : '', n: v.raw.navn, by: v.raw.by ? cap(v.raw.by) : '' } : null });
  });
  return { values };
})();

// Nav background, progress bar and to-top button
const nav = $('[data-nav]'), bar = $('[data-bar]'), totop = $('[data-totop]'), totopRing = $('[data-totop-ring]');
const onScroll = () => {
  const sy = scrollY, vh = innerHeight, dh = document.documentElement.scrollHeight - vh, k = dh > 0 ? sy / dh : 0;
  nav.classList.toggle('is-scrolled', sy > 30);
  bar.style.transform = `scaleX(${k})`;
  const show = sy > vh * 0.9;
  totop.style.opacity = show ? 1 : 0; totop.style.transform = show ? 'scale(1)' : 'scale(0.6)'; totop.style.pointerEvents = show ? 'auto' : 'none';
  totopRing.style.strokeDashoffset = 169.6 * (1 - k);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Contact button: phones get a pre-filled text message, everything else a pre-filled e-mail
{
  const ping = $('[data-ping]');
  if (ping) {
    const { phone, email, msg } = ping.dataset;
    // A touch screen whose short side is phone-sized (tablets get the e-mail button)
    const sms = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700;
    if (sms) {
      // iOS reads the body after "&", Android after "?"
      const sep = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
      ping.href = `sms:${phone}${sep}body=${encodeURIComponent(msg)}`;
      ping.classList.add('is-sms');
      $('[data-ping-label]', ping).textContent = 'Sms os';
      ping.setAttribute('aria-label', 'Send os en sms');
      ping.dataset.event = 'Flydende knap: SMS';
    } else {
      ping.href = `mailto:${email}?subject=${encodeURIComponent(ping.dataset.subject || 'Møde om hjemmeside')}&body=${encodeURIComponent(msg)}`;
      $('[data-ping-label]', ping).textContent = 'Skriv til os';
      ping.setAttribute('aria-label', 'Send os en e-mail');
      ping.dataset.event = 'Flydende knap: Mail';
    }
    setTimeout(() => ping.classList.add('is-in'), 1800);
    // On phones it waits until the visitor scrolls, so it does not cover the top of the page
    const small = matchMedia('(max-width: 699px)');
    const away = () => ping.classList.toggle('is-away', small.matches && scrollY < innerHeight * 0.35);
    addEventListener('scroll', away, { passive: true }); addEventListener('resize', away); away();
  }
}

// Before/after slider
const ba = $('[data-ba]'), baNew = $('[data-ba-new]'), baH = $('[data-ba-h]'), baKnob = $('[data-ba-knob]');
const baOld = $$('[data-ba-old]'), baNewV = $$('[data-ba-newv]'), baGo = $$('[data-ba-go]');
let baPos = 50, baTouched = false, baTarget = null;
const baSet = v => {
  if (!ba) return;
  baPos = clamp(v, 0, 100);
  baNew.style.clipPath = `inset(0 0 0 ${baPos}%)`; baH.style.left = baPos + '%';
  const pn = 1 - baPos / 100;
  baNewV.forEach(e => { e.style.opacity = 0.35 + 0.65 * pn; e.style.transform = `scale(${0.92 + 0.12 * pn})`; });
  baOld.forEach(e => { e.style.opacity = 0.35 + 0.65 * (1 - pn); });
  baGo.forEach(b => b.classList.toggle('is-on', Math.abs(+b.dataset.baGo - baPos) < 8));
};
baGo.forEach(b => b.addEventListener('click', () => { baTouched = true; if (motion) baTarget = +b.dataset.baGo; else baSet(+b.dataset.baGo); track('ba_mode', { mode: { 100: 'foer', 50: 'begge', 0: 'efter' }[b.dataset.baGo] }); }));
if (ba) {
  let drag = false, drags = 0;
  const fromEv = e => { const r = ba.getBoundingClientRect(); baSet((e.clientX - r.left) / r.width * 100); };
  ba.addEventListener('pointerdown', e => { drag = true; baTouched = true; baTarget = null; baKnob.classList.add('is-drag'); try { ba.setPointerCapture(e.pointerId); } catch (x) {} fromEv(e); });
  ba.addEventListener('pointermove', e => { if (drag || (motion && e.pointerType === 'mouse')) { baTouched = true; baTarget = null; fromEv(e); } });
  // Where the slider was left: 0 shows only the new page, 100 only the old one
  const up = () => { if (drag && drags++ < 5) track('ba_drag', { position: Math.round(baPos / 10) * 10 }); drag = false; baKnob.classList.remove('is-drag'); };
  ba.addEventListener('pointerup', up); ba.addEventListener('pointercancel', up);
}
baSet(50);

const pit = $('[data-pit]');

// Explainer video (switched on in index.html once the file is in place): plays on click only, so
// nothing is downloaded before that. Start, 25/50/75 % and the end go to analytics.
{
  const sec = $('[data-vid]');
  if (sec && !sec.hidden) {
    const box = $('.vid', sec), v = $('[data-vid-video]', sec), play = $('[data-vid-play]', sec), marks = [25, 50, 75];
    const tid = $('[data-vid-tid]', sec);
    v.poster = v.dataset.poster; $$('[data-src]', v).forEach(s => { s.src = s.dataset.src; });
    if (sec.dataset.varighed) tid.textContent = ` · ${sec.dataset.varighed}`;
    play.setAttribute('aria-label', `Afspil videoen${sec.dataset.varighed ? ` (${sec.dataset.varighed})` : ''}`);
    const info = pct => ({ video_title: v.title || 'Explainer', video_provider: 'webleads', video_duration: Math.round(v.duration || 0), video_current_time: Math.round(v.currentTime), video_percent: pct });
    let started = false, done = false;
    play.addEventListener('click', () => { play.hidden = true; box.classList.add('is-playing'); v.controls = true; v.load(); v.play().catch(() => {}); });
    v.addEventListener('playing', () => { if (!started) { started = true; track('video_start', info(0)); } });
    v.addEventListener('timeupdate', () => { if (!v.duration) return; const pct = v.currentTime / v.duration * 100; while (marks.length && pct >= marks[0]) track('video_progress', info(marks.shift())); });
    v.addEventListener('ended', () => { if (!done) { done = true; track('video_complete', info(100)); } });
    v.addEventListener('error', () => { play.hidden = false; box.classList.remove('is-playing'); }, true);
  }
}

/* ------------------------------------------------------------------ */
/* Reduced motion: everything is shown, nothing animates                 */
/* ------------------------------------------------------------------ */

if (!motion) {
  const url = $('[data-url]'), st = $('[data-status]');
  if (url) url.textContent = url.dataset.full;
  if (st) { st.textContent = '● Live'; st.classList.add('is-live'); }
  if (pit) pit.classList.add('pit--static');
  if (pit) pit.innerHTML = balls.map((lab, i) => { const [bg, fg] = palette[i % palette.length]; return `<button type="button" class="ball" data-modal="ball-${esc(lab)}" style="width:120px;height:120px;font-size:16px;background:${bg};color:${fg};border:${bg === '#fff' ? '1.5px solid #111' : 'none'}">${esc(lab)}</button>`; }).join('');
  if ($('[data-shake]')) $('[data-shake]').hidden = true;
  if ($('[data-loader]')) $('[data-loader]').remove();
} else {
  runEffects();
}

/* ------------------------------------------------------------------ */
/* Effects                                                              */
/* ------------------------------------------------------------------ */

function runEffects() {
  // Intro curtain: only on the front page, and only when the visit starts there
  // (the class is set in <head> before first paint, so the curtain never flashes)
  const Ld = $('[data-loader]'), intro = !!Ld && !document.documentElement.classList.contains('intro-seen');
  const D = intro ? 1.5 : 0.1; // seconds the hero waits before it animates in
  if (Ld && !intro) Ld.remove();
  try { sessionStorage.setItem('wl-intro', '1'); } catch (x) { /* fine */ }
  if (intro) {
    const lc = $('[data-lc]'), t0 = performance.now();
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.loader__word span', Ld).forEach(s => s.style.transform = 'none')));
    let lifted = false;
    const lift = () => { if (lifted) return; lifted = true; Ld.style.clipPath = 'inset(0 0 100% 0)'; setTimeout(() => Ld.remove(), 1100); };
    const lt = n => { const k = Math.min(1, (n - t0) / 1100); lc.textContent = String(Math.round(ease(k) * 100)).padStart(3, '0'); if (k < 1) requestAnimationFrame(lt); else setTimeout(lift, 150); };
    requestAnimationFrame(lt);
    Ld.addEventListener('click', () => { if (!lifted) track('intro_skip', { seconds: Math.round((performance.now() - t0) / 100) / 10 }); lift(); });
  }

  // Film grain
  const grain = document.createElement('div');
  {
    const nc = document.createElement('canvas'); nc.width = nc.height = 140; const nx = nc.getContext('2d'); const id = nx.createImageData(140, 140);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    nx.putImageData(id, 0, 0);
    grain.className = 'grain'; grain.style.backgroundImage = `url(${nc.toDataURL()})`;
    document.body.appendChild(grain);
  }

  // Headline words slide up
  $$('[data-word]').forEach((w, i) => {
    requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transition = `transform 1.1s cubic-bezier(.2,.9,.2,1) ${D + 0.05 + i * 0.09}s`; w.classList.add('is-up'); }));
  });

  // Reveal on scroll, count-up and odometer
  const countUp = el => {
    const n = el.firstChild; if (!n || n.nodeType !== 3) return;
    const final = n.nodeValue, target = parseInt(final.replace(/\D/g, ''), 10); if (!target) return;
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1600); n.nodeValue = k < 1 ? Math.round(target * ease(k)).toLocaleString('da-DK') : final; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    if (el.hasAttribute('data-count')) return el.closest('[data-hero]') ? setTimeout(() => countUp(el), D * 1000 + 100) : countUp(el);
    if (el.hasAttribute('data-odo')) return $$('[data-odo-col]', el).forEach(c => { c.style.transform = `translateY(-${+c.dataset.d + 20}em)`; });
    el.classList.add('is-in');
  }), { threshold: 0.15 });
  $$('[data-reveal]').forEach(el => {
    const d = (+el.dataset.reveal || 0) * 0.1 + (el.closest('[data-hero]') ? D : 0);
    el.style.transition = `opacity 1s ease ${d}s, transform 1.1s cubic-bezier(.2,.8,.2,1) ${d}s`;
    io.observe(el);
  });
  $$('[data-count]').forEach(el => io.observe(el)); if (odo) io.observe(odo);

  // 3D tilt with glare
  $$('[data-tilt]').forEach(card => {
    const glare = $('[data-glare]', card);
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.transition = 'transform .15s ease-out, box-shadow .5s';
      card.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-6px)`;
      card.style.boxShadow = '0 40px 70px -30px rgba(17,17,17,0.35)';
      if (glare) { glare.style.opacity = 1; glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%)`; }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), box-shadow .7s';
      card.style.transform = ''; card.style.boxShadow = '';
      if (glare) glare.style.opacity = 0;
    });
  });

  // Magnetic buttons
  let mx = innerWidth / 2, my = innerHeight / 3, ox = mx, oy = my;
  const magnets = $$('[data-magnet]');
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    magnets.forEach(m => {
      const r = m.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
      m.style.transition = 'transform .4s cubic-bezier(.2,.8,.2,1)';
      m.style.transform = near ? `translate(${dx * 0.3}px,${dy * 0.35}px)` : '';
    });
  }, { passive: true });

  // Confetti
  const burst = (x, y) => {
    const cols = ['#e0552b', '#111', '#f2c14e', '#2f9e5b', '#f6b8a2'], ps = [];
    for (let i = 0; i < 28; i++) {
      const d = document.createElement('div'), s = 6 + Math.random() * 7;
      d.style.cssText = `position:fixed;left:0;top:0;width:${s}px;height:${Math.random() < .5 ? s : s * 0.45}px;background:${cols[i % cols.length]};border-radius:${Math.random() < .4 ? '50%' : '2px'};pointer-events:none;z-index:10000`;
      document.body.appendChild(d);
      const an = Math.random() * Math.PI * 2, v = 4 + Math.random() * 8;
      ps.push({ d, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 5, r: Math.random() * 360, vr: (Math.random() - .5) * 24, life: 0 });
    }
    const step = () => {
      let alive = false;
      ps.forEach(p => { if (!p.d.isConnected) return; p.life++; p.vy += 0.35; p.vx *= 0.98; p.x += p.vx; p.y += p.vy; p.r += p.vr; const o = Math.max(0, 1 - p.life / 70); p.d.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`; p.d.style.opacity = o; if (o > 0) alive = true; else p.d.remove(); });
      if (alive) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-burst]'); if (el) burst(e.clientX, e.clientY); });

  // Spotlight on dark boxes
  $$('[data-spot]').forEach(el => el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--x', (e.clientX - r.left) + 'px'); el.style.setProperty('--y', (e.clientY - r.top) + 'px'); }));

  // Rolling hover text on nav and hero CTA
  $$('[data-roll]').forEach(el => {
    if (el.children.length) return;
    const txt = el.textContent.trim();
    el.innerHTML = `<span class="roll"><span class="roll__in"><span>${esc(txt)}</span><span aria-hidden="true">${esc(txt)}</span></span></span>`;
    const inner = $('.roll__in', el);
    el.addEventListener('mouseenter', () => inner.style.transform = 'translateY(-50%)');
    el.addEventListener('mouseleave', () => inner.style.transform = '');
  });

  // Scramble "servicefag."
  const scEl = $('[data-scramble]');
  let scrRun = false;
  const scramble = () => {
    if (!scEl || scrRun) return; scrRun = true;
    const fin = scEl.dataset.text || scEl.textContent; scEl.dataset.text = fin;
    // The word keeps its width while the letters change, so the heading never moves
    scEl.style.width = scEl.offsetWidth + 'px'; scEl.style.textAlign = 'left'; scEl.style.whiteSpace = 'nowrap';
    const chars = 'abcdefghijklmnopqrstuvwxyzæøå#%&'; let f = 0;
    const tick = () => { f++; scEl.textContent = fin.split('').map((c, i) => i < f / 2.2 || c === '.' ? c : chars[Math.floor(Math.random() * chars.length)]).join(''); if (f / 2.2 < fin.length) requestAnimationFrame(tick); else { scEl.textContent = fin; scEl.style.width = ''; scrRun = false; } };
    tick();
  };
  // Once, when the page has loaded (not on hover: Mikkel found that irritating, 7 Nov 2026)
  if (scEl) setTimeout(scramble, D * 1000 + 800);

  // Rotating word in the badge
  {
    // The words are read each time, so the thank-you page and the segment tabs (segment.js) can change them
    const flip = $('[data-flip]'), wordsOf = () => (flip.dataset.words ? flip.dataset.words.split('|') : flipWords); let fi = 0;
    if (flip) setInterval(() => {
      const words = wordsOf();
      if (words.length < 2) return;
      flip.style.transition = 'transform .3s cubic-bezier(.7,0,.3,1),opacity .3s'; flip.style.transform = 'translateY(-70%)'; flip.style.opacity = 0;
      setTimeout(() => { const now = wordsOf(); fi = (fi + 1) % now.length; flip.textContent = now[fi]; flip.style.transition = 'none'; flip.style.transform = 'translateY(70%)'; void flip.offsetHeight; flip.style.transition = 'transform .35s cubic-bezier(.2,.9,.3,1),opacity .35s'; flip.style.transform = ''; flip.style.opacity = 1; }, 300);
    }, 2200);
  }

  // Hand-drawn underline under the marked word (or the counted price)
  {
    const mark = $('[data-hero] [data-underline]') || $('[data-hero] [data-count]'), wd = mark && mark.closest('[data-word]');
    if (wd) {
    wd.style.position = 'relative';
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('viewBox', '0 0 300 30'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('aria-hidden', 'true');
    sv.style.cssText = 'position:absolute;left:-2%;width:104%;bottom:-0.02em;height:0.16em;overflow:visible;pointer-events:none';
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M4 20 C 60 6, 120 4, 170 12 S 260 26, 296 8');
    p.style.cssText = 'fill:none;stroke:#111;stroke-width:7;stroke-linecap:round';
    sv.appendChild(p); wd.appendChild(sv);
    const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    setTimeout(() => { p.style.transition = 'stroke-dashoffset .9s cubic-bezier(.6,0,.2,1)'; p.style.strokeDashoffset = 0; }, D * 1000 + 1400);
    }
  }

  // Trade cards that pop up in the mouse's trail over the marquee
  {
    const sec = $('[data-trades]'); let tlx = null, tly = null, ti = 0;
    if (sec) sec.addEventListener('mousemove', e => {
      if (tlx === null) { tlx = e.clientX; tly = e.clientY; return; }
      if (Math.hypot(e.clientX - tlx, e.clientY - tly) < 80) return;
      tlx = e.clientX; tly = e.clientY;
      const [bg, fg] = palette[ti % palette.length], rot = (Math.random() - .5) * 24;
      const d = document.createElement('div'); d.className = 'trail'; const tw = tradeWords(); d.textContent = tw[ti % tw.length]; ti++;
      d.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${bg};color:${fg};border:${bg === '#fff' ? '1.5px solid #111' : 'none'};transform:translate(-50%,-50%) rotate(${rot}deg) scale(0.3)`;
      document.body.appendChild(d);
      requestAnimationFrame(() => { d.style.transform = `translate(-50%,-50%) rotate(${rot}deg) scale(1)`; d.style.opacity = 1; });
      setTimeout(() => { d.style.transition = 'transform .6s ease-in,opacity .6s'; d.style.transform = `translate(-50%,-10%) rotate(${rot * 1.5}deg) scale(0.6)`; d.style.opacity = 0; setTimeout(() => d.remove(), 650); }, 650);
    });
  }

  // Ball pit
  const pitBalls = []; let pitOn = false, grab = null, pmx = -999, pmy = -999, pIn = false, throws = 0, shakes = 0;
  const initPit = () => {
    const W = pit.clientWidth, narrow = W < 600, s = narrow ? clamp(W / 800, 0.6, 1) : clamp(W / 1150, 0.7, 1);
    (narrow ? balls.slice(0, 12) : balls).forEach((lab, i) => {
      const r = (46 + ((i * 37) % 34)) * s * (lab.length > 9 ? 1.12 : 1), [bg, fg] = palette[i % palette.length];
      const el = document.createElement('div'); el.className = 'ball'; el.textContent = lab;
      el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', lab + ' – læs mere');
      el.style.cssText = `width:${2 * r}px;height:${2 * r}px;background:${bg};color:${fg};border:${bg === '#fff' ? '1.5px solid #111' : 'none'};font-size:${Math.max(11, r * 0.27)}px`;
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('ball-' + lab); } });
      pit.appendChild(el);
      pitBalls.push({ el, r, x: r + Math.random() * (W - 2 * r), y: -r - i * 60 * s - Math.random() * 80, vx: (Math.random() - .5) * 4, vy: 0 });
    });
  };
  const pitStep = () => {
    const W = pit.clientWidth, H = pit.clientHeight;
    for (const b of pitBalls) {
      if (b === grab) { b.vx = (pmx - b.x) * 0.35; b.vy = (pmy - b.y) * 0.35; b.x += b.vx; b.y += b.vy; continue; }
      b.vy += 0.55; b.vx *= 0.995; b.vy *= 0.995;
      if (pIn && !grab) { const dx = b.x - pmx, dy = b.y - pmy, d = Math.hypot(dx, dy) || 1; if (d < b.r + 40) { const f = (b.r + 40 - d) * 0.04; b.vx += dx / d * f; b.vy += dy / d * f; } }
      b.x += b.vx; b.y += b.vy;
      if (b.x < b.r) { b.x = b.r; b.vx = -b.vx * 0.5; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -b.vx * 0.5; }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy = -b.vy * 0.35; b.vx *= 0.96; }
    }
    for (let it = 0; it < 4; it++) for (let i = 0; i < pitBalls.length; i++) for (let j = i + 1; j < pitBalls.length; j++) {
      const a = pitBalls[i], c = pitBalls[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = a.r + c.r;
      if (d < m) {
        const nx = dx / d, ny = dy / d, o = m - d;
        const wa = a === grab ? 0 : c === grab ? 1 : 0.5, wc = c === grab ? 0 : a === grab ? 1 : 0.5;
        a.x -= nx * o * wa; a.y -= ny * o * wa; c.x += nx * o * wc; c.y += ny * o * wc;
        const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (rv < 0) { const imp = -1.3 * rv / 2; if (a !== grab) { a.vx -= imp * nx; a.vy -= imp * ny; } if (c !== grab) { c.vx += imp * nx; c.vy += imp * ny; } }
      }
    }
    for (const b of pitBalls) { if (b !== grab && b.y > H - b.r) b.y = H - b.r; b.el.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${(b.x / b.r) * 20}deg)`; }
  };
  if (pit) {
    const loc = e => { const r = pit.getBoundingClientRect(); pmx = e.clientX - r.left; pmy = e.clientY - r.top; };
    pit.addEventListener('pointerdown', e => {
      loc(e);
      const hit = pitBalls.slice().reverse().find(b => Math.hypot(b.x - pmx, b.y - pmy) < b.r);
      if (hit) { grab = hit; hit.sx = pmx; hit.sy = pmy; hit.t0 = performance.now(); hit.mv = 0; hit.el.style.zIndex = 2; pit.style.cursor = 'grabbing'; try { pit.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
    });
    pit.addEventListener('pointermove', e => { loc(e); pIn = true; if (grab) grab.mv = Math.max(grab.mv || 0, Math.hypot(pmx - grab.sx, pmy - grab.sy)); });
    const rel = () => {
      if (grab) {
        const clk = (grab.mv || 0) < 6 && performance.now() - grab.t0 < 400, lab = grab.el.textContent;
        if (clk) setTimeout(() => openModal('ball-' + lab), 0);
        else if (throws++ < 10) track('pit_ball_throw', { ball: lab });
        grab.vx = clamp(grab.vx, -30, 30); grab.vy = clamp(grab.vy, -30, 30); grab.el.style.zIndex = ''; grab = null;
      }
      pit.style.cursor = 'grab';
    };
    pit.addEventListener('pointerup', rel); pit.addEventListener('pointercancel', rel);
    pit.addEventListener('pointerleave', () => { pIn = false; if (!grab) pmx = pmy = -999; });
    $('[data-shake]').addEventListener('click', () => { shakes++; track('pit_shake', { count: shakes }); pitBalls.forEach(b => { b.vy -= 10 + Math.random() * 10; b.vx += (Math.random() - .5) * 16; }); });
  }

  // Dotted hero background
  const cv = $('[data-dots]'), cx = cv && cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  let cw = 0, ch = 0;
  const sizeCv = () => { if (!cv) return; cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * dpr; cv.height = ch * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  sizeCv(); addEventListener('resize', sizeCv);

  // Demo build-up driven by scroll
  let needBuild = true, lastBuild = -1, lastStep = -1, live = null, demoMax = 0, liveSeen = false, serpOn = null, you = null, atStart = null;
  if (demo) demo.addEventListener('load', () => { needBuild = true; sizeFrame(true); setTimeout(() => { needBuild = true; }, 600); });

  // Cached elements for the frame loop
  const el = {
    orb: $('[data-orb]'), hero: $('[data-hero]'), h1: $('[data-hero] h1'), build: $('[data-build]'), steps: $$('[data-step]'),
    url: $('[data-url]'), caret: $('[data-caret]'), status: $('[data-status]'), track: $('[data-track]'), track2: $('[data-track2]'),
    serp: $('[data-serp]'), sq: $('[data-serp-q]'), scaret: $('[data-serp-caret]'), sres: $$('[data-serp-hit], [data-serp-card], .serp__ph'), egq: $('[data-egen-q]'), egen: $('[data-egen-box]'),
    floats: $$('[data-float]'), spin: $('[data-spin]'),
    hs: $('[data-hs]'), hw: $('[data-hwrap]'), ht: $('[data-htrack]'), hbar: $('[data-hbar]'), hnum: $('[data-hnum]'), hcards: $$('[data-htrack] [data-addon]'), cards: $$('[data-card]'),
    wm: $('[data-wm]'), wl: $$('[data-wl]')
  };
  let lastY = scrollY, vel = 0, mpos = 0, mpos2 = null, t = 0, spinA = 0;

  const loop = () => {
    t++;
    ox += (mx - ox) * 0.07; oy += (my - oy) * 0.07;
    if (el.orb) el.orb.style.transform = `translate(${ox - 300}px,${oy - 300}px)`;
    const sy = scrollY, vh = innerHeight;
    vel += ((sy - lastY) - vel) * 0.12; lastY = sy;

    // Hero parallax + tilt
    const hp = clamp(sy / vh);
    if (el.hero) {
    el.hero.style.transform = `translateY(${hp * 140}px) scale(${1 - hp * 0.1})`;
    el.hero.style.opacity = 1 - hp * 1.1;
    if (sy < vh) el.h1.style.transform = `perspective(1000px) rotateX(${(oy / vh - 0.5) * -7}deg) rotateY(${(ox / innerWidth - 0.5) * 9}deg)`;
    }

    // Sådan virker det: the site is built (01–02) and goes live on its own address (03),
    // then a customer searches for the trade and town (04) and finds it (05)
    sizeFrame(false);
    if (el.build) {
      const r = el.build.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh)), pb = clamp(p / 0.58);
      if (Math.abs(pb - lastBuild) > 0.0005 || needBuild) {
        try { if (demo.contentWindow && demo.contentWindow.__build) { demo.contentWindow.__build(pb); lastBuild = pb; needBuild = false; } } catch (x) {}
      }
      const active = p < 0.02 ? 0 : p < 0.52 ? 1 : p < 0.62 ? 2 : p < 0.78 ? 3 : 4;
      if (active !== lastStep) {
        // How far people follow the demo: 2 we build it, 3 online, 4 the search, 5 found
        if (active > demoMax) { demoMax = active; track('demo_step', { step: active + 1 }); }
        lastStep = active;
        el.steps.forEach((s, i) => { s.classList.toggle('is-on', i === active); s.style.opacity = i === active ? 1 : 0.22; s.style.transform = i === active ? 'translateX(0)' : 'translateX(-8px)'; });
      }
      // The search fades in over the live site, and the address bar follows
      const sk = clamp((p - 0.62) / 0.03), full = el.url.dataset.full, uk = clamp((p - 0.52) / 0.04);
      const urlText = sk > 0.5 ? 'google.dk' : full.slice(0, Math.round(full.length * uk));
      if (el.url.textContent !== urlText) el.url.textContent = urlText;
      el.caret.style.opacity = (t >> 5) % 2 ? 1 : 0;
      const isLive = uk >= 1;
      if (isLive !== live) {
        if (isLive && !liveSeen) { liveSeen = true; track('demo_live'); }
        live = isLive; el.status.textContent = isLive ? '● Live' : 'Kladde'; el.status.classList.toggle('is-live', isLive);
      }
      if (sk > 0 || serpOn) {
        serpOn = sk > 0;
        el.serp.style.opacity = sk; el.serp.style.visibility = serpOn ? 'visible' : 'hidden';
        const q = el.egq.textContent, qk = clamp((p - 0.65) / 0.09), qt = q.slice(0, Math.round(q.length * qk));
        if (el.sq.textContent !== qt) el.sq.textContent = qt;
        el.scaret.style.opacity = qk < 1 || (t >> 5) % 2 ? 1 : 0;
        // Your site first, then your Google profile, then everyone else
        el.sres.forEach((x, i) => { const k = ease(clamp((p - 0.75 - i * 0.012) / 0.03)); x.style.opacity = k; x.style.transform = k < 1 ? `translateY(${(1 - k) * 14}px)` : ''; });
        const isYou = p >= 0.82;
        if (isYou !== you) { you = isYou; el.serp.classList.toggle('is-you', isYou); }
      }
      // A nudge to scroll once something is typed, until the build starts
      const start = p < 0.06;
      if (start !== atStart) { atStart = start; el.egen.classList.toggle('is-start', start); }
    }

    // Marquees (speed and skew follow scroll velocity)
    if (el.track) {
      const half = el.track.scrollWidth / 2;
      mpos -= 0.8 + Math.abs(vel) * 0.5;
      if (half > 0 && mpos <= -half) mpos += half;
      el.track.style.transform = `translateX(${mpos}px) skewX(${clamp(-vel * 0.35, -14, 14)}deg)`;
      const half2 = el.track2.scrollWidth / 2;
      if (mpos2 === null && half2 > 0) mpos2 = -half2;
      if (mpos2 !== null) { mpos2 += 0.8 + Math.abs(vel) * 0.5; if (mpos2 >= 0) mpos2 -= half2; el.track2.style.transform = `translateX(${mpos2}px) skewX(${clamp(vel * 0.35, -14, 14)}deg)`; }
    }

    // Dots
    if (cv && sy < vh * 1.1) {
      const g = 30;
      cx.clearRect(0, 0, cw, ch); cx.fillStyle = 'rgba(17,17,17,0.12)';
      for (let y = g / 2; y < ch; y += g) for (let x = g / 2; x < cw; x += g) {
        const wob = Math.sin(t * 0.03 + x * 0.02 + y * 0.015) * 1.6;
        cx.beginPath(); cx.arc(x, y + wob, 1.3, 0, 6.283); cx.fill();
      }
    }

    // Floating badges
    if (innerWidth >= 1000) el.floats.forEach(f => { const dp = +f.dataset.float, br = +(f.dataset.rot || 0); f.style.transform = `translate(${(ox - innerWidth / 2) * dp * 0.035}px,${(oy - innerHeight / 2) * dp * 0.035 - sy * dp * 0.3}px) rotate(${br + Math.sin(t * 0.02 + dp * 3) * 3}deg)`; });
    spinA += 0.25 + Math.abs(vel) * 0.35; if (el.spin) el.spin.style.transform = `rotate(${spinA}deg)`;

    // Horizontal card scroll (add-ons, or the services on the front page)
    if (el.hs) {
      let ph;
      if (isPhone()) {
        // Phones swipe the cards natively; the meter follows the swipe
        if (el.hs.style.height) el.hs.style.height = '';
        const w = el.hw.scrollWidth - el.hw.clientWidth;
        ph = w > 0 ? clamp(el.hw.scrollLeft / w) : 0;
      } else {
        const dist = Math.max(0, el.ht.scrollWidth - innerWidth), want = Math.round(vh + dist);
        if (Math.abs(el.hs.offsetHeight - want) > 2) el.hs.style.height = want + 'px';
        const r = el.hs.getBoundingClientRect();
        ph = dist ? clamp(-r.top / dist) : 0;
        el.ht.style.transform = `translateX(${-dist * ph}px)`;
      }
      el.hbar.style.transform = `scaleX(${ph})`;
      const n = el.hcards.length || 1;
      el.hnum.textContent = String(Math.min(n, 1 + Math.floor(ph * (n - 0.001)))).padStart(2, '0');
    }

    // Before/after autoplay until touched
    if (ba) {
      const r = ba.getBoundingClientRect(), vis = r.top < vh && r.bottom > 0;
      if (!baTouched && vis) baSet(50 + Math.sin(t * 0.016) * 38);
      else if (baTarget !== null) { baSet(baPos + (baTarget - baPos) * 0.12); if (Math.abs(baTarget - baPos) < 0.2) { baSet(baTarget); baTarget = null; } }
      grain.style.clipPath = vis ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${r.left}px ${r.top}px, ${r.right}px ${r.top}px, ${r.right}px ${r.bottom}px, ${r.left}px ${r.bottom}px, ${r.left}px ${r.top}px)` : 'none';
    }

    // Stacked promise cards shrink as the next one covers them
    if (el.cards.length) {
      const rr = el.cards.map(c => c.getBoundingClientRect());
      if (rr[0].top < vh && rr[rr.length - 1].bottom > 0) el.cards.forEach((c, i) => { let s = 0; for (let j = i + 1; j < el.cards.length; j++) s += clamp(1 - (rr[j].top - rr[i].top) / (vh * 0.7)); c.style.transform = `scale(${1 - s * 0.045})`; c.style.filter = s > 0.01 ? `brightness(${1 - s * 0.12})` : ''; });
    }

    // Ball pit
    if (pit) { const r = pit.getBoundingClientRect(); if (!pitOn && r.top < vh * 0.8 && r.bottom > 0) { pitOn = true; initPit(); } if (pitOn && r.bottom > -100 && r.top < vh + 100) pitStep(); }

    // Wordmark letters lift towards the mouse
    if (el.wm) { const r = el.wm.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) el.wl.forEach((l, i) => { const lr = l.getBoundingClientRect(); const d = Math.hypot(mx - (lr.left + lr.width / 2), my - (lr.top + lr.height / 2)); const f = Math.max(0, 1 - d / 320); l.style.transform = `translateY(${-f * 70 + Math.sin(t * 0.04 + i * 0.8) * 6}px) rotate(${f * (i % 2 ? 8 : -8)}deg) scale(${1 + f * 0.06})`; }); }

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

window.wlKlar = true; // the safety net in <head> (NET in scripts/services/lib.mjs) can stand down
