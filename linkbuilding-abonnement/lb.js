// linkbuilding.webleads.dk: the link network in the hero, the searchable example list and the sign-up form.
// The list holds made-up example rows (masked domains, invented numbers) and carries the yellow Eksempel tag.
// Swap EKSEMPLER for the real list (or a fetch from it) once the network is in place.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero: sites drift in and link to your site in the middle ---------- */
(() => {
  const c = document.querySelector('.hero__net');
  if (!c) return;
  const x = c.getContext('2d');
  let w, h, dpr, nodes = [], pulses = [], center;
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
  const pos = n => ({ x: center.x + Math.cos(n.a) * n.r, y: center.y + Math.sin(n.a) * n.r * 0.7 });
  let last = 0, t0 = performance.now();
  const draw = t => {
    const dt = Math.min(t - last, 50); last = t;
    x.clearRect(0, 0, w, h);
    nodes.forEach(n => {
      if (!reduce) n.a += n.s * dt;
      const p = pos(n);
      if (n.on) {
        const g = x.createLinearGradient(p.x, p.y, center.x, center.y);
        g.addColorStop(0, 'rgba(224,85,43,0.05)'); g.addColorStop(1, 'rgba(224,85,43,0.35)');
        x.strokeStyle = g; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(p.x, p.y);
        x.quadraticCurveTo((p.x + center.x) / 2, Math.min(p.y, center.y) - 40, center.x, center.y); x.stroke();
      }
      x.fillStyle = n.on ? '#e0552b' : '#d9d5ce';
      x.globalAlpha = n.on ? .8 : .7;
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
      x.fillStyle = '#e0552b'; x.beginPath(); x.arc(bx, by, 3.5, 0, 7); x.fill();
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
  size();
  addEventListener('resize', () => { size(); if (reduce) draw(performance.now()); });
  requestAnimationFrame(draw);
})();

/* ---------- The example list ---------- */
const EKSEMPLER = [
  ['bolig', 'Bolig', 34, 4200], ['hav', 'Bolig', 21, 1800], ['løb', 'Sport', 28, 3100], ['cykel', 'Sport', 19, 950],
  ['mad', 'Mad', 37, 8600], ['bage', 'Mad', 24, 2400], ['rejse', 'Rejser', 31, 5200], ['ferie', 'Rejser', 17, 700],
  ['tech', 'IT & Tech', 29, 3900], ['gamer', 'IT & Tech', 22, 2700], ['bil', 'Biler', 26, 3300], ['mc', 'Biler', 15, 600],
  ['mode', 'Livsstil', 27, 4100], ['beauty', 'Livsstil', 20, 1500], ['hund', 'Dyr', 23, 2900], ['kat', 'Dyr', 18, 1200],
  ['iværk', 'Business', 33, 2600], ['penge', 'Business', 25, 1900], ['børn', 'Familie', 30, 4800], ['skole', 'Familie', 16, 800]
].map(([pre, emne, dr, trafik]) => ({ pre, emne, dr, trafik }));

(() => {
  const rowsEl = document.getElementById('rows');
  if (!rowsEl) return;
  const q = document.getElementById('q'), chipsEl = document.getElementById('chips'), countEl = document.getElementById('count');
  const emner = ['Alle', ...new Set(EKSEMPLER.map(e => e.emne))];
  let valgt = 'Alle', sort = 'dr';
  chipsEl.innerHTML = emner.map(e => `<button type="button" class="chip" aria-pressed="${e === valgt}">${e}</button>`).join('');
  const fmt = n => n.toLocaleString('da-DK');
  const render = () => {
    const s = q.value.trim().toLowerCase();
    const list = EKSEMPLER
      .filter(e => (valgt === 'Alle' || e.emne === valgt) && (!s || e.emne.toLowerCase().includes(s) || e.pre.includes(s)))
      .sort((a, b) => b[sort] - a[sort]);
    rowsEl.innerHTML = list.length ? list.map((e, i) => `
      <div class="tr" role="row" style="animation-delay:${Math.min(i, 12) * 35}ms">
        <span class="dom" role="cell">${e.pre}<em>•••••</em>.dk</span>
        <span role="cell"><span class="emne">${e.emne}</span></span>
        <span class="dr" role="cell">${e.dr}<span class="dr__bar" aria-hidden="true"><span style="width:${e.dr * 2}%"></span></span></span>
        <span role="cell">${fmt(e.trafik)}</span>
      </div>`).join('') : '<p class="empty">Ingen eksempler passer. Prøv et andet ord.</p>';
    countEl.textContent = list.length;
  };
  chipsEl.addEventListener('click', ev => {
    const b = ev.target.closest('.chip'); if (!b) return;
    valgt = b.textContent;
    chipsEl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    render();
  });
  document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => {
    sort = b.dataset.sort;
    document.querySelectorAll('[data-sort]').forEach(o => o.setAttribute('aria-pressed', o === b));
    render();
  }));
  q.addEventListener('input', render);
  render();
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
    if (bad.length) { f.elements[bad[0]].focus(); return say('Udfyld de markerede felter. CVR er 8 cifre.', 'err'); }
    if (!f.elements.betingelser.checked) return say('Du skal godkende betingelserne.', 'err');
    const btn = f.querySelector('button[type="submit"]');
    btn.disabled = true; say('Sender …');
    try {
      const r = await fetch('/api/linkbuilding', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, betingelser: true }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Noget gik galt.');
      f.reset();
      say('Tak. Vi har fået din tilmelding og sender faktura og adgang inden for 24 timer.', 'ok');
    } catch (e) {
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
  n.addEventListener('input', calc); skriv.addEventListener('change', calc);
})();

/* ---------- Sticky sign-up bar on phones: shown between the hero and the form ---------- */
(() => {
  const bar = document.getElementById('sticky'), hero = document.querySelector('.hero'), form = document.getElementById('tilmeld');
  if (!bar || !('IntersectionObserver' in window)) return;
  let heroVis = true, formVis = false;
  const set = () => { const on = !heroVis && !formVis; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', !on); bar.tabIndex = on ? 0 : -1; };
  new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; set(); }).observe(hero);
  new IntersectionObserver(([e]) => { formVis = e.isIntersecting; set(); }).observe(form);
})();
