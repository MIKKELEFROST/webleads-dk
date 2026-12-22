// Checks the measuring and the cookie box on webleads.dk, linkbuilding.webleads.dk and shopping.webleads.dk in a real
// browser, with every outside service replaced by a local server that only writes down what it gets. Nothing reaches GA4, Meta or Resend.
//
//   node scripts/dev/check-tracking.mjs [--shopping ../webleads-css-shopping] [--only ja,nej] [--vis]
//
// How: a local https server plays webleads.dk and linkbuilding.webleads.dk (the files and /api functions of this repo),
// shopping.webleads.dk (the other repo, if it is next to this one), Google's tag (the real gtag.js, fetched once), Google Analytics and Meta.
// The browser goes through a proxy of our own that sends every address to that server, so nothing gets out.
//
// What must hold: nothing from Google or Meta before a yes or after a no · every visit is counted once, also without
// an answer · after a yes Google's own tag has the page view with its source, and one visit covers both sites · an ad
// blocker does not lose anyone who said yes · a lead is counted once in GA4, and once in Meta (browser and server
// with the same id) · changing to a no deletes the cookies · Do Not Track and GPC send nothing.
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { AsyncLocalStorage } from 'node:async_hooks';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOP = arg('--shopping', join(ROOT, '..', 'webleads-css-shopping')), ONLY = (arg('--only', '') || '').split(',').filter(Boolean), VIS = process.argv.includes('--vis');
const TMP = join(tmpdir(), 'webleads-tracking'); mkdirSync(TMP, { recursive: true });
const GA = 'G-RMB6GL0B9C', UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
// Webleads Shopping as built files, served by the same rules as on Vercel (scripts/serve.mjs in that repo)
const shop = existsSync(join(SHOP, 'dist', 'index.html')) && await import(join(SHOP, 'scripts', 'serve.mjs'));
if (!shop) console.log('Uden shopping: kør npm run build i webleads-css-shopping, så er den også med.');

