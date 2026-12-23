// Sound design + music bed for the v3 film, synthesised from scratch (no samples) so it is free to use.
// 120 BPM: every beat is 0.5 s and every hit below sits on a movement in the picture.
// Usage: node scripts/video/v3/lyd.mjs out.wav
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const SR = 48000, DUR = +(process.argv[4] || 20), N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N), VL = new Float32Array(N), VR = new Float32Array(N); // dry + reverb send
let OFF = 0; let seed = 7; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12);
// render fn(i, tLocal) for dur seconds at t0; pan -1..1; send = reverb amount
function put(t0, dur, gain, pan, send, fn) {
  const a = Math.max(0, Math.round((t0 + OFF) * SR)), n = Math.round(dur * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n && a + i < N; i++) { const v = fn(i / SR, i); L[a + i] += v * gl; R[a + i] += v * gr; if (send) { VL[a + i] += v * gl * send; VR[a + i] += v * gr * send; } }
}
const lp = () => { let y = 0; return (x, c) => (y += c * (x - y)); };            // one-pole low-pass, c = 0..1
const svf = () => { let lo = 0, bd = 0; return (x, f, q) => { const k = 2 * Math.sin(Math.PI * Math.min(f, 11000) / SR); lo += k * bd; const hi = x - lo - q * bd; bd += k * hi; return { lo, bd, hi }; }; };
const ad = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d);

const kick = (t, g = 1) => { let ph = 0; put(t, .38, .95 * g, 0, 0, x => { const f = 46 + 130 * Math.exp(-x * 32); ph += TAU * f / SR; return Math.sin(ph) * Math.exp(-x * 9) + (x < .004 ? rand() * .5 : 0); }); };
const hat = (t, g = 1, d = .03, pan = .25) => { const f = svf(); put(t, .12, .16 * g, pan, .05, x => f(rand(), 9000, .6).hi * Math.exp(-x / d)); };
const clap = (t, g = 1) => { const f = svf(); put(t, .3, .42 * g, 0, .35, x => { const e = Math.exp(-x * 22) + .7 * Math.exp(-Math.abs(x - .012) * 300) + .6 * Math.exp(-Math.abs(x - .024) * 300); return f(rand(), 1700, .5).bd * e; }); };
function bass(t, note, dur, g = 1) { let p1 = 0; const f = lp(), fr = hz(note); put(t, dur, .5 * g, 0, 0, x => { p1 += fr / SR; const saw = 2 * (p1 % 1) - 1, s = Math.sin(TAU * p1); return (s * .8 + f(saw, .05 + .25 * Math.exp(-x * 14)) * .6) * Math.min(1, x * 300) * Math.exp(-x * 2.2) * Math.min(1, (dur - x) * 80); }); }
function pluck(t, note, dur, g = 1, pan = 0, bright = 1) { let a = 0, b = 0; const f = lp(), fr = hz(note); put(t, dur, .2 * g, pan, .45, x => { a += fr * 1.004 / SR; b += fr * .996 / SR; const s = (2 * (a % 1) - 1) + (2 * (b % 1) - 1); return f(s, Math.min(1, (.03 + .55 * Math.exp(-x * 11)) * bright)) * ad(x, .004, dur * .45); }); }
function pad(t, notes, dur, g = 1, bright = .06) { notes.forEach((n, k) => { let a = 0, b = 0; const f = lp(), fr = hz(n); put(t, dur, .075 * g, (k / (notes.length - 1 || 1)) * 1.2 - .6, .6, x => { a += fr * 1.006 / SR; b += fr * .994 / SR; const s = (2 * (a % 1) - 1) + (2 * (b % 1) - 1); return f(s, bright) * Math.min(1, x / .25) * Math.min(1, (dur - x) / .5); }); }); }
function whoosh(t, dur, g = 1, f0 = 400, f1 = 5000, pan0 = -.6, pan1 = .6) { const f = svf(); const a = Math.round((t + OFF) * SR), n = Math.round(dur * SR);
  for (let i = 0; i < n && a + i < N; i++) { if (a + i < 0) continue; const x = i / n, e = Math.sin(Math.PI * x) ** 2, v = f(rand(), f0 * (f1 / f0) ** x, .35).bd * e * g * .55, p = pan0 + (pan1 - pan0) * x;
    L[a + i] += v * Math.cos((p + 1) * Math.PI / 4); R[a + i] += v * Math.sin((p + 1) * Math.PI / 4); VL[a + i] += v * .25; VR[a + i] += v * .25; } }
