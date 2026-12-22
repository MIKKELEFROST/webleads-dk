// The cookie box (assets/js/samtykke.js) on a first visit: it must not cover the main button on normal screens,
// it must fit in all five languages, and each answer must be saved. Takes about 40 seconds.
//
//   node scripts/dev/server.mjs 8790 &
//   node scripts/dev/check-boks.mjs [--base http://127.0.0.1:8790] [--out <folder for screenshots>]
//
// Needs Playwright with Chromium (preinstalled in the cloud sessions). Nothing is sent to Google or Meta.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://127.0.0.1:8790'), OUT = arg('--out', '');
if (OUT) mkdirSync(OUT, { recursive: true });
const pw = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
const { chromium } = pw.default || pw;

const SCREENS = [['computer 1366', 1366, 768], ['computer 1440', 1440, 900], ['computer 1920', 1920, 1080], ['tablet', 820, 1180, 1], ['phone 390', 390, 844, 1], ['phone 390 with bars', 390, 664, 1], ['phone 360', 360, 640, 1]];
const PAGES = ['/', '/services/google-ads', '/services/hjemmesider', '/abonnement']; // the last one is linkbuilding.webleads.dk
const b = await chromium.launch(), bad = [], jobs = [];
let checks = 0;
const ok = (pass, text) => { checks++; if (!pass) bad.push(text); };

async function visit([, width, height, touch], path, lang) {
  const c = await b.newContext({ viewport: { width, height }, isMobile: !!touch, hasTouch: !!touch }), p = await c.newPage();
  await p.route(/googletagmanager|google-analytics|facebook/, r => r.abort());
  if (lang) await p.route(BASE + path, async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/<html([^>]*) lang="\w+"/, `<html$1 lang="${lang}"`) }); });
  await p.goto(BASE + path, { waitUntil: 'load' });
  await p.waitForSelector('.cc.is-in', { timeout: 12000 });
  await p.waitForTimeout(900);
  return [c, p];
}

// How much of the main button does the box cover, and does anything stick out?
const look = p => p.evaluate(screenWidth => {
  const box = document.querySelector('.cc'), r = box.getBoundingClientRect();
  const btn = [...document.querySelectorAll('main .btn, .hero .btn')].map(e => e.getBoundingClientRect()).find(x => x.width > 60 && x.height > 34 && x.top > 80);
  const x = btn ? Math.max(0, Math.min(r.right, btn.right) - Math.max(r.left, btn.left)) * Math.max(0, Math.min(r.bottom, btn.bottom) - Math.max(r.top, btn.top)) : 0;
  return {
    covered: btn && btn.top < innerHeight ? Math.round(100 * x / (btn.width * btn.height)) : 0,
    share: Math.round(100 * r.width * r.height / (innerWidth * innerHeight)),
    inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
    fits: [...box.querySelectorAll('button')].every(e => !e.offsetParent || (e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= r.right)),
    wide: Math.max(document.documentElement.scrollWidth, innerWidth) - screenWidth // on a phone innerWidth grows with a page that is too wide
  };
}, p.viewportSize().width);

for (const s of SCREENS) for (const path of PAGES) jobs.push(async () => {
  const [c, p] = await visit(s, path), r = await look(p), at = `${s[0]} ${path}`;
  ok(r.covered === 0, `${at}: the box covers ${r.covered}% of the main button`);
  ok(r.inside && r.wide <= 0, `${at}: the box or the page is wider than the screen`);
  ok(r.share <= 25, `${at}: the box fills ${r.share}% of the screen`);
  if (OUT) await p.screenshot({ path: join(OUT, `${at.replace(/\W+/g, '-')}.png`) });
  await c.close();
});
for (const lang of ['da', 'sv', 'nb', 'fi', 'nl']) for (const s of [SCREENS[0], SCREENS[6]]) jobs.push(async () => {
  const [c, p] = await visit(s, '/services/google-ads', lang), at = `${lang} ${s[0]}`;
  let r = await look(p);
  ok(r.inside && r.fits, `${at}: a text does not fit in the box`);
  await p.click('.cc__l');
  r = await look(p);
  ok(r.inside && r.fits && await p.isVisible('.cc [data-v="valg"]'), `${at}: "Læs mere" does not fit or does not open`);
  if (OUT) await p.screenshot({ path: join(OUT, `${at.replace(/\W+/g, '-')}-open.png`) });
  await c.close();
});
for (const [name, value, steps] of [['Ja tak', '11', ['[data-v="11"]']], ['Nej tak', '00', ['[data-v="00"]']], ['only statistics', '10', ['.cc__l', '[data-k="stat"]', '[data-v="valg"]']], ['only ads', '01', ['.cc__l', '[data-k="ads"]', '[data-v="valg"]']]]) jobs.push(async () => {
  const [c, p] = await visit(SCREENS[4], '/services/google-ads');
  for (const s of steps) await p.click('.cc ' + s);
  await p.waitForTimeout(500);
  const got = (await c.cookies()).find(x => x.name === 'wl-samtykke');
  ok(got?.value === value, `${name}: the cookie says ${got?.value}, not ${value}`);
  ok(got && got.expires * 1000 - Date.now() > 360 * 864e5, `${name}: the answer is not kept for a year`);
  ok(!await p.$('.cc'), `${name}: the box is still there`);
  await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(1500);
  ok(!await p.$('.cc'), `${name}: the box asks again on the next page`);
  await p.evaluate(() => document.querySelector('[data-consent-open]').click()); await p.waitForSelector('.cc.is-in');
  ok(await p.evaluate(v => ['stat', 'ads'].map(k => +document.querySelector(`.cc [data-k="${k}"]`).checked).join('') === v, value), `${name}: "Cookies" does not show the answer given`);
  await c.close();
});
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { bad.push(String(e.message).split('\n')[0]); } } }));
await b.close();
console.log(bad.length ? bad.join('\n') : `Alt er i orden (${checks} tjek)`);
process.exit(bad.length ? 1 : 0);