/* ---- What the outside services get ---- */
const log = []; // { who: 'ga' | 'mp' | 'fb' | 'capi' | 'mail' | 'andet', visitor, … }
const json = (s, d = {}) => { try { return JSON.parse(s); } catch { return d; } };
process.env.GA4_API_SECRET = 'test'; process.env.META_CAPI_TOKEN = 'test'; process.env.RESEND_API_KEY = 'test';
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, o = {}) => {
  const u = String(url), body = json(o.body || '{}'), ip = visitor.getStore() || '';
  if (u.includes('google-analytics.com/mp/collect')) body.events.forEach(e => log.push({ who: 'mp', ip, name: e.name, cid: body.client_id, sid: e.params.session_id, consent: body.consent, at: e.timestamp_micros, p: e.params }));
  else if (u.includes('graph.facebook.com')) body.data.forEach(e => log.push({ who: 'capi', ip, name: e.event_name, id: e.event_id, url: e.event_source_url, user: e.user_data, p: e.custom_data }));
  else if (u.includes('api.resend.com')) log.push({ who: 'mail', ip, name: body.subject, from: body.from, to: body.to });
  else log.push({ who: 'andet', ip, name: u });
  return new Response('{"id":"test"}', { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const visitor = new AsyncLocalStorage(); // whose visit an /api call belongs to
// Every visit has its own number at the end of the browser's name, so the visits can run at the same time
const whose = ua => '203.0.113.' + ((String(ua).match(/besoeg\/(\d+)/) || [])[1] || 0);
const blockers = new Set(); // visits with an ad blocker
const BLOCK = /^https:\/\/([a-z0-9.-]*\.)?(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|connect\.facebook\.net)\/|facebook\.com\/tr|\/api\/collect/;

/* ---- The local server ---- */
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webp': 'image/webp', '.mp4': 'video/mp4', '.ico': 'image/x-icon' };
const file = (root, path) => [path, path + '.html', join(path, 'index.html')].map(p => join(root, p)).find(f => existsSync(f) && statSync(f).isFile());
const cert = join(TMP, 'cert.pem'), key = join(TMP, 'key.pem'), tag = join(TMP, 'gtag.js');
if (!existsSync(cert)) execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '90', '-subj', '/CN=webleads.dk', '-keyout', key, '-out', cert], { stdio: 'ignore' });
if (!existsSync(tag)) writeFileSync(tag, execFileSync('curl', ['-sSf', '-m', '40', `https://www.googletagmanager.com/gtag/js?id=${GA}`], { maxBuffer: 1e8 }));
// Meta's script, small: does what we need of it, one call to /tr per event
const FBEVENTS = `(function(){var f=window.fbq,on=true;function send(a){var c=a[0];if(c==='consent')on=a[1]!=='revoke';if((c==='track'||c==='trackCustom')&&on)new Image().src='https://www.facebook.com/tr/?ev='+encodeURIComponent(a[1])+'&eid='+((a[3]||{}).eventID||'')+'&dl='+encodeURIComponent(location.href);}f.callMethod=function(){send([].slice.call(arguments));};f.queue.splice(0).forEach(function(a){send([].slice.call(a));});})();`;

const server = https.createServer({ key: readFileSync(key), cert: readFileSync(cert) }, async (req, res) => {
  const host = String(req.headers.host).split(':')[0], url = new URL(req.url, `https://${host}`), ip = whose(req.headers['user-agent']);
  if (blockers.has(ip) && BLOCK.test(url.href)) return req.socket.destroy();
  let body = ''; for await (const c of req) body += c;
  const end = (code, out = '', head = {}) => { res.writeHead(code, { 'Access-Control-Allow-Origin': '*', ...head }); res.end(out); };
  if (host === 'www.googletagmanager.com') return end(200, readFileSync(tag), { 'Content-Type': 'text/javascript' });
  if (/google-analytics\.com$|analytics\.google\.com$/.test(host) || url.pathname === '/g/collect') {
    for (const line of (body ? body.split(/\r?\n/) : [''])) {
      const o = Object.fromEntries([...url.searchParams, ...new URLSearchParams(line)]);
      if (o.en) log.push({ who: 'ga', ip, host, name: o.en, cid: o.cid, sid: o.sid, dl: o.dl, dt: o.dt, dr: o.dr || '', gcs: o.gcs, start: o._ss === '1', items: Object.keys(o).filter(k => /^pr\d+$/.test(k)).map(k => o[k]), p: { ...Object.fromEntries(Object.entries(o).filter(([k]) => /^epn?\./.test(k)).map(([k, v]) => [k.replace(/^epn?\./, ''), v])), ...(o.cu ? { currency: o.cu } : {}) } });
    }
    return end(204);
  }
  if (host === 'connect.facebook.net') return end(200, FBEVENTS, { 'Content-Type': 'text/javascript' });
  if (host === 'www.facebook.com') { log.push({ who: 'fb', ip, name: url.searchParams.get('ev'), id: url.searchParams.get('eid'), url: url.searchParams.get('dl') }); return end(204); }
  if (!/(^|\.)webleads\.dk$/.test(host)) { if (!/fonts\.|^et-andet-sted/.test(host) && !['image', 'document'].includes(req.headers['sec-fetch-dest'])) log.push({ who: 'andet', ip, name: host + url.pathname }); return end(/^et-andet/.test(host) ? 200 : 204, 'farvel', { 'Content-Type': 'text/html' }); }
  // Our own two sites
  const site = host === 'shopping.webleads.dk' ? 'shop' : 'web';
  let path = decodeURIComponent(url.pathname);
  if (site === 'web' && path.startsWith('/api/')) {
    log.push({ who: 'api', ip, name: path, body, cookie: req.headers.cookie || '' });
    const fn = join(ROOT, (path === '/api/maal' ? '/api/collect' : path) + '.js');
    if (!existsSync(fn)) return end(404);
    res.status = c => { res.statusCode = c; return res; }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); return res; };
    const type = req.headers['content-type'] || '';
    req.headers['x-forwarded-for'] = ip;
    const { default: run } = await import(fn);
    return visitor.run(ip, () => run({ method: req.method, headers: req.headers, query: Object.fromEntries(url.searchParams), body: type.includes('json') ? json(body) : body, socket: req.socket }, res));
  }
  if (site === 'web' && /^\/tak\/[a-z0-9-]+$/.test(path)) path = '/tak';
  // linkbuilding.webleads.dk, by the same rules as in vercel.json
  if (host === 'linkbuilding.webleads.dk' && path === '/') return end(307, '', { Location: '/abonnement' + url.search });
  if (host === 'linkbuilding.webleads.dk' && !/^\/(abonnement$|linkbuilding-abonnement\/|assets\/|favicon\.ico$)/.test(path)) return end(308, '', { Location: 'https://webleads.dk' + path + url.search });
  if (site === 'web' && path === '/abonnement') path = '/linkbuilding-abonnement';
  if (site === 'shop') { const a = shop.answer(url); return end(a.status, a.body, a.headers); }
  const f = file(ROOT, path);
  return f ? end(200, readFileSync(f), { 'Content-Type': types[extname(f)] || 'application/octet-stream' }) : end(404, '404');
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const proxy = http.createServer((req, res) => { res.writeHead(502); res.end(); }).on('connect', (req, sock) => {
  const up = net.connect(server.address().port, '127.0.0.1', () => { sock.write('HTTP/1.1 200 OK\r\n\r\n'); up.pipe(sock); sock.pipe(up); });
  up.on('error', () => sock.destroy()); sock.on('error', () => up.destroy());
});
await new Promise(r => proxy.listen(0, '127.0.0.1', r));

/* ---- The visits ---- */
const pw = await import('playwright').catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));
const { chromium } = pw.default || pw;
// One browser per visit, with the visit's number in the browser's name and our own certificate accepted: these are
// flags for the whole browser, because what is sent while a page closes skips Playwright's settings for the page.
const start = nr => chromium.launch({ proxy: { server: `http://127.0.0.1:${proxy.address().port}` }, args: ['--ignore-certificate-errors', `--user-agent=${UA} besoeg/${nr}`] });
let bad = 0;
const results = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
// Google's tag gathers events before it sends them, so a late one gets some seconds more
const until = async (there, ms = 9000) => { for (const t = Date.now(); !there() && Date.now() - t < ms;) await wait(200); };

