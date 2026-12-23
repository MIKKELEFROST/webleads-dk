// ---------- helpers on top of lib.js ----------
const O = (parent, cls, html) => { const o = el('div', 'o', parent); o.in = el('div', 'in ' + (cls || ''), o, html); return o; };
const MAXW = TALL ? 980 : 1560;
// a centred headline line, split in words; returns {o, u:[units]}
function line(parent, html, size, color) {
  const o = O(parent, 'h'); o.in.style.fontSize = size + 'px'; o.in.style.color = color;
  o.in.innerHTML = html;
  const u = [];
  [...o.in.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
        const s = el('span', 'u'); s.textContent = w; s.style.display = 'inline-block'; frag.appendChild(s); u.push(s); });
      n.replaceWith(frag);
    } else { n.style.display = 'inline-block'; u.push(n); }
  });
  const wpx = o.in.offsetWidth; if (wpx > MAXW) o.in.style.fontSize = (size * MAXW / wpx) + 'px';
  u.forEach(s => s.style.opacity = 0);
  return { o, u };
}
const SPR = E.spring(1.15, 5.2);
// word-by-word entrance: rise + de-blur + spring; optional exit (up, blurred)
function words(L, t, t0, stagger = 0.09, out = null, dur = 0.55) {
  L.u.forEach((s, i) => {
    const a = t0 + i * stagger, p = prog(t, a, a + dur);
    let y = lerp(78, 0, SPR(p)), o = prog(t, a, a + 0.14), b = lerp(16, 0, E.out3(prog(t, a, a + 0.3))), sc = lerp(.86, 1, SPR(p)), rz = lerp(i % 2 ? 5 : -5, 0, SPR(p));
    if (out != null) { const q = E.in3(prog(t, out + i * 0.03, out + 0.32 + i * 0.03)); y -= q * 150; o *= 1 - q; b += q * 22; sc *= 1 + q * .08; }
    S(s, { y, o, blur: b, s: sc, rz });
  });
}
const cursorSVG = (s = 1, fill = '#111', stroke = '#fff') => `<svg width="${46 * s}" height="${64 * s}" viewBox="-2 -2 27 37"><path d="M0 0 L0 26.5 L6.8 20.6 L11.6 31.5 L16 29.6 L11.2 19 L20.2 19 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
const cx = W / 2, cy = H / 2;
const TY = TALL ? -450 : -345;          // headline block centre
const RY = TALL ? 110 : 105;             // ring centre
const RR = TALL ? 290 : 205;            // ring radius
const RW = TALL ? 30 : 23;              // ring stroke
const BIG = Math.hypot(W, H) / 2 + 60;  // radius that covers the frame
const HS = TALL ? 112 : 96;             // headline size
const LH = TALL ? 118 : 100;            // headline line height

const SC = {}, OPT = window.OPT || {};
// use a stock scene, shifted in time by off seconds (its own clock keeps the v3 times)
function use(name, off = 0, a = null, b = null) { const s = SC[name]; scene((a ?? s.a) + off, (b ?? s.b) + off, root => { const d = s.build(root); return T => d(T - off); }); }
// ---------- A: wall of Shopping cards, the click, the question (0 - 2.85) ----------
SC.wall = { a: 0, b: 2.85, build: root => {
  root.style.background = 'var(--bg)';
  const b1 = el('div', 'blob', root); b1.style.cssText += 'width:900px;height:900px;background:#f6c9b4;left:-250px;top:-200px';
  const b2 = el('div', 'blob', root); b2.style.cssText += 'width:800px;height:800px;background:#f7e3b0;right:-260px;bottom:-200px';
  const mid = el('div', 'mid persp', root);
  const cam = el('div', 'o', mid); cam.style.transformStyle = 'preserve-3d';
  const plane = el('div', 'o', cam); plane.style.transformStyle = 'preserve-3d';
  const pal = [['#f3e4d7', '#d98a5f'], ['#e3ecdf', '#7da483'], ['#e6e4f3', '#8d86c9'], ['#f6ecc9', '#d9a932'], ['#dfeaf2', '#6d9cc4'], ['#f5dede', '#d0797c']];
  const cards = [];
  for (let r = -4; r <= 4; r++) for (let c = -3; c <= 3; c++) {
    const k = el('div', 'card', plane); const i = cards.length, p = pal[Math.floor(rnd(i * 3.3 + 2) * pal.length)], centre = !r && !c;
    const kind = Math.floor(rnd(i * 7.1) * 4);
    const shape = ['width:120px;height:120px;border-radius:50%', 'width:86px;height:150px;border-radius:43px', 'width:130px;height:130px;border-radius:30px', 'width:140px;height:110px;border-radius:70px 70px 14px 14px'][kind];
    k.innerHTML = centre
      ? `<span class="tag">Eksempel</span><div class="img" style="background:linear-gradient(160deg,#f6e7da,#efd3bf)"><div class="shape" style="width:92px;height:140px;border-radius:46px 46px 30px 30px;background:linear-gradient(120deg,#e0552b,#c2431d)"></div></div><div class="tx">Keramikvase Alma</div><div class="pr">349,00 kr.</div><div class="sh">Lervang Keramik</div><div class="by">Af Google</div>`
      : `<div class="img" style="background:${p[0]}"><div class="shape" style="${shape};background:${p[1]}"></div></div><div class="bar" style="width:${60 + rnd(i) * 30}%"></div><div class="bar" style="width:38%;height:18px;background:#d9d5ce"></div><div class="bar" style="width:${40 + rnd(i + 9) * 25}%"></div><div class="bar" style="width:30%;background:#cfdcf2"></div>`;
    cards.push({ k, x: c * 318, y: r * 422 + (Math.abs(c) % 2 ? 110 : 0), d: Math.hypot(c, r), centre });
  }
  const mid2 = el('div', 'mid', root);
  const rip = O(mid2, 'ripple'), rip2 = O(mid2, 'ripple');
  const dot = O(mid2, 'dot');
  const cur = O(mid2, 'cursor', cursorSVG(2.3)); cur.in.style.transform = 'translate(-6px,-6px)';
  const L1 = line(mid2, 'Tæller hele', TALL ? 150 : 128, 'var(--ink)');
  const L2 = line(mid2, '<span class="hot">dit bud?</span>', TALL ? 150 : 128, 'var(--ink)');
  const ty = TALL ? -470 : -330, lh = TALL ? 150 : 124;
  return t => {
    b1.style.transform = `translate(${Math.sin(t * .9) * 60}px,${Math.cos(t * .7) * 50}px)`;
    b2.style.transform = `translate(${Math.cos(t * .8) * 70}px,${Math.sin(t * .6) * 40}px)`;
    // camera: diagonal dolly into the centre card, then a slow push
    const a = E.out4(prog(t, 0, 1.0)), push = E.io3(prog(t, 1.0, 2.7)), out = E.in4(prog(t, 2.45, 2.85));
    S(cam, { x: lerp(TALL ? 250 : 420, 0, a), y: lerp(TALL ? 420 : 250, 0, a) + push * 30, s: lerp(.82, 1, a) + push * .16 + out * .5 });
    S(plane, { rx: lerp(58, 46, a) - push * 8, rz: lerp(-30, -16, a) + push * 5 });
    const press = t < 1.0 ? 0 : Math.exp(-(t - 1.0) * 9) * Math.cos((t - 1.0) * 22);
    plane.style.filter = `blur(${(push * 9 + out * 14).toFixed(2)}px)`; plane.style.opacity = (1 - push * .35).toFixed(3);
    cards.forEach((c, i) => {
      const t0 = -0.3 + c.d * 0.085 + rnd(i) * .08, p = prog(t, t0, t0 + .6);
      const s = SPR(p) * (c.centre ? 1 - press * .09 : 1), float = Math.sin(t * 1.6 + i) * 10;
      S(c.k, { x: c.x, y: c.y, z: lerp(-420, c.centre ? 46 : float, E.out4(p)) - (c.centre ? press * 60 : press * 26 * Math.exp(-c.d)), s, o: prog(t, t0, t0 + .12) });
    });
    // cursor arcs in from bottom right, clicks at 1.0, leaves
    const cp = E.out4(prog(t, 0.3, 0.97)), cl = E.in3(prog(t, 1.2, 1.65));
    S(cur, { x: lerp(TALL ? 520 : 760, 0, cp) + cl * 700, y: lerp(TALL ? 760 : 520, 0, cp) - Math.sin(cp * Math.PI) * 190 + cl * 420,
      s: 1 - Math.max(0, press) * .22, rz: lerp(24, 0, cp), o: prog(t, .3, .4) * (1 - prog(t, 1.5, 1.65)) });
    const r1 = E.out4(prog(t, 1.0, 1.7)), r2 = E.out4(prog(t, 1.08, 1.95));
    S(rip, { s: r1 * 4.4, o: t < 1 ? 0 : (1 - r1) * .9 }); S(rip2, { s: r2 * 7, o: t < 1.08 ? 0 : (1 - r2) * .5 });
    // the click leaves a dot = "dit bud". It moves to the ring position and then swallows the frame
    const dp = SPR(prog(t, 1.0, 1.55)), mv = E.io3(prog(t, 1.15, 1.9)), grow = E.in4(prog(t, 2.42, 2.82));
    const beat = 1 + Math.max(0, Math.sin((t - 1.5) * Math.PI * 4)) * .07 * (t > 1.5 ? 1 : 0);
    S(dot, { y: mv * RY, s: dp * beat * (1 + mv * .5) + grow * (BIG / 50 + 1), o: t < 1 ? 0 : 1 });
    words(L1, t, 1.25, 0.25, 2.3); words(L2, t, 1.75, 0.1, 2.36);
    S(L1.o, { y: ty }); S(L2.o, { y: ty + lh });
  };
} };

// ---------- B + C: the ring (2.75 - 9.45) ----------
SC.ring = { a: 2.75, b: 9.45, build: root => {
  root.style.background = 'var(--dark)';
  const glow = el('div', 'fill', root);
  const mid = el('div', 'mid persp', root);
  const shake = el('div', 'o', mid); shake.style.transformStyle = 'preserve-3d';
  const tilt = el('div', 'o', shake); tilt.style.transformStyle = 'preserve-3d';
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (blur) => {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ring'); s.setAttribute('width', 2); s.setAttribute('height', 2);
    if (blur) { s.style.filter = `blur(${blur}px)`; s.style.mixBlendMode = 'screen'; }
    const g = n => { const c = document.createElementNS(NS, n); s.appendChild(c); return c; };
    const o = { s, ticks: g('g'), outer: g('circle'), main: g('circle'), chunkG: g('g'), heal: g('circle'), spark: g('circle') };
    o.chunk = document.createElementNS(NS, 'circle'); o.chunkG.appendChild(o.chunk);
    [o.outer, o.main, o.chunk, o.heal].forEach(c => { c.setAttribute('fill', 'none'); });
    tilt.appendChild(s); return o;
  };
  const G2 = mk(46), G1 = mk(14), R = mk(0);
  // dial ticks (sharp layer only)
  for (let i = 0; i < 72; i++) { const l = document.createElementNS(NS, 'line'); const big = i % 6 === 0;
    l.setAttribute('x1', 0); l.setAttribute('x2', 0); l.setAttribute('y1', -(RR + 64)); l.setAttribute('y2', -(RR + 64 + (big ? 26 : 12)));
    l.setAttribute('stroke', '#f2ede4'); l.setAttribute('stroke-width', big ? 3 : 2); l.setAttribute('transform', `rotate(${i * 5})`); R.ticks.appendChild(l); }
  const shards = Array.from({ length: 22 }, (_, i) => { const s = O(tilt, 'shard'); s.in.style.background = i % 3 ? '#ff5a36' : '#f2ede4'; return s; });
  const waves = [0, 1, 2].map(() => { const w = O(tilt, ''); w.in.style.cssText = `width:${RR * 2}px;height:${RR * 2}px;border-radius:50%;border:5px solid #ffb190`; return w; });
  const orbit = Array.from({ length: 14 }, (_, i) => { const p = O(tilt, ''); p.in.style.cssText = `width:${6 + rnd(i) * 8}px;height:${6 + rnd(i) * 8}px;border-radius:50%;background:${i % 4 ? '#ff8a5c' : '#fff'};box-shadow:0 0 14px #ff7a4a`; return p; });
  const cap = O(tilt, 'cap', 'Dit bud'); cap.in.style.color = '#f2ede4';
  const minus = O(tilt, 'cap', '− margin'); minus.in.style.cssText += 'color:#ff5a36;font-size:30px;letter-spacing:.12em';
  const flip = O(tilt, ''); flip.style.transformStyle = 'preserve-3d'; flip.in.style.transformStyle = 'preserve-3d';
  const pA = el('div', 'pill glabel', flip.in, 'Fra Google'); pA.style.cssText += 'color:#1a0dab';
  const pB = el('div', 'pill glabel', flip.in, 'Fra Webleads'); pB.style.cssText += 'color:#1a0dab;position:absolute;left:50%;top:0;transform:translateX(-50%);font-size:' + (TALL ? 50 : 34) + 'px';
  pA.style.fontSize = (TALL ? 50 : 34) + 'px';
  if (!TALL) { cap.in.style.fontSize = '28px'; }
  const slot = O(shake, ''); slot.in.style.cssText = `width:${RR * 2.5}px;height:16px;border-radius:8px;background:#f2ede4;box-shadow:0 0 30px rgba(242,237,228,.5)`;
  const slotL = O(shake, 'cap', 'Auktionen'); slotL.in.style.cssText += 'color:#f2ede4;font-size:' + (TALL ? 34 : 26) + 'px';
  const gl = el('div', 'glitch', root);
  const txt = el('div', 'mid', root);
  const ink = '#f2ede4';
  const B1 = line(txt, 'Googles egen CSS', HS, ink), B2 = line(txt, 'trækker en <span style="color:#ff5a36">margin</span>', HS, ink);
  const B3 = line(txt, 'fra dit bud,', HS, ink), B4 = line(txt, 'før det kommer med', HS, ink), B5 = line(txt, 'i auktionen.', HS, ink);
  const C1 = line(txt, 'Med <span style="color:var(--hot)">Webleads Shopping</span>', HS, ink), C2 = line(txt, 'tæller hele buddet.', HS, ink);
  const GA = -80, GL = 72;                       // the margin: 72 degrees of the ring, starting at -80
  const mida = (GA + GL / 2) * Math.PI / 180;
  const HIT = 4.25, HEAL0 = 7.3, HEAL1 = 8.0;
  return t => {
    // ring geometry: starts as a disc that covers the frame (from the dot), ends the same way (zoom-through)
    const inP = E.outExpo(prog(t, 2.82, 3.7)), inI = E.out4(prog(t, 2.86, 3.5));
    const outP = E.in4(prog(t, 8.82, 9.42));
    let ro = lerp(BIG, RR + RW / 2, inP), ri = lerp(0, RR - RW / 2, inI);
    ro = lerp(ro, BIG, outP); ri = lerp(ri, 0, E.in3(prog(t, 8.95, 9.42)));
    ri = Math.min(ri, ro - 2);
    const r = (ro + ri) / 2, sw = ro - ri, c = 2 * Math.PI * r;
    const stable = prog(t, 3.3, 3.8) * (1 - prog(t, 8.7, 8.95));
    const healed = prog(t, HEAL1, HEAL1 + .01), broken = t >= HIT && t < HEAL1;
    const hp = E.io3(prog(t, HEAL0, HEAL1));
    const pulse = 1 + (t > HEAL1 ? Math.exp(-(t - HEAL1) * 5) * .5 : 0);
    const dim = broken ? lerp(1, .5, prog(t, HIT, HIT + .3)) + hp * .5 : 1;
    const flick = broken && t < HIT + .5 ? (rnd(Math.floor(t * 30)) > .5 ? 1 : .55) : 1;
    // the chunk after the hit: thrown out along its normal, then falls and spins
    const q = t - HIT, th = Math.max(0, q);
    const cdx = Math.cos(mida) * (th * 300 + (1 - Math.exp(-th * 8)) * 60), cdy = Math.sin(mida) * (th * 300 + (1 - Math.exp(-th * 8)) * 60) + th * th * 900;
    const co = t < HIT ? 1 : 1 - prog(t, HIT + .45, HIT + 1.0);
    [G2, G1, R].forEach((L, li) => {
      const col = li === 2 ? (healed ? '#ff7a4a' : '#e0552b') : '#ff5a2a';
      L.main.setAttribute('r', r); L.main.setAttribute('stroke-width', sw * (li === 0 ? 1.3 : 1));
      L.main.setAttribute('stroke', t < 3.0 || outP > 0 ? '#e0552b' : col);
      L.main.setAttribute('stroke-dasharray', `${c * (1 - GL / 360)} ${c}`); L.main.setAttribute('transform', `rotate(${GA + GL})`);
      L.main.style.opacity = (li === 2 ? 1 : (li === 1 ? .9 : .55) * stable) * dim * flick * (li === 2 ? 1 : pulse);
      L.chunk.setAttribute('r', r); L.chunk.setAttribute('stroke-width', sw);
      L.chunk.setAttribute('stroke', t < HIT ? L.main.getAttribute('stroke') : (li === 2 ? '#ff3b1f' : '#ff2a12'));
      L.chunk.setAttribute('stroke-dasharray', `${c * GL / 360 + (t < HIT ? 1 : 0)} ${c}`); L.chunk.setAttribute('transform', `rotate(${GA})`);
      L.chunkG.setAttribute('transform', t < HIT ? '' : `translate(${cdx} ${cdy}) rotate(${th * 70} ${Math.cos(mida) * r} ${Math.sin(mida) * r})`);
      L.chunkG.style.opacity = t >= HEAL0 ? 0 : co * (li === 2 ? 1 : stable);
      L.heal.setAttribute('r', r); L.heal.setAttribute('stroke-width', sw * (li === 0 ? 1.3 : 1)); L.heal.setAttribute('stroke', li === 2 ? (healed ? (outP > 0 ? '#e0552b' : '#ff7a4a') : '#ffd2bd') : '#ff7a3a');
      L.heal.setAttribute('stroke-dasharray', `${c * GL / 360 * hp + (healed ? 1 : 0)} ${c}`); L.heal.setAttribute('transform', `rotate(${GA})`);
      L.heal.style.opacity = t < HEAL0 ? 0 : (li === 2 ? 1 : stable * pulse);
      const sa = (GA + GL * hp) * Math.PI / 180;
      L.spark.setAttribute('cx', Math.cos(sa) * r); L.spark.setAttribute('cy', Math.sin(sa) * r); L.spark.setAttribute('r', sw * (li === 2 ? .62 : 1.5)); L.spark.setAttribute('fill', '#fff');
      L.spark.style.opacity = t > HEAL0 && t < HEAL1 + .08 ? 1 : 0;
      L.outer.setAttribute('r', RR + 118); L.outer.setAttribute('stroke', '#f2ede4'); L.outer.setAttribute('stroke-width', 2); L.outer.setAttribute('stroke-dasharray', '3 14');
      L.outer.style.opacity = li === 2 ? .22 * stable : 0; L.outer.setAttribute('transform', `rotate(${-t * 9})`);
      L.ticks.style.opacity = li === 2 ? .3 * stable * dim : 0; L.ticks.setAttribute('transform', `rotate(${t * 14 + (healed ? (t - HEAL1) * 40 : 0)})`);
    });
    // 3D attitude: gentle orbit, a coin flip at 6.45, flat during the two wipes
    const flipP = E.io5(prog(t, 6.35, 7.05));
    const jolt = t > HIT ? Math.exp(-(t - HIT) * 5) : 0;
    const drop = E.spring(1.2, 5)(prog(t, 5.78, 6.35)) * (1 - E.io3(prog(t, 6.35, 6.9)));
    const SY = RY + RR + (TALL ? 130 : 95), sIn = SPR(prog(t, 5.5, 6.0)), sOut = 1 - E.in3(prog(t, 6.3, 6.6));
    S(slot, { y: SY, sx: sIn * sOut, sy: 1 + (t > 5.95 ? Math.exp(-(t - 5.95) * 9) * 1.5 : 0), o: prog(t, 5.5, 5.6) * sOut * .9 });
    S(slotL, { y: SY + (TALL ? 58 : 44), o: prog(t, 5.6, 5.85) * sOut * .8, s: lerp(.8, 1, sIn) });
    S(tilt, { y: RY + Math.sin(t * 1.3) * 8 * stable + drop * (TALL ? 92 : 66), rx: (Math.sin(t * .9) * 13 + 10 + jolt * Math.sin(q * 30) * 8 + drop * 38) * stable, ry: (Math.cos(t * .7) * 17) * stable + flipP * 360, rz: -jolt * 9 * Math.cos(q * 17) * stable,
      s: 1 + (t > HEAL1 ? Math.exp(-(t - HEAL1) * 6) * .09 : 0) - jolt * .05 });
    const sh = t > HIT ? Math.exp(-(t - HIT) * 7) * 26 : 0;
    S(shake, { x: noise(t * 42, 1) * sh, y: noise(t * 42, 2) * sh, s: 1 + E.io3(prog(t, 3.0, 8.8)) * .06 });
    // inside the ring
    S(cap, { o: stable * prog(t, 3.5, 3.8) * (1 - prog(t, 6.3, 6.5)) * (broken ? .75 : 1), s: lerp(.8, 1, SPR(prog(t, 3.5, 4.0))), y: lerp(0, -4, jolt) });
    S(minus, { x: Math.cos(mida) * (RR + 10), y: Math.sin(mida) * (RR + 10) - E.out3(prog(t, HIT, HIT + 1.2)) * 90 - (TALL ? 0 : 0), o: prog(t, HIT + .05, HIT + .2) * (1 - prog(t, HIT + .9, HIT + 1.3)), s: lerp(.6, 1, SPR(prog(t, HIT, HIT + .5))) });
    const fp = E.spring(1.1, 5)(prog(t, 6.95, 7.6));
    pA.style.visibility = fp < .5 ? 'visible' : 'hidden'; pB.style.visibility = fp < .5 ? 'hidden' : 'visible';
    S(flip, { rx: fp < .5 ? fp * 180 : fp * 180 - 180, s: lerp(.5, 1, SPR(prog(t, 6.55, 7.0))) * (1 + outP * 3), o: prog(t, 6.55, 6.7) * (1 - prog(t, 8.8, 8.98)), z: 1 });
    // shards from the gap
    shards.forEach((s, i) => { const a = mida + (rnd(i) - .5) * 1.3, v = 300 + rnd(i + 5) * 700, x0 = Math.cos(GA * Math.PI / 180 + rnd(i + 2) * GL * Math.PI / 180) * RR, y0 = Math.sin(GA * Math.PI / 180 + rnd(i + 2) * GL * Math.PI / 180) * RR;
      const d = 1 - Math.exp(-th * 3.2);
      S(s, { x: x0 + Math.cos(a) * v * d, y: y0 + Math.sin(a) * v * d + th * th * 700, rz: th * (300 + rnd(i) * 900) * (i % 2 ? 1 : -1), s: (.5 + rnd(i + 8) * 1.3) * (1 - prog(th, .5, 1.1)), o: t < HIT ? 0 : 1 }); });
    waves.forEach((w, i) => { const a = HEAL1 + i * .14, p = E.out4(prog(t, a, a + 1.0)); S(w, { s: 1 + p * (1.3 + i * .9), o: t < a ? 0 : (1 - p) * .9 }); });
    orbit.forEach((p, i) => { const sp = (.5 + rnd(i) * .9) * (healed ? 2.4 : 1) , a = i * 2.3 + t * sp + (healed ? (t - HEAL1) * 1.5 : 0), rr = RR + 40 + rnd(i + 3) * 190;
      S(p, { x: Math.cos(a) * rr, y: Math.sin(a) * rr * .9, z: Math.sin(a * 1.7 + i) * 160, o: stable * (broken ? .35 : .95) * (.4 + .6 * rnd(i + 20)) }); });
    // background light + problem-beat glitch
    const warm = hp, k = (.16 + warm * .2 + (t > HEAL1 ? Math.exp(-(t - HEAL1) * 3) * .35 : 0)) * stable * (broken && !hp ? .55 : 1);
    glow.style.background = `radial-gradient(circle at 50% ${50 + RY / H * 100}%, rgba(255,96,48,${k.toFixed(3)}) 0, rgba(255,96,48,${(k * .35).toFixed(3)}) ${TALL ? 30 : 34}%, transparent ${TALL ? 62 : 70}%)`;
    gl.style.opacity = t > HIT && t < HIT + .42 ? (rnd(Math.floor(t * 30) + 3) > .35 ? 1 : 0) : 0;
    gl.style.transform = `translateY(${rnd(Math.floor(t * 30)) * 14}px)`;
    const gx = t > HIT && t < HIT + .4 ? (rnd(Math.floor(t * 30) + 9) - .5) * 44 : 0;
    txt.style.transform = `translateX(${gx}px)`;
    txt.style.textShadow = gx ? `${-gx * .5}px 0 #ff2a12, ${gx * .5}px 0 #20d0ff` : 'none';
    // copy
    words(B1, t, 3.0, 0.1, 4.62); words(B2, t, 3.72, 0.13, 4.66);
    S(B1.o, { y: TY }); S(B2.o, { y: TY + LH });
    words(B3, t, 4.78, 0.1, 6.3); words(B4, t, 5.25, 0.09, 6.33); words(B5, t, 5.78, 0.1, 6.36);
    const y3 = TALL ? TY - LH * .5 : TY - LH * .42, lh3 = TALL ? LH : LH * .92;
    S(B3.o, { y: y3 }); S(B4.o, { y: y3 + lh3 }); S(B5.o, { y: y3 + lh3 * 2 });
    words(C1, t, 7.0, 0.1, 8.78); words(C2, t, 8.0, 0.09, 8.8);
    S(C1.o, { y: TY }); S(C2.o, { y: TY + LH });
  };
} };