function riser(t, dur, g = 1) { const f = svf(); let ph = 0; put(t, dur, .5 * g, 0, .3, (x) => { const k = x / dur; ph += TAU * (180 * 4 ** k) / SR; return (f(rand(), 600 * 12 ** k, .3).bd * .8 + Math.sin(ph) * .22) * k * k; }); }
function impact(t, g = 1, bright = 0) { let ph = 0; const f = lp(); put(t, 1.6, 1.0 * g, 0, .5, x => { const fr = 34 + 70 * Math.exp(-x * 14); ph += TAU * fr / SR; return Math.sin(ph) * Math.exp(-x * 3.2) * .9 + f(rand(), .08 + bright * .3) * Math.exp(-x * (9 - bright * 4)) * .9; }); }
const click = (t, g = 1, pan = 0) => put(t, .05, .5 * g, pan, .15, x => (Math.sin(TAU * 2600 * x) * Math.exp(-x * 260) + Math.sin(TAU * 1150 * x) * Math.exp(-x * 160) * .7 + (x < .002 ? rand() : 0)));
const pop = (t, note = 72, g = 1, pan = 0) => { let ph = 0; const fr = hz(note); put(t, .14, .34 * g, pan, .3, x => { ph += TAU * fr * (1 + .5 * Math.exp(-x * 60)) / SR; return Math.sin(ph) * ad(x, .002, .035); }); };
const bell = (t, note, g = 1, pan = 0, d = 1.2) => { const fr = hz(note); put(t, d * 3, .16 * g, pan, .7, x => (Math.sin(TAU * fr * x) + .5 * Math.sin(TAU * fr * 2.76 * x) * Math.exp(-x * 6) + .25 * Math.sin(TAU * fr * 5.4 * x) * Math.exp(-x * 12)) * Math.exp(-x / d)); };
function glitch(t, dur, g = 1) { let h = 0, c = 0, ph = 0; put(t, dur, .5 * g, 0, .2, (x, i) => { if (i % 480 === 0) c = rand() > -.2 ? 1 : 0; if (i % 9 === 0) h = rand(); ph += TAU * (70 + 900 * Math.abs(Math.sin(i / 2400))) / SR; return (h * .6 + Math.sign(Math.sin(ph)) * .4) * c * Math.exp(-x * 4); }); }
function glide(t, dur, n0, n1, g = 1) { let ph = 0, p2 = 0; put(t, dur, .2 * g, 0, .5, x => { const k = x / dur, fr = hz(n0 + (n1 - n0) * k * k); ph += TAU * fr / SR; p2 += TAU * fr * 2.005 / SR; return (Math.sin(ph) + .4 * Math.sin(p2)) * Math.min(1, x * 20) * (.3 + .7 * k) * Math.min(1, (dur - x) * 40); }); }

