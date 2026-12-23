// Small deterministic motion toolkit: everything on screen is a pure function of time t (seconds).
const Q = new URLSearchParams(location.search);
const FMT = Q.get('fmt') || 'tall', SCALE = +(Q.get('scale') || 1);
const TALL = FMT !== 'wide';
const W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080;
const FPS = 30;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 between a and b
const mix = (t, a, b, from, to, e = E.io3) => lerp(from, to, e(prog(t, a, b)));
const E = {
  lin: x => x,
  in2: x => x * x, out2: x => 1 - (1 - x) ** 2,
  in3: x => x ** 3, out3: x => 1 - (1 - x) ** 3, io3: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2,
  in4: x => x ** 4, out4: x => 1 - (1 - x) ** 4,
  in5: x => x ** 5, out5: x => 1 - (1 - x) ** 5, io5: x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
  inExpo: x => x <= 0 ? 0 : 2 ** (10 * x - 10), outExpo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x),
  ioExpo: x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2,
  outBack: (s = 1.7) => x => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
  inBack: (s = 1.7) => x => (s + 1) * x ** 3 - s * x ** 2,
  // damped spring 0 -> 1 with overshoot; f = oscillations, d = damping
  spring: (f = 2.2, d = 6) => x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-d * x) * Math.cos(f * Math.PI * 2 * x) * (1 - x),
};
// deterministic pseudo-random
const rnd = i => { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise = (x, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i + seed * 57), rnd(i + 1 + seed * 57), u) * 2 - 1; };

function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
// set transform/opacity/blur in one go
function S(e, p) {
  const x = p.x || 0, y = p.y || 0, z = p.z || 0;
  let tr = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px)`;
  if (p.rz) tr += ` rotateZ(${p.rz.toFixed(3)}deg)`;
  if (p.ry) tr += ` rotateY(${p.ry.toFixed(3)}deg)`;
  if (p.rx) tr += ` rotateX(${p.rx.toFixed(3)}deg)`;
  if (p.s != null || p.sx != null || p.sy != null) tr += ` scale(${(p.sx ?? p.s ?? 1).toFixed(4)},${(p.sy ?? p.s ?? 1).toFixed(4)})`;
  if (p.skx) tr += ` skewX(${p.skx.toFixed(3)}deg)`;
  e.style.transform = tr;
  if (p.o != null) e.style.opacity = clamp(p.o).toFixed(3);
  if (p.blur != null) e.style.filter = p.blur > 0.05 ? `blur(${p.blur.toFixed(2)}px)` : 'none';
}
// split text into spans (chars or words); each unit sits in a mask if mask=true. Returns the inner spans.
function split(e, by = 'chars', mask = false) {
  const text = e.textContent; e.textContent = '';
  const out = [];
  text.split(/(\s+)/).forEach(word => {
    if (!word) return;
    if (/^\s+$/.test(word)) { e.appendChild(document.createTextNode(' ')); return; }
    const w = el('span', 'w', e); w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
    const units = by === 'chars' ? [...word] : [word];
    units.forEach(u => {
      let host = w;
      if (mask) { host = el('span', 'm', w); host.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding:.12em .02em .16em;margin:-.12em -.02em -.16em'; }
      const s = el('span', 'u', host, null); s.textContent = u; s.style.display = 'inline-block'; s.style.willChange = 'transform';
      out.push(s);
    });
  });
  return out;
}

// Scene registry: each scene builds its DOM once and draws as a function of time.
const scenes = [];
function scene(a, b, build) { scenes.push({ a, b, build }); }
let stage;
window.ready = () => {
  stage = document.getElementById('stage');
  stage.style.cssText += `;width:${W}px;height:${H}px;transform:scale(${SCALE});transform-origin:0 0`;
  document.documentElement.style.setProperty('--u', (TALL ? 1 : 1) + '');
  scenes.forEach((s, i) => {
    s.root = el('div', 'scene', stage); s.root.style.zIndex = s.z ?? i; s.root.style.display = 'block';
    s.draw = s.build(s.root, s) || (() => {});
  });
  if (window.overlay) window.overlayDraw = window.overlay(stage);
};
window.render = t => {
  scenes.forEach(s => {
    const on = t >= s.a && t < s.b;
    s.root.style.display = on ? 'block' : 'none';
    if (on) s.draw(t, t - s.a, prog(t, s.a, s.b));
  });
  if (window.overlayDraw) window.overlayDraw(t);
};