// ---------- D: op til 20% / flere klik (9.4 - 13.75) ----------
SC.pct = { a: 9.4, b: 13.75, build: root => {
  root.style.background = 'var(--accent)';
  const g = el('div', 'fill', root);
  const mid = el('div', 'mid persp', root);
  const world = el('div', 'o', mid); world.style.transformStyle = 'preserve-3d';
  const pulses = [0, 1, 2, 3].map(() => { const p = O(world, 'pulse'); p.in.style.cssText += 'width:400px;height:400px'; return p; });
  const curs = Array.from({ length: 30 }, (_, i) => { const c = O(world, 'cursor', cursorSVG(1.2 + rnd(i) * 1.8, '#fff', '#111')); const r = O(world, 'pulse'); r.in.style.cssText += 'width:120px;height:120px;border-color:#fff;border-width:5px'; return { c, r }; });
  const block = el('div', 'o', world);
  const opt = line(block, 'Op til', TALL ? 96 : 80, '#fff');
  const num = O(block, 'h num'); num.in.style.color = '#fff'; if (!TALL) num.in.style.fontSize = '330px';
  const mkcol = () => { const c = el('span', 'col', num.in), s = el('span', 'strip', c); for (let i = 0; i < 24; i++) el('span', '', s, String(i % 10)); return s; };
  const tens = mkcol(), ones = mkcol(); const pct = el('span', '', num.in, '%'); pct.style.display = 'inline-block';
  const bil = line(block, 'billigere.', TALL ? 124 : 100, '#fff');
  const flat = el('div', 'mid', root); flat.style.transformStyle = 'flat';
  const D1 = line(flat, 'Samme klik.', HS, '#fff');
  const F1 = line(flat, 'Eller flere klik', TALL ? 108 : 92, '#fff'), F2 = line(flat, 'for samme budget.', TALL ? 108 : 92, '#111');
  const fine = O(flat, 'fine', 'Google oplyser ikke marginens størrelse; 20% er branchens skøn. Hvor meget du får ud af det, afhænger af auktionen.');
  if (!TALL) fine.in.style.cssText += 'width:1200px;font-size:23px';
  const NH = TALL ? 430 : 330;
  return t => {
    const l = t - 9.4;
    g.style.background = `radial-gradient(circle at ${50 + Math.sin(t) * 10}% ${42 + Math.cos(t * .8) * 6}%, rgba(255,150,100,${(prog(t, 9.4, 9.9) * .6).toFixed(3)}) 0, transparent 55%), radial-gradient(circle at 50% 120%, rgba(120,30,5,${(prog(t, 9.4, 9.9) * .5).toFixed(3)}) 0, transparent 60%)`;
    S(world, { rx: Math.sin(t * 1.1) * 5, ry: Math.cos(t * .9) * 7, s: 1 + prog(t, 9.4, 13.7) * .05 });
    pulses.forEach((p, i) => { const ph = ((t * .9 + i / 4) % 1); S(p, { y: TALL ? 0 : 20, s: .6 + E.out2(ph) * 4.2, o: (1 - ph) * .5 * prog(t, 9.6, 10.2) }); });
    // 0 -> 20, odometer
    const bk = E.outBack(.9);
    const ten = 12 * bk(E.out3(prog(t, 10.0, 10.72))), one = 20 * bk(E.out3(prog(t, 10.0, 11.02)));
    ones.style.transform = `translateY(${(-one * NH).toFixed(1)}px)`; tens.style.transform = `translateY(${(-ten * NH).toFixed(1)}px)`;
    const nin = SPR(prog(t, 9.95, 10.6)), land = t > 11.0 ? Math.exp(-(t - 11.0) * 7) * Math.cos((t - 11) * 20) : 0;
    const up = E.io5(prog(t, 11.7, 12.25));
    S(num, { y: TALL ? 0 : 6, s: lerp(.5, 1, nin) * (1 + land * .05), o: prog(t, 9.95, 10.1) });
    S(pct, { s: SPR(prog(t, 10.75, 11.3)), rz: lerp(-30, 0, SPR(prog(t, 10.75, 11.3))), o: prog(t, 10.75, 10.85) });
    words(opt, t, 9.95, .1); S(opt.o, { y: TALL ? -262 : -206, x: 0 });
    words(bil, t, 11.0, .1); S(bil.o, { y: TALL ? 270 : 214 });
    S(block, { y: lerp(TALL ? -40 : 60, TALL ? -350 : -150, up), x: lerp(0, TALL ? 0 : -430, up), s: lerp(1, TALL ? .62 : .72, up), z: 40 });
    words(D1, t, 9.5, .12, 11.62); S(D1.o, { y: TALL ? -500 : -400 });
    words(F1, t, 12.0, .09, 13.42); words(F2, t, 12.3, .09, 13.45);
    S(F1.o, { y: TALL ? 130 : -20, x: TALL ? 0 : 400 }); S(F2.o, { y: TALL ? 250 : 84, x: TALL ? 0 : 400 });
    if (!TALL) { F1.o.in.style.fontSize = '82px'; F2.o.in.style.fontSize = '82px'; }
    S(fine, { y: TALL ? 590 : 455, o: prog(t, 10.0, 10.3) * .98 });
    // cursors: a few drift early; at 12.0 they burst out of the centre and click
    curs.forEach(({ c, r }, i) => {
      const early = i < 7, t0 = early ? 9.6 + i * .12 : 12.0 + (i - 7) * .022, p = prog(t, t0, t0 + (early ? .75 : .55)), a = i * 2.399 + .5, rad = (early ? 470 : 430) + rnd(i + 1) * (TALL ? 420 : 620);
      const sx = TALL ? 1 : 1.45, sy = TALL ? 1.5 : .8;
      const d = E.out4(p), drift = (t - t0) * 26;
      let ex, ey;
      if (TALL) { const top = i % 2; ex = (rnd(i + 1) - .5) * 1000; ey = top ? -(640 + rnd(i + 2) * 260) : 700 + rnd(i + 2) * 210; }
      else if (!early && i % 3 === 0) { ex = (rnd(i + 1) - .5) * 1700; ey = -(425 + rnd(i + 2) * 90); }
      else { ex = (i % 2 ? 1 : -1) * (790 + rnd(i + 1) * 150); ey = (rnd(i + 2) - .5) * 900; }
      const x = ex * (d + drift / 900), y = ey * (d + drift / 900), z = lerp(-900, -220 + rnd(i + 4) * 240, d);
      const clk = t0 + .55 + rnd(i) * .5, cp = t > clk ? Math.exp(-(t - clk) * 10) : 0;
      S(c, { x, y, z, s: SPR(p) * (1 - cp * .25), rz: lerp(160, -8 + rnd(i) * 16, E.out4(p)), o: prog(t, t0, t0 + .1) * (1 - prog(t, 13.35, 13.55)) });
      const rp = E.out4(prog(t, clk, clk + .6)); S(r, { x, y, z, s: .2 + rp * 1.6, o: t < clk ? 0 : (1 - rp) * .9 });
    });
  };
} };

