// linkbuilding.webleads.dk: the link network in the hero, the searchable example list and the sign-up form.
// The list holds made-up example rows (masked domains, invented numbers) and carries the yellow Eksempel tag.
// Swap EKSEMPLER for the real list (or a fetch from it) once the network is in place.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Events for the measuring (assets/js/analytics.js picks them up, also when it loads after this file)
const send = (name, data = {}) => { (window.wlTrack = window.wlTrack || []).push([name, data]); };

/* ---------- Hero: sites drift in and link to your site in the middle ---------- */
(() => {
  const c = document.querySelector('.hero__net');
  if (!c) return;
  const x = c.getContext('2d');
  let w, h, dpr, nodes = [], pulses = [], center, head;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    center = w > 900 ? { x: w * 0.8, y: h * 0.42 } : { x: w * 0.8, y: h * 0.9 };
    const n = w > 900 ? 26 : 12;
    nodes = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * .4;
      const r = (w > 900 ? 140 : 90) + Math.random() * (w > 900 ? 260 : 140);
      return { a, r, s: (Math.random() * .5 + .2) * (Math.random() < .5 ? -1 : 1) * 0.0006, sz: 3 + Math.random() * 4, on: Math.random() < .5 };
    });
  };
  // The words in the headline: what drifts in behind them fades out, so nothing shows between the letters
  const words = document.createRange(); words.selectNodeContents(document.querySelector('.hero h1'));
  const place = () => { const a = c.getBoundingClientRect(), b = words.getBoundingClientRect(); head = { l: b.left - a.left, r: b.right - a.left, t: b.top - a.top, b: b.bottom - a.top }; };
  const clear = p => { const d = Math.hypot(Math.max(head.l - p.x, 0, p.x - head.r), Math.max(head.t - p.y, 0, p.y - head.b)); return Math.min(1, Math.max(0, (d - 14) / 36)); };
  const pos = n => ({ x: center.x + Math.cos(n.a) * n.r, y: center.y + Math.sin(n.a) * n.r * 0.7 });
  let last = 0, t0 = performance.now();
  const draw = t => {
    const dt = Math.min(t - last, 50); last = t;
    x.clearRect(0, 0, w, h);
    nodes.forEach(n => {
      if (!reduce) n.a += n.s * dt;
      const p = pos(n), see = clear(p);
      if (!see) return;
      if (n.on) {
        const g = x.createLinearGradient(p.x, p.y, center.x, center.y);
        g.addColorStop(0, 'rgba(224,85,43,0.05)'); g.addColorStop(1, 'rgba(224,85,43,0.35)');
        x.globalAlpha = see; x.strokeStyle = g; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(p.x, p.y);
        x.quadraticCurveTo((p.x + center.x) / 2, Math.min(p.y, center.y) - 40, center.x, center.y); x.stroke();
      }
      x.fillStyle = n.on ? '#e0552b' : '#d9d5ce';
      x.globalAlpha = (n.on ? .8 : .7) * see;
      x.beginPath(); x.roundRect(p.x - n.sz * 1.6, p.y - n.sz, n.sz * 3.2, n.sz * 2, 2); x.fill();
      x.globalAlpha = 1;
    });
    // A new link every so often: a dot travels along the curve, then the site turns orange
    if (!reduce && t - t0 > 900) {
      t0 = t;
      const off = nodes.filter(n => !n.on);
      const n = off.length ? off[Math.random() * off.length | 0] : nodes[Math.random() * nodes.length | 0];
      if (!off.length) nodes.forEach(m => { if (Math.random() < .4) m.on = false; });
      pulses.push({ n, k: 0 });
    }
    pulses = pulses.filter(pl => {
      pl.k += dt / 900;
      const p = pos(pl.n), k = Math.min(pl.k, 1);
      const cx = (p.x + center.x) / 2, cy = Math.min(p.y, center.y) - 40;
      const bx = (1 - k) ** 2 * p.x + 2 * (1 - k) * k * cx + k * k * center.x;
      const by = (1 - k) ** 2 * p.y + 2 * (1 - k) * k * cy + k * k * center.y;
      x.globalAlpha = clear({ x: bx, y: by }); x.fillStyle = '#e0552b'; x.beginPath(); x.arc(bx, by, 3.5, 0, 7); x.fill(); x.globalAlpha = 1;
      if (pl.k >= 1) { pl.n.on = true; center.pulse = 1; }
      return pl.k < 1;
    });
    // Your site
    const pr = center.pulse || 0;
    if (pr > 0) {
      x.strokeStyle = `rgba(224,85,43,${pr * .5})`; x.lineWidth = 2;
      x.beginPath(); x.arc(center.x, center.y, 30 + (1 - pr) * 40, 0, 7); x.stroke();
      center.pulse = Math.max(0, pr - dt / 700);
    }
    x.fillStyle = '#111'; x.beginPath(); x.roundRect(center.x - 34, center.y - 22, 68, 44, 10); x.fill();
    x.fillStyle = '#e0552b'; x.beginPath(); x.roundRect(center.x - 24, center.y - 12, 26, 5, 3); x.fill();
    x.fillStyle = '#555'; x.beginPath(); x.roundRect(center.x - 24, center.y - 1, 46, 4, 2); x.fill();
    x.beginPath(); x.roundRect(center.x - 24, center.y + 7, 36, 4, 2); x.fill();
    if (!reduce) requestAnimationFrame(draw);
  };
  size(); place();
  addEventListener('resize', () => { size(); place(); if (reduce) draw(performance.now()); });
  if (document.fonts) document.fonts.ready.then(() => { place(); if (reduce) draw(performance.now()); });
  requestAnimationFrame(draw);
})();