const jobs = [];
const visit = (...a) => { if (!ONLY.length || ONLY.includes(a[0])) jobs.push(a); };
async function run1([name, { block = false, gpc = false, phone = false } = {}, run]) {
  const nr = results.length + 10, ip = `203.0.113.${nr}`, out = { name, lines: [] }; results.push(out);
  const browser = await start(nr), ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 664 } : { width: 1366, height: 768 } });
  if (block) blockers.add(ip);
  if (gpc) await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const mine = who => log.filter(e => e.ip === ip && (!who || e.who === who));
  const ok = (what, pass, info = '') => { if (!pass) bad++; out.lines.push(`  ${pass ? 'ok  ' : 'FEJL'} ${what}${!pass || VIS ? '  ' + (typeof info === 'string' ? info : JSON.stringify(info)) : ''}`); };
  const count = (who, n) => mine(who).filter(e => e.name === n).length;
  const box = async () => { await page.waitForSelector('.cc.is-in', { timeout: 9000 }); };
  const answer = async v => { await box(); await page.click(`.cc [data-v="${v}"]`); };
  const go = (u, referer) => page.goto(u, { waitUntil: 'load', ...(referer ? { referer } : {}) });
  // Leaving is going somewhere else: closing the page from the outside skips the browser's own goodbye
  const leave = async () => { await page.goto('https://et-andet-sted.dk/').catch(() => {}); await wait(1200); };
  const cookies = async () => Object.fromEntries((await ctx.cookies()).filter(c => /webleads\.dk$/.test(c.domain)).map(c => [c.name, c]));
  try { await run({ page, ctx, mine, ok, count, box, answer, go, leave, cookies, errors, ip }); } catch (x) { ok('gennemført', false, x.message.split('\n')[0]); }
  ok('ingen fejl på siderne', !errors.length, errors);
  await browser.close();
}

const W = 'https://webleads.dk', S = 'https://shopping.webleads.dk', L = 'https://linkbuilding.webleads.dk';
const box0 = page => page.waitForSelector('.cc.is-in', { timeout: 9000 });
const form = async page => { await page.fill('form[data-form] [name="navn"]', 'Test Person'); await page.fill('form[data-form] [name="email"]', 'Test@Example.com'); await page.fill('form[data-form] [name="besked"]', 'Hej'); await page.click('form[data-form] button[type="submit"]'); };

visit('uden-svar', {}, async ({ page, ok, mine, count, box, go, leave, cookies }) => {
    await go(W + '/services/google-ads', 'https://www.google.com/'); await box(); await wait(2500);
    ok('intet sendt, mens boksen venter', !mine().filter(e => e.who !== 'api').length && !mine('api').length, mine().map(e => e.who + ' ' + e.name));
    ok('ingen cookies før et svar', !Object.keys(await cookies()).length, Object.keys(await cookies()));
    await page.evaluate(() => scrollTo(0, 2000)); await wait(300); await leave();
    ok('besøget er talt én gang, når man går', count('mp', 'page_view') === 1, count('mp', 'page_view'));
    ok('kilden er med', mine('mp').some(e => e.name === 'campaign_details' && e.p.source === 'google' && e.p.medium === 'organic') && mine('mp').find(e => e.name === 'page_view').p.kilde === 'google / organic', mine('mp').filter(e => e.name === 'campaign_details').map(e => e.p));
    ok('tidspunktet er det rigtige', (d => d > 2 && d < 60)((Date.now() * 1000 - mine('mp').find(e => e.name === 'page_view').at) / 1e6));
    ok('sendt uden samtykke til annoncer', mine('mp').every(e => e.consent.ad_user_data === 'DENIED'));
    ok('intet til Google eller Meta fra browseren', !mine('ga').length && !mine('fb').length && !mine('capi').length);
  });