// ---------- E: Gratis. (13.5 - 16.95) ----------
SC.gratis = { a: 13.5, b: 16.95, build: root => {
  root.style.background = 'var(--bg)';
  const b1 = el('div', 'blob', root); b1.style.cssText += 'width:1000px;height:1000px;background:#f8c4ab;left:-300px;top:-260px';
  const b2 = el('div', 'blob', root); b2.style.cssText += 'width:900px;height:900px;background:#f8e2a8;right:-300px;bottom:-260px';
  const mid = el('div', 'mid persp', root);
  const world = el('div', 'o', mid); world.style.transformStyle = 'preserve-3d';
  const cur = O(mid, 'cursor', cursorSVG(3, '#111', '#fff')); cur.in.style.transform = 'translate(-8px,-8px)';
  const G = O(world, 'h', 'Gratis.'); G.in.style.cssText += `font-size:${TALL ? 330 : 360}px;color:var(--accent);letter-spacing:-.055em`;
  const gu = split(G.in, 'chars');
  const chk = '<i><svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  const chips = (OPT.chips || ['Intet abonnement', 'Intet gebyr pr. klik', 'Vi klarer skiftet']).map(s => O(world, 'chip', chk + s));
  if (!TALL) chips.forEach(c => c.in.style.fontSize = '34px');
  const CP = TALL ? [[-110, 90, -4], [120, 240, 3], [0, 390, -2]] : [[-600, 250, -4], [-150, 266, 3], [440, 250, -2]];
  return t => {
    root.style.clipPath = `circle(${(E.outExpo(prog(t, 13.5, 14.15)) * (BIG + 20)).toFixed(1)}px at 50% 50%)`;
    b1.style.transform = `translate(${Math.sin(t) * 70}px,${Math.cos(t * .8) * 50}px)`; b2.style.transform = `translate(${Math.cos(t * .9) * 70}px,${Math.sin(t * .7) * 50}px)`;
    const out = E.in4(prog(t, 16.3, 16.75));
    S(world, { rx: Math.sin(t * 1.2) * 4 + 4, ry: Math.cos(t) * 6, s: 1 + prog(t, 13.5, 16.5) * .06 + out * .35, y: -out * 80 });
    world.style.filter = out > 0 ? `blur(${(out * 18).toFixed(1)}px)` : 'none'; world.style.opacity = (1 - out).toFixed(3);
    S(G, { y: TALL ? -200 : -110 });
    gu.forEach((s, i) => { const a = 13.62 + i * .055, p = prog(t, a, a + .7), sp = E.spring(1.3, 4.6)(p);
      S(s, { y: lerp(260, 0, sp), rz: lerp(i % 2 ? 14 : -14, 0, sp), s: lerp(.4, 1, sp), o: prog(t, a, a + .1), blur: lerp(14, 0, E.out3(prog(t, a, a + .25))) }); });
    chips.forEach((c, i) => { const a = 14.25 + i * .5, p = prog(t, a, a + .7), sp = SPR(p), P = CP[i];
      S(c, { x: P[0] + lerp(i % 2 ? 300 : -300, 0, sp), y: P[1] + lerp(160, 0, sp) + Math.sin(t * 2 + i * 2) * 6, z: 60 + i * 20, rz: lerp(i % 2 ? 18 : -18, P[2], sp), s: lerp(.6, 1, sp), o: prog(t, a, a + .12), blur: lerp(10, 0, prog(t, a, a + .25)) });
      const ic = c.in.firstChild; ic.style.transform = `scale(${E.spring(1.4, 4.5)(prog(t, a + .18, a + .7)).toFixed(3)})`; });
    // the cursor that clicks the scene open (seen on top of D for a moment)
    const cp = E.out4(prog(t, 13.2, 13.5)), cl = E.in3(prog(t, 13.62, 14.0));
    S(cur, { x: lerp(300, 0, cp) + cl * 900, y: lerp(500, 0, cp) + cl * 600, s: 1 - (t > 13.5 ? Math.exp(-(t - 13.5) * 12) * .25 : 0), o: 1 - prog(t, 13.9, 14.0) });
  };
} };