/* ---------- The example list: 60 made-up sites (masked domains, invented numbers) ---------- */
const EMNER = { Bolig: ['bolig', 'hjem', 'hav', 'indret'], Mad: ['mad', 'bage', 'opskrift', 'vin'], Sport: ['løb', 'cykel', 'fitness', 'golf'],
  Rejser: ['rejse', 'ferie', 'storby'], 'IT & Tech': ['tech', 'gamer', 'gadget', 'kode'], Biler: ['bil', 'mc', 'elbil'], Livsstil: ['mode', 'beauty', 'stil', 'kaffe'],
  Dyr: ['hund', 'kat', 'hest'], Business: ['iværk', 'penge', 'ledelse', 'salg'], Familie: ['børn', 'skole', 'gravid', 'familie'], Sundhed: ['sund', 'yoga', 'søvn'], Byggeri: ['byg', 'renover', 'tag'] };
const TYPER = ['Blog', 'Magasin', 'Nicheside'];
let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const EKSEMPLER = Object.entries(EMNER).flatMap(([emne, pres]) => pres.map(pre => {
  const dr = Math.round(12 + rnd() * 30);
  return { pre, emne, dr, trafik: Math.round((dr * 120 + rnd() * 4000) / 50) * 50, type: TYPER[Math.floor(rnd() * 3)] };
})).concat(Object.entries(EMNER).flatMap(([emne, pres]) => pres.slice(0, 1).map(p => ({ pre: p + 'guide', emne, dr: Math.round(15 + rnd() * 25), trafik: Math.round(rnd() * 60) * 100 + 400, type: TYPER[Math.floor(rnd() * 3)] }))));

(() => {
  const rowsEl = document.getElementById('rows');
  if (!rowsEl) return;
  const q = document.getElementById('q'), chipsEl = document.getElementById('chips'), countEl = document.getElementById('count'), more = document.getElementById('more');
  const emner = ['Alle', ...Object.keys(EMNER)];
  let valgt = 'Alle', sort = 'dr', shown = 10, hits = 0, typing = null;
  chipsEl.innerHTML = emner.map(e => `<button type="button" class="chip" aria-pressed="${e === valgt}">${e}</button>`).join('');
  const fmt = n => n.toLocaleString('da-DK');
  const render = () => {
    const s = q.value.trim().toLowerCase();
    const list = EKSEMPLER
      .filter(e => (valgt === 'Alle' || e.emne === valgt) && (!s || e.emne.toLowerCase().includes(s) || e.pre.includes(s) || e.type.toLowerCase().includes(s)))
      .sort((a, b) => b[sort] - a[sort]);
    rowsEl.innerHTML = list.length ? list.slice(0, shown).map((e, i) => `
      <div class="tr" role="row" style="animation-delay:${Math.min(i % 10, 9) * 35}ms">
        <span class="dom" role="cell">${e.pre}<em>•••••</em>.dk</span>
        <span role="cell"><span class="emne">${e.emne}</span></span>
        <span class="type" role="cell">${e.type}</span>
        <span class="dr" role="cell">${e.dr}<span class="dr__bar" aria-hidden="true"><span style="width:${e.dr * 2}%"></span></span></span>
        <span role="cell">${fmt(e.trafik)}</span>
      </div>`).join('') : '<p class="empty">Ingen eksempler passer. Prøv et andet ord.</p>';
    countEl.textContent = hits = list.length;
    more.hidden = list.length <= shown;
  };
  chipsEl.addEventListener('click', ev => {
    const b = ev.target.closest('.chip'); if (!b) return;
    valgt = b.textContent; shown = 10;
    chipsEl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    render();
    send('filter_change', { filter: 'emne', filter_value: valgt, filter_on: 'ja', hits });
  });
  document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => {
    sort = b.dataset.sort;
    document.querySelectorAll('[data-sort]').forEach(o => o.setAttribute('aria-pressed', o === b));
    render();
    send('sort_change', { sort, hits });
  }));
  more.addEventListener('click', () => { shown += 15; render(); send('load_more', { shown: Math.min(shown, hits), hits }); });
  q.addEventListener('input', () => {
    shown = 10; render();
    // One search when the typing has stopped; an e-mail address or a long number is never sent
    clearTimeout(typing);
    typing = setTimeout(() => { const s = q.value.trim(); if (s.length > 1) send('search', { search_term: /@|\d{6}/.test(s) ? '(skjult)' : s, hits }); }, 1200);
  });
  render();
})();