// ---------------- score, in sections that can be shifted in time ----------------
const B = .5;
const sec = {};
sec.wall = () => {
// A (0 - 2.84): light, curious. D minor arpeggio, card pops, the click, the question.
[62, 65, 69, 72, 69, 65, 74, 72, 69, 65, 62].forEach((n, i) => pluck(i * .25, n + 12, .5, .5 + i * .03, Math.sin(i) * .5, .6));
for (let i = 0; i < 9; i++) pop(.06 + i * .085, 76 + (i * 5) % 12, .22, rand() * .7);      // wall builds
whoosh(.3, .7, .5, 500, 2600, .8, 0);                                                        // cursor flies in
click(1.0, 1.5); impact(1.0, .22, .3); bell(1.0, 74, .7);
[[1.25, 62], [1.5, 65], [1.75, 69], [1.85, 74]].forEach(([t, n]) => { pop(t, n + 12, .9); kick(t, .35); });
riser(2.0, .84, .9); whoosh(2.4, .5, .9, 300, 6000);
};
sec.ring = () => {
// B (2.84 - 6.4): the problem. Dark, sparse, sub pulse.
impact(2.84, 1.0); pad(2.84, [38, 50, 57, 62], 3.6, 1.0, .035);
for (let t = 3.0; t < 6.3; t += B) { kick(t, .55); bass(t, 26 + 12, .45, .7); }
for (let t = 4.5; t < 6.3; t += .25) hat(t, .5, .02, t % .5 ? .4 : -.4);
[3.0, 3.1, 3.2].forEach((t, i) => pop(t, 57 + i * 2, .6, -.2)); [3.72, 3.85, 3.98].forEach((t, i) => pop(t, 55 + i, .6, .2));
riser(3.85, .4, .6);
glitch(4.25, .45, 1.1); impact(4.25, 1.15, .6); whoosh(4.3, .9, .7, 3000, 200, .2, .7);       // the margin is torn off
for (let i = 0; i < 6; i++) click(4.3 + i * .05 + Math.abs(rand()) * .03, .5, .3 + i * .1);
[4.78, 4.88, 4.98].forEach((t, i) => pop(t, 53 - i, .55)); [5.25, 5.34, 5.43, 5.52].forEach((t, i) => pop(t, 52 + (i % 2), .5)); [5.78, 5.88].forEach((t, i) => pop(t, 50 - i * 2, .6));
bell(5.88, 50, .5, 0, .8);
// C (6.35 - 9.42): the switch. Tension turns into lift.
whoosh(6.3, .8, 1.0, 250, 4500, -.9, .9); riser(6.4, .6, .5);
pad(6.5, [41, 53, 57, 60, 65], 2.9, .7, .06);
for (let t = 6.5; t < 8.0; t += .25) bass(t, 29 + 12, .22, .75);
for (let t = 6.5; t < 8.0; t += B) kick(t, .7);
click(6.95, 1.0); whoosh(6.95, .4, .5, 1500, 5000, 0, 0); click(7.28, 1.3); bell(7.28, 77, .5);    // label flips to "Af Webleads Shopping"
[7.0, 7.1, 7.2].forEach((t, i) => pop(t, 65 + i * 2, .6));
glide(7.3, .7, 57, 81, 1.2); for (let i = 0; i < 12; i++) click(7.32 + i * .057, .25 + i * .03, .5 - i * .08); // the ring closes
impact(8.0, 1.2, 1); [77, 81, 84, 89].forEach((n, i) => bell(8.0 + i * .03, n, .8, i * .4 - .6, 1.4));
pad(8.0, [46, 58, 62, 65, 70], 1.5, .9, .1);
[8.0, 8.09, 8.18].forEach((t, i) => pop(t, 70 + i * 2, .7)); kick(8.0); kick(8.5, .8);
for (let t = 8.0; t < 9.4; t += .25) { bass(t, 34 + 12, .22, .8); hat(t + .125, .5); }
riser(8.5, .92, 1.2); whoosh(8.8, .64, 1.1, 300, 8000);
impact(9.42, 1.2, .8);
};
// D (9.42 - 13.5): the payoff. Full groove, bright.
const prog4 = [[41, [65, 69, 72, 77]], [36, [64, 67, 72, 76]], [38, [65, 69, 74, 77]], [34, [65, 70, 74, 77]]];   // F, C, Dm, Bb
function groove(t0, bars, full, g = 1) { for (let b = 0; b < bars * 4; b++) { const t = t0 + b * B, ch = prog4[Math.floor(b / 2) % 4];
  kick(t, g); if (full && b % 2) clap(t, .8 * g); hat(t + .25, .9 * g, .05); hat(t, .4 * g, .02, -.3); hat(t + .125, .3 * g, .02, .5); hat(t + .375, .3 * g, .02, -.5);
  bass(t, ch[0], .24, g); bass(t + .25, ch[0] + 12, .2, .8 * g);
  [0, 1, 2, 3].forEach(k => pluck(t + k * .125, ch[1][(k * 3 + b) % 4] + (k % 2 ? 12 : 0), .3, (full ? .75 : .5) * g, k % 2 ? .5 : -.5, full ? 1 : .6)); } }