// ---------- F: logo lock-up (16.5 - 20) ----------
SC.logo = { a: 16.5, b: 20.01, build: root => {
  root.style.background = 'var(--dark)';
  const glow = el('div', 'fill', root);
  const mid = el('div', 'mid persp', root);
  const world = el('div', 'o', mid); world.style.transformStyle = 'preserve-3d';
  const parts = Array.from({ length: 26 }, (_, i) => { const p = O(world, ''); const s = 4 + rnd(i) * 9; p.in.style.cssText = `width:${s}px;height:${s}px;border-radius:50%;background:${i % 3 ? '#ff8a5c' : '#fff'};box-shadow:0 0 16px #ff7a4a`; return p; });
  const waves = [0, 1].map(() => { const w = O(world, ''); w.in.style.cssText = 'width:230px;height:230px;border-radius:50%;border:4px solid #ff9a70'; return w; });
  const tile = O(world, 'tile', `<svg width="170" height="170" viewBox="0 0 64 64"><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><polyline id="lw" points="12,24 20.5,45 31,29 41.5,45 51,18" pathLength="100"/><polyline id="la" points="42.2,24.4 51,18 53.5,28.6" pathLength="100"/></g></svg>`);
  const lw = tile.in.querySelector('#lw'), la = tile.in.querySelector('#la');
  const name = O(world, 'h', 'Webleads Shopping'); name.in.style.cssText += `font-size:${TALL ? 98 : 118}px;color:#f7f3ec;overflow:visible`;
  const nu = split(name.in, 'chars');
  const sweepHost = O(world, ''); sweepHost.in.style.cssText = `width:${TALL ? 1000 : 1150}px;height:170px;overflow:hidden;-webkit-mask-image:linear-gradient(#000,#000)`;
  const tag = O(world, 'tag2', OPT.cta || 'Skift gratis');
  const url = O(world, 'url', 'webleads.dk/services/google-css');
  const Y0 = TALL ? -215 : -190;
  return t => {
    root.style.clipPath = t < 17.2 ? `circle(${(E.outExpo(prog(t, 16.5, 17.1)) * (BIG + 20)).toFixed(1)}px at 50% 50%)` : 'none';
    const k = prog(t, 16.8, 17.4) * .5 + (t > 17.0 ? Math.exp(-(t - 17.0) * 3) * .35 : 0) + Math.sin(t * 2) * .03;
    glow.style.background = `radial-gradient(circle at 50% ${50 + Y0 / H * 100}%, rgba(255,96,48,${(k * .75).toFixed(3)}) 0, rgba(255,96,48,${(k * .25).toFixed(3)}) 26%, transparent 62%)`;
    S(world, { rx: Math.sin(t * 1.1) * 3.5, ry: Math.cos(t * .9) * 5, s: 1 + E.out2(prog(t, 16.6, 20)) * .07 });
    // dot -> rounded tile
    const p = E.spring(1.2, 5)(prog(t, 16.62, 17.3)), sq = E.out4(prog(t, 16.75, 17.1));
    tile.in.style.borderRadius = lerp(50, 25, sq) + '%';
    S(tile, { y: lerp(0, Y0, E.io3(prog(t, 16.9, 17.5))), s: lerp(.12, 1, p), rz: lerp(-90, 0, E.out4(prog(t, 16.62, 17.2))), z: 30 });
    lw.style.strokeDasharray = `${E.io3(prog(t, 16.95, 17.45)) * 100} 100`; lw.style.opacity = t > 16.95 ? 1 : 0;
    la.style.strokeDasharray = `${E.out3(prog(t, 17.4, 17.6)) * 100} 100`; la.style.opacity = t > 17.4 ? 1 : 0;
    waves.forEach((w, i) => { const a = 17.0 + i * .16, q = E.out4(prog(t, a, a + 1.1)); S(w, { y: lerp(0, Y0, E.io3(prog(t, 16.9, 17.5))), s: 1 + q * (3 + i * 2), o: t < a ? 0 : (1 - q) * .8 }); });
    S(name, { y: Y0 + (TALL ? 240 : 228) });
    nu.forEach((s, i) => { const a = 17.3 + i * .028, q = prog(t, a, a + .6), sp = SPR(q); S(s, { y: lerp(90, 0, sp), o: prog(t, a, a + .12), blur: lerp(12, 0, E.out3(prog(t, a, a + .28))), s: lerp(.7, 1, sp) }); });
    S(tag, { y: Y0 + (TALL ? 380 : 352), s: SPR(prog(t, 17.95, 18.5)), o: prog(t, 17.95, 18.08) });
    S(url, { y: Y0 + (TALL ? 490 : 446) + lerp(24, 0, E.out3(prog(t, 18.3, 18.8))), o: prog(t, 18.3, 18.7) });
    S(sweepHost, { y: Y0 + (TALL ? 240 : 228), o: 0 });
    // light sweep over the name: brighten letters as a band passes
    const sw = lerp(-.2, 1.2, E.io3(prog(t, 18.5, 19.3)));
    nu.forEach((s, i) => { const d = Math.abs(i / (nu.length - 1) - sw); s.style.color = d < .14 ? `rgb(255,${Math.round(lerp(190, 243, d / .14))},${Math.round(lerp(150, 236, d / .14))})` : '#f7f3ec'; s.style.textShadow = d < .14 ? `0 0 ${Math.round((1 - d / .14) * 34)}px rgba(255,140,90,.9)` : 'none'; });
    parts.forEach((pt, i) => { const a = i * 2.4 + t * (.25 + rnd(i) * .4), burst = E.out4(prog(t, 17.0, 17.9)), rr = (220 + rnd(i + 2) * (TALL ? 700 : 900)) * burst;
      S(pt, { x: Math.cos(a) * rr * (TALL ? .8 : 1.3), y: Y0 * (1 - burst * .6) + Math.sin(a) * rr * (TALL ? 1.2 : .6), z: Math.sin(i * 3 + t) * 300, o: prog(t, 17.0, 17.1) * (.25 + rnd(i + 7) * .6) }); });
  };
} };

