// The safety net in <head> (NET in scripts/services/lib.mjs): a script that cannot be fetched must never leave the page
// hidden behind the orange intro or without its headline. Takes about a minute.
//
//   node scripts/dev/server.mjs 8790 &
//   node scripts/dev/check-net.mjs [--base http://127.0.0.1:8790] [--out <folder for screenshots>]
//
// Needs Playwright with Chromium (preinstalled in the cloud sessions). Nothing is sent to Google or Meta.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://127.0.0.1:8790'), OUT = arg('--out', '');
if (OUT) mkdirSync(OUT, { recursive: true });
const pw = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
const { chromium } = pw.default || pw, b = await chromium.launch(), bad = [], jobs = [];
let checks = 0;
const ok = (pass, text) => { checks++; if (!pass) bad.push(text); }, wait = ms => new Promise(r => setTimeout(r, ms));

// file: the script that goes wrong. how: 'once' (refused on the first load only), 'always', 'slow' (arrives after 8 seconds)
async function visit(path, { file, how, agent, phone, init } = {}) {
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: !!phone, hasTouch: !!phone, ...(agent ? { userAgent: agent } : {}) }), p = await c.newPage();
  let loads = 0;
  p.on('request', r => { if (r.isNavigationRequest() && r.frame() === p.mainFrame()) loads++; });
  await c.addCookies([{ name: 'wl-samtykke', value: '00', url: BASE }]);
  await c.route(/googletagmanager|google-analytics|facebook|\/api\//, r => r.fulfill({ status: 204, body: '' }));
  if (init) await c.addInitScript(init);
  if (file) await c.route(new RegExp(`/assets/js/${file.replace('.', '\\.')}(\\?|$)`), async r => {
    if (how === 'always' || (how === 'once' && loads < 2)) return r.fulfill({ status: 403, body: 'no' });
    if (how === 'slow') await wait(8000);
    return r.continue().catch(() => {});
  });
  await p.goto(BASE + path, { waitUntil: 'commit' });
  return { c, p, loads: () => loads };
}

const look = p => p.evaluate(() => {
  const intro = document.querySelector('[data-loader]'), s = intro && getComputedStyle(intro);
  const words = [...document.querySelectorAll('h1 [data-word]')];
  return {
    motion: document.documentElement.classList.contains('motion'), ready: !!window.wlKlar,
    orange: !!s && s.display !== 'none' && s.clipPath !== 'inset(0px 0px 100%)',
    headline: words.every(w => w.getBoundingClientRect().top < w.parentElement.getBoundingClientRect().bottom - 4),
    hidden: [...document.querySelectorAll('[data-reveal]')].filter(e => getComputedStyle(e).opacity === '0').length
  };
});

const shot = (p, name) => OUT ? p.screenshot({ path: join(OUT, name.replace(/\W+/g, '-') + '.png') }) : null;
const job = (name, path, opts, ms, test) => jobs.push(async () => {
  const v = await visit(path, opts);
  await v.p.waitForTimeout(ms);
  test(await look(v.p), v.loads(), `${name}, ${path}${opts.file ? `, ${opts.file}` : ''}`);
  await shot(v.p, `${name} ${path} ${opts.file || ''}`);
  await v.c.close();
});

const PAGES = [['/', 'show/partnere.js'], ['/services/seo', 'show/seo.js'], ['/services/hjemmesider', ''], ['/resultater', 'show/resultater.js'], ['/tak/', 'show/tak.js']];
for (const [path, own] of PAGES) {
  job('all is well', path, {}, 7500, (r, n, at) => { ok(n === 1 && r.motion && r.ready, `${at}: loaded ${n} times, motion ${r.motion}, ready ${r.ready}`); ok(!r.orange && r.headline, `${at}: the page is hidden`); });
  for (const file of ['main.js', 'segment.js', 'analytics.js', ...(own ? [own] : [])]) job('always missing', path, { file, how: 'always', phone: file === 'segment.js' }, 5500, (r, n, at) => { ok(n === 2, `${at}: loaded ${n} times, not 2`); ok(!r.orange && r.headline && !r.hidden, `${at}: still hidden ${JSON.stringify(r)}`); });
  job('missing once', path, { file: 'segment.js', how: 'once' }, 6500, (r, n, at) => ok(n === 2 && r.motion && r.ready && !r.orange && r.headline, `${at}: loaded ${n} times ${JSON.stringify(r)}`));
}
job('slow', '/', { file: 'content.js', how: 'slow' }, 7300, (r, n, at) => ok(n === 1 && !r.ready && !r.orange && r.headline && !r.hidden, `${at}: hidden while a script is slow ${JSON.stringify(r)}`));
job('slow, then there', '/', { file: 'content.js', how: 'slow' }, 11000, (r, n, at) => ok(n === 1 && r.ready && !r.motion && !r.orange && r.headline, `${at}: main.js does not start late ${JSON.stringify(r)}`));
job('main.js breaks', '/', { init: () => { delete window.IntersectionObserver; } }, 8000, (r, n, at) => ok(n === 1 && !r.ready && !r.orange && r.headline && !r.hidden, `${at}: ${JSON.stringify(r)}`));
job('search engine', '/', { file: 'segment.js', how: 'always', agent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }, 4000, (r, n, at) => ok(n === 1 && !r.orange && r.headline && !r.hidden, `${at}: loaded ${n} times ${JSON.stringify(r)}`));
// A visitor who clicks on before the scripts have arrived must get to the next page, not have this one loaded again
jobs.push(async () => {
  const v = await visit('/services/seo', { file: 'content.js', how: 'slow' });
  await v.p.waitForSelector('a.logo');
  await v.p.click('a.logo', { noWaitAfter: true });
  await v.p.waitForTimeout(3000);
  ok(new URL(v.p.url()).pathname === '/' && v.loads() === 2, `click while loading: ended on ${v.p.url()} after ${v.loads()} loads`);
  await v.c.close();
});

const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await queue.shift()(); }));
await b.close();
console.log(bad.length ? bad.join('\n') : `Alt er i orden (${checks} tjek)`);
process.exit(bad.length ? 1 : 0);