sec.pct = () => {
groove(9.5, 2, true);
[9.5, 9.62].forEach((t, i) => pop(t, 77 + i * 4, .7));
for (let i = 0, t = 10.0; t < 11.03; i++, t += .028 + i * .0035) { click(t, .35, Math.sin(i) * .4); pop(t, 60 + i * .9, .25); }      // 0 -> 20 counts
pop(10.75, 89, .8); impact(11.0, .8, .9); bell(11.0, 89, .8); clap(11.0, 1);
whoosh(11.65, .6, .8, 500, 4000, 0, 0);
for (let i = 0; i < 23; i++) { pop(12.0 + i * .035, 72 + (i * 7) % 17, .4, rand()); }                                       // cursors burst out
[12.0, 12.09, 12.18, 12.3, 12.39, 12.48].forEach((t, i) => pop(t, 69 + i * 2, .5));
for (let i = 0; i < 16; i++) click(12.55 + Math.abs(rand()) * .85, .45, rand());                                            // ... and click
riser(12.9, .6, .8);
};
sec.gratis = () => {
// E (13.5 - 16.6): Gratis. Same groove, lighter.
click(13.5, 1.6); impact(13.5, .7, 1); whoosh(13.5, .6, .9, 800, 7000);
groove(13.5, 1.5, false, .85);
[77, 81, 84].forEach((n, i) => bell(13.64 + i * .05, n, .8, i * .5 - .5)); for (let i = 0; i < 7; i++) pop(13.62 + i * .055, 72 + i * 2, .5);
[14.25, 14.75, 15.25].forEach((t, i) => { whoosh(t - .05, .3, .4, 900, 3000, i % 2 ? .7 : -.7, 0); pop(t + .12, 74 + i * 3, .9); bell(t + .3, 86 + i * 2, .55, i % 2 ? .4 : -.4, .5); });
riser(15.9, .7, 1.0); whoosh(16.25, .55, 1.0, 400, 7000);
};
sec.logo = () => {
// F (16.6 - 20): the logo. One big landing, long tail.
impact(17.0, 1.25, .9); kick(17.0);
pad(16.95, [41, 53, 60, 65, 69, 72], 3.0, 1.5, .08); [77, 81, 84, 89, 93].forEach((n, i) => bell(17.0 + i * .045, n, .9, i * .3 - .6, 1.8));
glide(16.95, .5, 69, 81, .6);                                                                                                // the W is drawn
for (let i = 0; i < 16; i++) click(17.3 + i * .028, .2, -.6 + i * .08);                                                      // letters
pop(17.98, 84, .8); click(17.98, .6); bell(18.3, 93, .35, .3, .8);
whoosh(18.45, .9, .45, 2500, 9000, -.8, .8); bell(18.9, 96, .3, 0, 1.2);

};
const at = (off, f) => { OFF = off; f(); OFF = 0; };
const arp = (t0, n, g = .5) => [62, 65, 69, 72, 69, 65, 74, 72, 69, 65, 62, 65].slice(0, n).forEach((nn, i) => pluck(t0 + i * .25, nn + 12, .5, g + i * .02, Math.sin(i) * .5, .6));
const beat = (t0, t1, note = 38, g = .6) => { for (let t = t0; t < t1 - .01; t += B) { kick(t, g); bass(t, note, .45, g); hat(t + .25, .5 * g, .04); } };
const scores = {
  v3: () => { sec.wall(); sec.ring(); sec.pct(); sec.gratis(); sec.logo(); },
  // udkast 1: the real search result, "op til 25% mere", then the ring
  u1: () => {
    arp(0, 12); for (let i = 0; i < 8; i++) pop(.05 + i * .07, 74 + (i * 5) % 12, .25, i / 4 - 1);
    whoosh(0, 1.4, .5, 400, 2400, -.8, .3);
    [.85, .99, 1.13, 1.4, 1.54].forEach((t, i) => { pop(t, 62 + i * 2, .8); }); kick(.85, .4); kick(1.4, .4);
    whoosh(1.45, .5, .6, 2500, 6000, .2, .5); click(1.95, 1.1); bell(1.95, 81, .5);
    riser(2.2, .78, .8); whoosh(2.95, .8, .9, 4000, 300); impact(3.0, .7, .3);
    beat(3.0, 6.0); for (let t = 3.0; t < 6.0; t += .25) hat(t + .125, .3, .02, .4);
    [3.3, 3.39, 3.48, 3.57].forEach((t, i) => pop(t, 57 + i, .6)); impact(3.72, .35, .5);
    for (let i = 0, t = 3.8; t < 4.6; i++, t += .03 + i * .004) { click(t, .35, Math.sin(i) * .4); pop(t, 60 + i * .8, .25); }
    glitch(4.5, .3, .8); impact(4.5, .9, .7); pop(4.45, 84, .7); [4.35, 4.44].forEach(t => pop(t, 55, .5));
    whoosh(4.95, .45, .5, 2500, 6000, -.5, -.2); click(5.4, .9); for (let i = 0; i < 5; i++) pop(5.0 + i * .05, 60 + i, .4);
    riser(5.4, .97, 1.1);
    at(3.55, sec.ring); at(-.5, sec.gratis); at(-.5, sec.logo);
  },
  // udkast 2: the duel, dark and heavy, half-time until the switch
  u2: () => {
    whoosh(0, .5, .9, 300, 3000, -.9, 0); whoosh(.06, .5, .9, 300, 3000, .9, 0); impact(.28, 1.1, .2); clap(.3, .8);
    pad(0, [38, 45, 50, 53], 5.2, .8, .03);
    for (let t = 1.0; t < 5.0; t += 1) { kick(t, .8); bass(t, 26, .8, .8); hat(t + .5, .5, .05); }
    glide(1.0, .7, 50, 62, .7); pop(1.7, 74, .7, -.4); pop(1.72, 74, .7, .4);
    [2.45, 2.75, 3.15].forEach((t, i) => pluck(t, 62 - i * 2, .6, .7, 0, .4));
    whoosh(4.5, .45, .5, 2500, 6000, .2, .6); riser(4.4, .78, .9);
    glitch(5.2, .45, 1); impact(5.2, 1.2, .6); for (let i = 0; i < 9; i++) click(5.25 + i * .05, .5 - i * .04, Math.sin(i * 2));
    bass(5.2, 24, 1.3, 1); pad(5.3, [37, 44, 49], 1.6, .7, .02);
    whoosh(6.7, .45, .5, 2500, 6000, -.6, -.2); click(7.15, .9, -.4);
    glide(7.2, .5, 57, 69, .6); whoosh(7.6, .5, .8, 600, 5000, -.5, -.5); impact(7.9, .6, .7);
    bell(8.2, 81, .7, -.3); clap(8.2, .7); [8.67, 8.97, 9.27].forEach((t, i) => { click(t, 1, -.4); pop(t, 76 + i * 2, .6, -.4); });
    beat(8.0, 9.5, 38, .7);
    riser(9.4, .5, .7); whoosh(9.9, .5, .7, 800, 5000, .3, .5); pop(10.2, 81, .8, .4); click(10.2, 1, .4);
    glide(10.15, .65, 57, 74, .8); impact(10.8, 1.0, .8); bell(10.8, 86, .7, .3);
    groove(11.0, 1, true); whoosh(11.4, .5, .8, 600, 5000, .5, .5);
    [11.32, 11.57, 11.82, 12.42].forEach((t, i) => { click(t, 1, .4); pop(t, 79 + i, .6, .4); });
    riser(12.3, .68, .9); whoosh(12.85, .5, .8, 4000, 300);
    at(-.5, sec.gratis); at(-.5, sec.logo);
  },
  // udkast 3: the result first, bright and fast from the first frame
  u3: () => {
    impact(.2, .8, .9); bell(.2, 81, .6); groove(.5, 1, true); pop(.35, 76, .7); pop(.55, 79, .7); pop(1.1, 72, .8);
    riser(1.6, .74, .8);
    impact(2.35, .7, .9); groove(2.5, 1, true);
    for (let i = 0, t = 2.35; t < 3.9; i++, t += .05) { click(t, .3, Math.sin(i) * .6); if (i % 2 === 0) pop(t, 62 + i * .45, .28, Math.cos(i) * .6); }
    for (let i = 0; i < 16; i++) click(2.77 + i * .1, .7, Math.sin(i * 3) * .8);
    bell(3.9, 86, .8); clap(3.9, .9); impact(3.9, .5, .9);
    beat(4.5, 5.5, 38, .6); pluck(4.8, 74, .6, .9); pluck(5.05, 77, .8, .9);
    riser(5.2, .55, .8); whoosh(5.75, .7, .9, 3000, 400); impact(6.0, .7, .3);
    pad(6.0, [50, 57, 62, 65], 4.8, .9, .05); whoosh(5.95, .8, .5, 300, 2500, 0, 0);
    for (let t = 6.5; t < 10.5; t += .5) { hat(t + .25, .5, .04); if (Math.round(t * 2) % 2 === 0) kick(t, .55); }
    [6.2, 6.55].forEach((t, i) => pluck(t, 69 + i * 3, .6, .7));
    whoosh(6.9, .9, .7, 500, 4000, -.3, .3); click(8.2, .9); whoosh(7.7, .5, .5, 2500, 6000, -.4, .1);
    [8.15, 8.55, 9.0].forEach((t, i) => pluck(t, 65 - i * 2, .6, .7, 0, .5)); bass(8.15, 26, 1.0, .7);
    glide(9.3, .5, 62, 74, .8); pop(9.6, 84, .9); click(9.6, 1); bell(9.62, 88, .7);
    riser(10.0, .74, .9); whoosh(10.75, .55, .9, 400, 5000); impact(10.95, 1.0, .9);
    groove(11.0, 1, true); pop(11.3, 76, .8); bell(11.75, 81, .5);
    riser(12.3, .68, .8);
    at(-.5, sec.gratis); at(-.5, sec.logo);
  },
  // udkast 4: bed under the voice-over. Sparse, SFX on the moves, room for speech
  u4: () => {
    arp(0, 12, .35); for (let i = 0; i < 8; i++) pop(.05 + i * .07, 74 + (i * 5) % 12, .2, i / 4 - 1);
    whoosh(0, 1.4, .4, 400, 2400, -.8, .3); whoosh(1.45, .5, .4, 2500, 6000, .2, .5); click(1.95, .8);
    whoosh(2.95, .8, .6, 4000, 300); impact(3.0, .5, .3);
    beat(3.0, 7.0, 38, .45); for (let i = 0, t = 3.8; t < 4.6; i++, t += .03 + i * .004) click(t, .25, Math.sin(i) * .4);
    impact(4.5, .6, .7); pop(4.45, 84, .5); whoosh(5.75, .45, .4, 2500, 6000, -.5, -.2); click(6.2, .7);
    whoosh(7.25, .6, .8, 500, 5000, 0, 0); impact(7.75, .5, .2);
    pad(7.7, [38, 45, 50, 53], 5.4, .7, .03); for (let t = 8.0; t < 13.0; t += 1) { kick(t, .5); bass(t, 26, .7, .5); hat(t + .5, .35, .05); }
    whoosh(7.9, .5, .35, 2500, 6000, -.5, -.3); click(8.4, .7, -.4); glide(8.2, .7, 50, 62, .5);
    pop(9.8, 70, .7, .4); riser(9.9, .5, .5); glitch(10.45, .3, .7); impact(10.45, .9, .6); for (let i = 0; i < 7; i++) click(10.5 + i * .05, .4 - i * .04, Math.sin(i * 2));
    whoosh(11.2, .5, .4, 800, 4000, .4, .4); click(11.7, .6, .4);
    riser(12.5, .5, .6); whoosh(12.9, .6, .7, 400, 4000, -.8, -.2); pop(13.7, 81, .8, -.3); click(13.7, .9, -.3); bell(13.75, 86, .5, -.3);
    beat(13.0, 15.5, 38, .5); glide(14.1, .5, 57, 74, .7); impact(14.6, .5, .8); bell(15.05, 88, .6, .3); clap(15.05, .6);
    at(2.1, sec.gratis); at(2.1, sec.logo);
  },
};
(scores[process.argv[3] || 'v3'])();
// ---------------- reverb (Schroeder) + master ----------------
function verb(x, combs, aps) { const out = new Float32Array(N);
  combs.forEach(([d, fb]) => { const buf = new Float32Array(d); let k = 0, f = 0; for (let i = 0; i < N; i++) { const y = buf[k]; f += .35 * (y - f); buf[k] = x[i] + f * fb; k = (k + 1) % d; out[i] += y / combs.length; } });
  aps.forEach(d => { const buf = new Float32Array(d); let k = 0; for (let i = 0; i < N; i++) { const b = buf[k], y = -out[i] * .5 + b; buf[k] = out[i] + b * .5; out[i] = y; k = (k + 1) % d; } });
  return out; }
const wl = verb(VL, [[1557, .86], [1617, .85], [1491, .87], [1422, .88], [1277, .86]].map(([d, f]) => [Math.round(d * SR / 44100), f]), [225, 556, 441].map(d => Math.round(d * SR / 44100)));
const wr = verb(VR, [[1580, .86], [1640, .85], [1514, .87], [1445, .88], [1300, .86]].map(([d, f]) => [Math.round(d * SR / 44100), f]), [248, 579, 464].map(d => Math.round(d * SR / 44100)));
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { const fade = Math.min(1, (N - i) / (SR * .9)), fin = Math.min(1, i / 200);
  const l = Math.tanh((L[i] + wl[i] * .5) * .8) * fade * fin, r = Math.tanh((R[i] + wr[i] * .5) * .8) * fade * fin;
  pcm.writeInt16LE(Math.round(l * 32000), i * 4); pcm.writeInt16LE(Math.round(r * 32000), i * 4 + 2); }
const out = process.argv[2] || '/tmp/v3-lyd.wav', raw = out + '.raw';
writeFileSync(raw, pcm);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(SR), '-ac', '2', '-i', raw, '-af', 'highpass=f=28,loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.89', '-ar', '48000', out]);
console.log('ok', out);