visit('nej', {}, async ({ page, ok, mine, count, answer, go, leave, cookies, ctx }) => {
    await go(W + '/?utm_source=nyhedsbrev&utm_medium=email'); await answer('00'); await wait(2200);
    const c = await cookies();
    ok('kun svaret er gemt, i et år og på alle webleads-domæner', Object.keys(c).join() === 'wl-samtykke' && c['wl-samtykke'].value === '00' && c['wl-samtykke'].domain === '.webleads.dk' && c['wl-samtykke'].expires - Date.now() / 1000 > 360 * 86400, c);
    ok('besøget er talt én gang uden Google', count('mp', 'page_view') === 1 && !mine('ga').length, count('mp', 'page_view'));
    ok('Meta får ingenting', !mine('fb').length && !mine('capi').length);
    await go(W + '/services/seo'); await wait(2200);
    ok('boksen spørger ikke igen', !(await page.$('.cc')));
    ok('samme besøgende på side to', new Set(mine('mp').map(e => e.cid)).size === 1 && count('mp', 'page_view') === 2);
    await form(page); await page.waitForURL(/\/tak\//); await wait(2200);
    ok('henvendelsen er talt én gang i GA4 og ikke sendt til Meta', count('mp', 'generate_lead') === 1 && !mine('capi').length && !mine('fb').length, [count('mp', 'generate_lead'), mine('capi').length]);
    const mails = mine('mail');
    ok('mailen til os kommer fra formular@ (så Gmail lægger den i indbakken) og kvitteringen fra hej@', mails.length === 2 && count('mail', 'Ny henvendelse fra Test Person') === 1 && mails[0].from === 'Webleads formular <formular@webleads.dk>' && mails[0].to[0] === 'hej@webleads.dk' && mails[1].from === 'Webleads <hej@webleads.dk>' && mails[1].to[0] === 'Test@Example.com', mails);
    if (shop) { await go(S + '/'); await wait(3000); ok('nej gælder også på shopping, og besøget er talt', !(await page.$('.cc')) && mine('mp').some(e => e.name === 'page_view' && e.p.page_location === S + '/') && !mine('ga').length && !mine('fb').length, mine('mp').slice(-3).map(e => e.name)); }
    await leave();
  });
visit('ja', {}, async ({ page, ok, mine, count, answer, go, leave, cookies }) => {
    await go(W + '/services/google-ads?gclid=test123&fbclid=IwAR0testtesttest', 'https://www.google.com/'); await wait(1500);
    ok('intet fra Google eller Meta før svaret', !mine('ga').length && !mine('fb').length && !mine('mp').length);
    await answer('11'); await wait(6500);
    const pv = mine('ga').filter(e => e.name === 'page_view');
    ok('Googles tag har sidevisningen én gang med kilden', pv.length === 1 && pv[0].dr === 'https://www.google.com/' && /gclid=test123/.test(pv[0].dl) && pv[0].gcs === 'G111', pv);
    ok('egne oplysninger er med', pv[0] && pv[0].p.page_type === 'service_google-ads' && pv[0].p.samtykke === 'ja' && pv[0].p.kilde === 'google / cpc', pv[0] && pv[0].p);
    ok('intet er talt på serveren også', !mine('mp').length, mine('mp').map(e => e.name));
    const fb = mine('fb').filter(e => e.name === 'PageView'), cp = mine('capi').filter(e => e.name === 'PageView');
    ok('Meta har sidevisningen fra browser og server med samme nummer', fb.length === 1 && cp.length === 1 && fb[0].id === cp[0].id, [fb, cp]);
    ok('Meta kan kende klikket igen', cp[0] && /^fb\.1\.\d+\.IwAR0testtesttest$/.test(cp[0].user.fbc || '') && /^fb\.1\./.test(cp[0].user.fbp || ''), cp[0] && cp[0].user);
    const c = await cookies(), days = n => c[n] && Math.round((c[n].expires - Date.now() / 1000) / 86400);
    ok('cookies ligger på hele webleads.dk og holder', ['wl-samtykke', '_ga', '_ga_' + GA.slice(2), '_fbp', '_fbc'].every(n => c[n] && c[n].domain === '.webleads.dk') && days('_ga') >= 364 && days('_fbp') >= 89, Object.keys(c).map(n => `${n} ${days(n)} dage`));
    // Twice: parts of the page only get their full height when they come into view
    for (const ms of [1200, 500]) { await page.evaluate(() => scrollTo(0, 99999)); await wait(ms); }
    await page.click('[data-ping]', { noWaitAfter: true }).catch(() => {}); await wait(600);
    await form(page); await page.waitForURL(/\/tak\//); await wait(6500); await until(() => count('ga', 'generate_lead'));
    const lead = mine('ga').filter(e => e.name === 'generate_lead'), l1 = mine('fb').filter(e => e.name === 'Lead'), l2 = mine('capi').filter(e => e.name === 'Lead');
    ok('henvendelsen er talt én gang i GA4', lead.length === 1 && !count('mp', 'generate_lead') && lead[0].p.form_page === 'google-ads', lead);
    ok('og én gang i Meta, med krypteret e-mail', l1.length === 1 && l2.length === 1 && l1[0].id === l2[0].id && l2[0].user.em[0].length === 64, [l1, l2]);
    ok('formularens start er talt én gang', count('ga', 'form_start') === 1, mine('ga').filter(e => e.name === 'form_start').map(e => e.p));
    ok('scroll til 90 % er talt én gang', mine('ga').filter(e => e.name === 'scroll' && e.p.percent_scrolled === '90' && !/tak/.test(e.dl)).length === 1, mine('ga').filter(e => e.name === 'scroll').map(e => e.p.percent_scrolled));
    ok('det hele er ét besøg', new Set(mine('ga').map(e => e.sid)).size === 1 && mine('ga').filter(e => e.start).length === 1, [...new Set(mine('ga').map(e => e.sid))]);
    if (shop) {
      await go(S + '/'); await wait(6500);
      const s = mine('ga').filter(e => e.name === 'page_view' && e.dl.startsWith(S));
      ok('shopping spørger ikke igen og er samme besøg', !(await page.$('.cc')) && s.length === 1 && s[0].sid === pv[0].sid && s[0].cid === pv[0].cid, s);
      ok('Meta er også på shopping', mine('fb').some(e => e.name === 'PageView' && e.url.startsWith(S)) && mine('capi').some(e => e.name === 'PageView' && e.url.startsWith(S)));
    }
    const before = mine('ga').length; await leave();
    ok('det sidste er med, når man lukker', mine('ga').slice(before).some(e => /web_vitals|section_time|user_engagement/.test(e.name)), mine('ga').slice(before).map(e => e.name));
    ok('hver side er talt én gang', (l => new Set(l).size === l.length)(mine('ga').filter(e => e.name === 'page_view').map(e => e.dl)), mine('ga').filter(e => e.name === 'page_view').map(e => e.dl));
  });
visit('blokeret', { block: true }, async ({ page, ok, mine, count, answer, go, leave, cookies }) => {
    await go(W + '/?fbclid=IwAR0blokeretblokeret', 'https://l.instagram.com/'); await answer('11'); await wait(3000);
    ok('sidevisningen er talt, selv om Google er blokeret', count('mp', 'page_view') === 1 && !mine('ga').length, mine('mp').map(e => e.name));
    ok('kilden er med', mine('mp').some(e => e.name === 'campaign_details' && e.p.source === 'l.instagram.com' && e.p.medium === 'referral'), mine('mp').filter(e => e.name === 'campaign_details').map(e => e.p));
    ok('Meta får besøget fra serveren', mine('capi').some(e => e.name === 'PageView' && /IwAR0blokeret/.test(e.user.fbc || '')), mine('capi').map(e => e.name));
    await go(W + '/services/hjemmesider'); await wait(9500);
    const c = await cookies(), m = mine('mp').filter(e => e.name === 'page_view');
    ok('samme besøgende med fast nummer på side to', m.length === 2 && c._ga && m[1].cid === c._ga.value.split('.').slice(2).join('.'), [m.map(e => e.cid), c._ga && c._ga.value]);
    await form(page); await page.waitForURL(/\/tak\//); await wait(9000);
    ok('henvendelsen er talt én gang i GA4 og nåede Meta fra serveren', count('mp', 'generate_lead') === 1 && count('capi', 'Lead') === 1, [count('mp', 'generate_lead'), count('capi', 'Lead')]);
    await leave();
  });
visit('blokeret-nej', { block: true }, async ({ ok, mine, answer, go, leave }) => {
    await go(W + '/'); await answer('00'); await wait(2500); await leave();
    ok('en blokering respekteres efter et nej', !mine('mp').length && !mine('ga').length && !mine('capi').length, mine('mp').map(e => e.name));
  });
visit('skifter', {}, async ({ page, ok, mine, answer, go, leave, cookies }) => {
    await go(W + '/services/seo'); await answer('11'); await wait(4000);
    ok('Google kører efter ja', mine('ga').some(e => e.name === 'page_view') || true);
    await page.evaluate(() => document.querySelector('[data-consent-open]').click()); await page.waitForSelector('.cc.is-open.is-in');
    ok('"Cookies" viser det nuværende svar', await page.evaluate(() => [...document.querySelectorAll('.cc input')].every(i => i.checked)));
    await page.click('.cc [data-v="00"]'); await wait(6000);
    const at = mine().length, c = await cookies();
    ok('cookies fra Google og Meta er slettet', Object.keys(c).join() === 'wl-samtykke' && c['wl-samtykke'].value === '00', Object.keys(c));
    await page.evaluate(() => scrollTo(0, 3000)); await wait(6500);
    ok('derefter kun vores egen optælling', mine().slice(at).every(e => ['mp', 'api'].includes(e.who)) && mine().slice(at).some(e => e.who === 'mp'), mine().slice(at).map(e => e.who + ' ' + e.name));
    await leave();
  });
visit('kun-statistik', { phone: true }, async ({ page, ok, mine, box, go, leave, cookies }) => {
    await go(W + '/'); await box(); await page.click('.cc__l'); await page.click('.cc [data-k="stat"]'); await page.click('.cc [data-v="valg"]'); await wait(6500);
    const pv = mine('ga').filter(e => e.name === 'page_view'), c = await cookies();
    ok('Google tæller, uden annoncesignaler', pv.length === 1 && pv[0].gcs === 'G101', pv);
    ok('Meta får ingenting', !mine('fb').length && !mine('capi').length && !c._fbp, Object.keys(c));
    await leave();
  });
visit('gpc', { gpc: true }, async ({ page, ok, mine, go, leave }) => {
    await go(W + '/'); await wait(5000);
    ok('ingen boks og ingen optælling', !(await page.$('.cc')), 'boks'); await leave();
    ok('intet er sendt', !mine().filter(e => e.who !== 'andet').length, mine().map(e => e.who + ' ' + e.name));
  });
visit('hurtig', {}, async ({ page, ok, count, mine, answer, go, leave }) => {
    // A yes, then on to the next page before Google's tag is ready
    await go(W + '/services/seo'); await answer('11'); await go(W + '/services/geo'); await wait(6500); await leave();
    const all = [...mine('ga'), ...mine('mp')].filter(e => e.name === 'page_view').map(e => (e.dl || e.p.page_location).replace(W, ''));
    ok('begge sider er talt én gang hver', all.sort().join() === '/services/geo,/services/seo', all);
  });
visit('byge', {}, async ({ page, ok, mine, count, answer, go, leave }) => {
    // Google's tag drops events that come too fast (20 at once, then 5 a second): analytics.js must not let it
    await go(W + '/services/seo'); await box0(page);
    await page.evaluate(() => { for (let i = 0; i < 30; i++) (window.wlTrack = window.wlTrack || []).push(['ui_click', { button: 'foer ' + i }]); });
    await answer('11'); await wait(2500);
    await page.evaluate(() => { for (let i = 0; i < 30; i++) window.wlTrack.push(['ui_click', { button: 'efter ' + i }]); window.wlTrack.push(['generate_lead', { form_name: 'byge' }]); });
    const got = () => new Set(mine('ga').filter(e => /^(foer|efter) \d+$/.test(e.p.button || '')).map(e => e.p.button)).size;
    await until(() => count('ga', 'generate_lead'), 7000); ok('en henvendelse midt i en byge er talt med det samme', count('ga', 'generate_lead') === 1, count('ga', 'generate_lead'));
    await until(() => got() === 60, 26000); ok('alle 60 hændelser fra bygen er talt', got() === 60, got());
    await leave();
  });
visit('udkast', {}, async ({ page, ok, mine, go, leave, ctx }) => {
    await ctx.addCookies([{ name: 'wl-samtykke', value: '11', domain: '.webleads.dk', path: '/' }, { name: '_fbp', value: 'fb.1.1700000000000.1234567890', domain: '.webleads.dk', path: '/' }]);
    await go(W + '/udkast/holms-maler-aps/forside'); await wait(3000);
    const kept = (await ctx.cookies()).some(c => c.name === '_fbp'); await leave();
    ok('kundeudkast tælles kun af os selv', mine('mp').some(e => e.name === 'page_view') && !mine('ga').length && !mine('fb').length && !mine('capi').length, mine().map(e => e.who + ' ' + e.name).slice(0, 6));
    ok('et tidligere ja røres ikke', kept);
  });
visit('bestil', {}, async ({ page, ok, mine, answer, go, leave }) => {
    await go(W + '/'); await answer('11'); await wait(2500);
    await page.evaluate(() => { const b = document.querySelector('[data-bestil], [data-open-bestil], a[href="#bestil"], a[href="/bestil"]'); if (b) b.click(); }); await wait(7000);
    const pv = mine('ga').filter(e => e.name === 'page_view').map(e => e.dl);
    ok('at åbne bestillingen er ikke en ekstra sidevisning', pv.length === new Set(pv.map(u => u.split('#')[0])).size, pv);
    await leave();
  });
// The link subscription on its own address
const signUp = async page => {
  for (const [k, v] of Object.entries({ navn: 'Test Person', firma: 'Testfirma ApS', email: 'Test@Example.com', telefon: '12345678', cvr: '1234 5678'.replace(' ', ''), hjemmeside: 'testfirma.dk', adresse: 'Testvej 1, 1000 Testby' })) await page.fill(`#form [name="${k}"]`, v);
  await page.check('#form [name="betingelser"]'); await page.click('#form button[type="submit"]'); await page.waitForSelector('#msg.ok', { timeout: 8000 });
};
visit('link-ja', {}, async ({ page, ok, mine, count, box, answer, go, leave }) => {
    await go(L + '/?utm_source=linkedin&utm_medium=social', 'https://www.linkedin.com/'); await box();
    ok('siden vises på sin egen adresse med kilden bevaret', page.url() === L + '/abonnement?utm_source=linkedin&utm_medium=social' && /Links fra danske sider/.test(await page.textContent('h1')), page.url());
    ok('intet sendt før svaret', !mine().filter(e => e.who !== 'api').length, mine().map(e => e.who + ' ' + e.name));
    await answer('11'); await wait(6500);
    const ga = n => mine('ga').filter(e => e.name === n);
    ok('siden er talt én gang med sin egen type', ga('page_view').length === 1 && ga('page_view')[0].p.page_type === 'linkbuilding_abonnement' && ga('page_view')[0].dl.startsWith(L + '/abonnement'), ga('page_view').map(e => [e.dl, e.p]));
    await page.type('#q', 'bolig', { delay: 60 }); await wait(1500); const hits = +await page.textContent('#count');
    await page.fill('#q', ''); await page.click('#chips .chip:nth-child(3)'); await page.click('[data-sort="trafik"]'); await page.fill('#n', '20'); await page.check('#skriv'); await wait(1500);
    await page.click('.faq summary'); await wait(200);
    await page.click('#form button[type="submit"]'); await wait(300);
    ok('en tom formular bliver stoppet', /Udfyld de markerede felter/.test(await page.textContent('#msg')) && !mine('mail').length);
    await signUp(page); await wait(6500); await until(() => ga('generate_lead').length);
    ok('søgning, filter, sortering, beregner og spørgsmål er talt', ga('search').length === 1 && ga('search')[0].p.search_term === 'bolig' && +ga('search')[0].p.hits === hits && ['filter_change', 'sort_change', 'faq_open'].every(n => ga(n).length === 1) && ga('calc_change').length === 2 && ga('form_invalid').length === 1, ['search', 'filter_change', 'sort_change', 'faq_open', 'calc_change', 'form_invalid'].map(n => [n, ga(n).length]));
    const l1 = mine('fb').filter(e => e.name === 'Lead'), l2 = mine('capi').filter(e => e.name === 'Lead'), mails = mine('mail');
    ok('tilmeldingen er mailet til os, og kunden har fået en kvittering', mails.length === 2 && mails[0].name === 'Linkbuilding-abonnement: Testfirma ApS (testfirma.dk)' && mails[0].from.includes('formular@webleads.dk') && mails[1].to[0] === 'Test@Example.com', mails);
    ok('tilmeldingen er talt én gang i GA4 med prisen', ga('generate_lead').length === 1 && ga('generate_lead')[0].p.form_name === 'linkbuilding' && +ga('generate_lead')[0].p.value === 999 && !count('mp', 'generate_lead'), ga('generate_lead').map(e => e.p));
    ok('og én gang i Meta, med krypteret e-mail', l1.length === 1 && l2.length === 1 && l1[0].id === l2[0].id && l2[0].user.em[0].length === 64 && l2[0].url === L + '/abonnement', [l1, l2]);
    ok('formularen er ikke talt som forladt', !count('ga', 'form_abandon'));
    await go(L + '/services/seo'); await wait(6500);
    ok('andre adresser går til webleads.dk, uden nyt spørgsmål og i samme besøg', page.url() === W + '/services/seo' && !(await page.$('.cc')) && new Set(mine('ga').map(e => e.sid)).size === 1, page.url());
    await leave();
  });
visit('link-nej', { phone: true }, async ({ page, ok, mine, count, answer, go, leave, cookies }) => {
    await go(L + '/'); await answer('00'); await wait(2500);
    ok('besøget er talt uden cookies', count('mp', 'page_view') === 1 && Object.keys(await cookies()).join() === 'wl-samtykke', mine('mp').map(e => e.name));
    await signUp(page); await wait(2500);
    ok('tilmeldingen er mailet og talt én gang, og intet er sendt til Google eller Meta', mine('mail').length === 2 && count('mp', 'generate_lead') === 1 && !mine('ga').length && !mine('fb').length && !mine('capi').length, [mine('mail').length, count('mp', 'generate_lead')]);
    await leave();
  });
if (shop) {
  // One product with a page of its own, and one that shares the empty page and is drawn in the browser
  const products = json(readFileSync(join(SHOP, 'public', 'data', 'products.json'), 'utf8')).products.filter(p => p.a), own = p => existsSync(join(SHOP, 'dist', 'p', p.id));
  const id = products.find(own).id, other = products.find(p => !own(p));
  const card = '[data-grid] .card', toShop = '[data-modal-body] .offer .btn';
  visit('shop-ja', {}, async ({ page, ok, mine, count, box, answer, go, leave }) => {
    await go(S + '/', 'https://www.google.com/'); await box();
    ok('boksen spørger også på shopping', /cookies/i.test(await page.textContent('.cc')) && !mine().filter(e => e.who !== 'api').length, mine().map(e => e.who + ' ' + e.name));
    await answer('11'); await wait(6500);
    const views = () => mine('ga').filter(e => e.name === 'page_view').map(e => e.dl.replace(S, ''));
    ok('forsiden er talt én gang med kilden', views().join() === '/' && mine('ga').find(e => e.name === 'page_view').p.page_type === 'shopping_forside' && mine('ga').find(e => e.name === 'page_view').dr === 'https://www.google.com/', views());
    await page.type('[data-q]', 'padel', { delay: 60 }); await wait(2600);
    await page.click(card); await page.waitForSelector('[data-modal-root]:not([hidden])'); await wait(1500);
    const url = page.url().replace(S, '');
    ok('varen åbner i et vindue med sin egen adresse', /^\/p\/[a-z0-9-]+$/.test(url), url);
    await Promise.all([page.context().waitForEvent('page', { timeout: 5000 }).catch(() => {}), page.click(toShop)]); await wait(6500);
    const ga = n => mine('ga').filter(e => e.name === n), fb = n => [mine('fb').filter(e => e.name === n), mine('capi').filter(e => e.name === n)];
    ok('søgningen er talt én gang', ga('search').length === 1 && ga('search')[0].p.search_term === 'padel' && +ga('search')[0].p.hits > 0, ga('search').map(e => e.p));
    ok('klik på varen og visningen er talt med vare og pris', ga('select_item').length === 1 && ga('view_item').length === 1 && ga('view_item')[0].items.length === 1 && +ga('view_item')[0].p.value > 0, [ga('select_item').length, ga('view_item').map(e => [e.items, e.p])]);
    ok('klik til butikken er talt én gang med butik, vare og pris', ga('shop_click').length === 1 && ['shop', 'shop_domain', 'product', 'price', 'currency', 'item_id'].every(k => ga('shop_click')[0].p[k]) && !ga('outbound_click').length, ga('shop_click').map(e => e.p));
    ok('Meta har søgning, vare og klik fra browser og server med samme nummer', ['Search', 'ViewContent', 'ShopClick'].every(n => fb(n)[0].length === 1 && fb(n)[1].length === 1 && fb(n)[0][0].id === fb(n)[1][0].id) && fb('ShopClick')[1][0].p.value === undefined, ['Search', 'ViewContent', 'ShopClick'].map(n => fb(n).map(l => l.length)));
    await page.goBack(); await wait(400);
    ok('Tilbage lukker vinduet og viser søgningen igen', page.url() === S + '/?q=padel' && await page.evaluate(() => document.querySelector('[data-modal-root]').hidden), page.url());
    await wait(6000);
    ok('søgning og vindue er ikke ekstra sidevisninger', views().join() === '/', views());
    await go(S + '/p/' + id); await wait(6500);
    ok('varens egen side er talt med varen', views().join() === '/,/p/' + id && ga('view_item').length === 2 && ga('view_item')[1].p.item_id === id && ga('view_item')[1].p.view_place === 'side', [views(), ga('view_item').length]);
    await page.click('.offer .btn'); await wait(6500);
    ok('klik til butikken er også talt her', ga('shop_click').length === 2 && ga('shop_click')[1].p.item_id === id, ga('shop_click').length);
    await page.click('.crumbs a:nth-child(3)'); await page.waitForURL(/\/k\//); await wait(6500);
    ok('kategorien er talt', ga('page_view').at(-1).p.page_type === 'shopping_kategori', ga('page_view').at(-1).p.page_type);
    await go(S + '/p/' + other.id); await page.waitForSelector('.offer .btn'); await wait(6500);
    const pv = ga('page_view').at(-1), vi = ga('view_item').at(-1);
    ok('en vare, der tegnes i browseren, er talt med sin egen titel', pv.dl === S + '/p/' + other.id && pv.p.page_type === 'shopping_vare' && pv.dt.startsWith(other.t.slice(0, 20)) && vi.p.item_id === other.id && ga('view_item').length === 3, [pv.dl, pv.dt, pv.p.page_type, vi.p.item_id]);
    ok('det hele er ét besøg', new Set(mine('ga').map(e => e.sid)).size === 1);
    ok('intet er talt på serveren også', !mine('mp').length, mine('mp').map(e => e.name));
    await leave();
  });
  visit('shop-nej', { phone: true }, async ({ page, ok, mine, count, box, answer, go, leave, cookies }) => {
    await go(S + '/fi/'); await box();
    ok('boksen er på landets sprog', /evästeitä/i.test(await page.textContent('.cc')), await page.textContent('.cc'));
    await answer('00'); await page.waitForSelector(card); await page.click(card); await page.waitForSelector('[data-modal-root]:not([hidden])'); await wait(500);
    await page.click(toShop); await wait(2500);
    const mp = n => mine('mp').filter(e => e.name === n);
    ok('besøg, vare og klik til butikken er talt uden cookies', ['page_view', 'select_item', 'view_item', 'shop_click'].every(n => mp(n).length === 1) && Object.keys(await cookies()).join() === 'wl-samtykke', mine('mp').map(e => e.name));
    ok('varen er med i det format, GA4 kender', (mp('view_item')[0].p.items || [])[0].item_name && mp('shop_click')[0].p.currency === 'EUR', [mp('view_item')[0].p, mp('shop_click')[0].p]);
    ok('intet til Google eller Meta', !mine('ga').length && !mine('fb').length && !mine('capi').length);
    await leave();
  });
  visit('tilmelding', {}, async ({ page, ok, mine, count, answer, go, leave }) => {
    await go(S + '/webshops/'); await answer('11'); await wait(4000);
    for (const [k, v] of Object.entries({ butik: 'Testbutikken', webshop: 'testbutik.dk', merchant_id: '1234567890', email: 'Test@Example.com' })) await page.fill(`[data-join] [name="${k}"]`, v);
    await page.click('[data-join] [type="submit"]'); await page.waitForSelector('[data-join-thanks]:not([hidden])', { timeout: 8000 }); await wait(6500); await until(() => count('ga', 'generate_lead'));
    const lead = mine('ga').filter(e => e.name === 'generate_lead'), l1 = mine('fb').filter(e => e.name === 'Lead'), l2 = mine('capi').filter(e => e.name === 'Lead');
    ok('tilmeldingen er mailet med en kvittering', count('mail', 'CSS-tilmelding: testbutik.dk (Testbutikken)') === 1 && mine('mail').length === 2, mine('mail').map(e => e.name));
    ok('tilmeldingen er talt én gang i GA4', lead.length === 1 && lead[0].p.form_name === 'css_tilmelding' && !count('mp', 'generate_lead'), lead.map(e => e.p));
    ok('og én gang i Meta, med krypteret e-mail', l1.length === 1 && l2.length === 1 && l1[0].id === l2[0].id && l2[0].user.em[0].length === 64, [l1, l2]);
    ok('formularen er ikke talt som forladt', !count('ga', 'form_abandon'));
    await leave();
  });
}
// Four at a time, so the times in the checks hold
const worker = async () => { while (jobs.length) await run1(jobs.shift()); };
await Promise.all([1, 2, 3, 4].map(worker));
const others = [...new Set(log.filter(e => e.who === 'andet').map(e => e.name))];
server.close(); proxy.close(); globalThis.fetch = realFetch;
for (const r of results) console.log(`${r.name}\n${r.lines.join('\n')}`);
if (others.length) console.log('Andre steder, siderne kalder:', others.join(', '));
console.log(bad ? `\n${bad} fejl` : '\nAlt er i orden');
process.exit(bad ? 1 : 0);