/* ---------- Count-up numbers and the usage ring, when they come into view ---------- */
(() => {
  const els = document.querySelectorAll('[data-count], .ring');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('on')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; io.unobserve(el); el.classList.add('on');
    if (!el.dataset.count || reduce) return;
    const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1400;
    const tick = t => { const k = Math.min((t - t0) / d, 1), v = Math.round(to * (1 - (1 - k) ** 3));
      el.textContent = v.toLocaleString('da-DK') + suf; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .4 });
  els.forEach(e => io.observe(e));
})();

/* ---------- Sign-up ---------- */
(() => {
  const f = document.getElementById('form');
  if (!f) return;
  const msg = document.getElementById('msg');
  const say = (t, cls) => { msg.textContent = t; msg.className = 'form__msg ' + (cls || ''); };
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    d.cvr = String(d.cvr || '').replace(/\s/g, '');
    const bad = [];
    if (!d.navn?.trim()) bad.push('navn');
    if (!d.firma?.trim()) bad.push('firma');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '')) bad.push('email');
    if (!/^\d{8}$/.test(d.cvr)) bad.push('cvr');
    if (!/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(d.hjemmeside || '')) bad.push('hjemmeside');
    if (!d.adresse?.trim()) bad.push('adresse');
    f.querySelectorAll('input').forEach(i => i.removeAttribute('aria-invalid'));
    bad.forEach(n => f.elements[n].setAttribute('aria-invalid', 'true'));
    if (!bad.length && !f.elements.betingelser.checked) { send('form_invalid', { form_name: 'linkbuilding', field_name: 'betingelser' }); return say('Du skal godkende betingelserne.', 'err'); }
    if (bad.length) { send('form_invalid', { form_name: 'linkbuilding', field_name: bad.join(',') }); f.elements[bad[0]].focus(); return say('Udfyld de markerede felter. CVR er 8 cifre.', 'err'); }
    const btn = f.querySelector('button[type="submit"]');
    btn.disabled = true; say('Sender …');
    // After a yes to ads Meta gets the sign-up from the browser and the server with the same number, so it counts once
    const pixel = await import('/assets/js/meta-pixel.js').catch(() => null);
    const lead = pixel ? pixel.metaLeadFields() : {};
    try {
      const r = await fetch('/api/linkbuilding', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, betingelser: true, ...lead }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Noget gik galt.');
      send('generate_lead', { form_name: 'linkbuilding', form_page: location.pathname, value: 999, currency: 'DKK', receipt: j.kvittering ? 'ja' : 'nej' });
      if (lead.meta_event_id) pixel.metaTrack('Lead', { content_name: 'Linkbuilding-abonnement', value: 999, currency: 'DKK' }, { id: lead.meta_event_id, mirror: false });
      f.reset();
      say('Tak. Vi har fået din tilmelding og sender faktura og adgang inden for 24 timer.', 'ok');
    } catch (e) {
      send('form_error', { form_name: 'linkbuilding', error_message: String((e && e.message) || e).slice(0, 100) });
      say(`${e.message} Skriv til hej@webleads.dk, så hjælper vi.`, 'err');
    } finally { btn.disabled = false; }
  });
})();

/* ---------- Price per link ---------- */
(() => {
  const n = document.getElementById('n');
  if (!n) return;
  const skriv = document.getElementById('skriv'), out = document.getElementById('nOut');
  const prLink = document.getElementById('prLink'), iAlt = document.getElementById('iAlt');
  const kr = v => v.toLocaleString('da-DK', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' kr.';
  const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  const calc = () => {
    const k = +n.value, art = skriv.checked ? 299 : 0;
    const total = 999 + art * k;
    out.textContent = k;
    n.style.setProperty('--p', ((k - 1) / 49 * 100) + '%');
    prLink.textContent = kr(Math.round(total / k * 100) / 100);
    iAlt.textContent = kr(total);
    bump(prLink); bump(iAlt);
  };
  let sliding = null;
  n.addEventListener('input', () => { calc(); clearTimeout(sliding); sliding = setTimeout(() => send('calc_change', { field: 'links', value: +n.value }), 1000); });
  skriv.addEventListener('change', () => { calc(); send('calc_change', { field: 'artikler', value: 299, selected: skriv.checked ? 'ja' : 'nej' }); });
})();

/* ---------- Questions: which ones are opened ---------- */
document.querySelectorAll('.faq details').forEach((d, i) => d.addEventListener('toggle', () => {
  send(d.open ? 'faq_open' : 'faq_close', { faq_question: d.querySelector('summary').textContent.trim().slice(0, 100), faq_index: i + 1 });
}));

/* ---------- Sticky sign-up bar on phones: shown between the hero and the form ---------- */
(() => {
  const bar = document.getElementById('sticky'), hero = document.querySelector('.hero'), form = document.getElementById('tilmeld');
  if (!bar || !('IntersectionObserver' in window)) return;
  let heroVis = true, formVis = false;
  const set = () => { const on = !heroVis && !formVis; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', !on); bar.tabIndex = on ? 0 : -1; };
  new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; set(); }).observe(hero);
  new IntersectionObserver(([e]) => { formVis = e.isIntersecting; set(); }).observe(form);
})();