// ---------- overlay: grain, vignette, flashes ----------
window.overlay = stage => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(rnd(i * .37 + 1.3) * 255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const g = el('div', '', stage); g.id = 'grain'; g.style.backgroundImage = `url(${c.toDataURL()})`;
  const v = el('div', '', stage); v.id = 'vig';
  const f = el('div', '', stage); f.id = 'flash';
  const hits = OPT.hits || [];
  return t => {
    const fr = Math.floor(t * FPS + 1e-6);
    g.style.transform = `translate(${Math.floor(rnd(fr) * 180)}px,${Math.floor(rnd(fr + 99) * 180)}px)`;
    let o = 0, col = '#fff';
    hits.forEach(([a, s, cl]) => { if (t >= a && t < a + .5) { const k = Math.exp(-(t - a) * 9) * s; if (k > o) { o = k; col = cl; } } });
    f.style.background = col; f.style.opacity = o.toFixed(3);
  };
};

// ---------- real Google screenshots (taken 9 Dec 2026, search "massagestol") ----------
const IMG = { two: ['img/to-kort.png', 538, 732], row: ['img/karrusel.png', 1568, 595], bar: ['img/soegefelt.png', 1568, 91] };
const CROP = {
  webleads: ['two', 1, 3, 260, 729], google: ['two', 277, 3, 260, 729],                 // the two hero ads, full cards
  lblWebleads: ['two', 14, 674, 190, 46], lblGoogle: ['two', 290, 674, 156, 46],       // only the last line
  row: i => ['row', [34, 221, 408, 596, 783, 971, 1158, 1346][i], 92, 176, 495],
  logo: ['bar', 14, 14, 160, 62], search: ['bar', 228, 0, 1340, 91],
};
// a piece of a screenshot as a centred element, k = display scale
function shot(parent, crop, k = 1, radius = 0, shadow = true) {
  const [img, sx, sy, sw, sh] = crop, [src, iw, ih] = IMG[img];
  const o = O(parent, 'shot');
  o.in.style.cssText += `width:${sw * k}px;height:${sh * k}px;background-image:url(${src});background-size:${iw * k}px ${ih * k}px;background-position:${-sx * k}px ${-sy * k}px;border-radius:${radius}px;` + (shadow ? 'box-shadow:0 34px 60px -22px rgba(20,20,40,.38),0 3px 10px rgba(20,20,40,.1);' : '');
  o.w = sw * k; o.h = sh * k;
  return o;
}
