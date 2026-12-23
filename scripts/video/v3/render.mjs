// Renders a page that exposes window.render(t) frame by frame, with real motion blur
// (several sub-frame samples averaged per output frame), to an H.264 MP4.
// Usage: node scripts/video/v3/render.mjs <page.html> <out.mp4> [--fmt tall|wide] [--secs 20] [--fps 30]
//        [--samples 6] [--shutter 0.6] [--scale 1] [--from 0] [--to secs] [--audio file.wav] [--workers 4]
//        [--stills 1.2,3.4 --out-dir dir]   (stills: PNGs at given times, no video)
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const src = resolve(args[0]), out = resolve(args[1]);
const fmt = opt('fmt', 'tall'), fps = +opt('fps', 30), secs = +opt('secs', 20);
const S = +opt('samples', 6), shutter = +opt('shutter', 0.6), scale = +opt('scale', 1);
const from = +opt('from', 0), to = +opt('to', secs), W = +opt('workers', 4);
const stills = opt('stills', '');
const [w, h] = fmt === 'wide' ? [1920, 1080] : [1080, 1920];
const vw = Math.round(w * scale / 2) * 2, vh = Math.round(h * scale / 2) * 2;

const fontCache = new Map();
const b = await chromium.launch({ args: ['--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] });
async function open() {
  const p = await b.newPage({ viewport: { width: vw, height: vh } });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, async r => {
    const u = r.request().url();
    if (!fontCache.has(u)) fontCache.set(u, execFileSync('curl', ['-sSL', '-A', 'Mozilla/5.0 Chrome/120', u]));
    r.fulfill({ body: fontCache.get(u), contentType: u.includes('gstatic') ? 'font/woff2' : 'text/css' });
  });
  p.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await p.goto(`file://${src}?fmt=${fmt}&scale=${scale}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.ready && window.ready());
  return p;
}

if (stills) {
  const dir = resolve(opt('out-dir', '/tmp/stills')); mkdirSync(dir, { recursive: true });
  const p = await open();
  for (const t of stills.split(',').map(Number)) {
    await p.evaluate(t => window.render(t), t);
    await p.screenshot({ path: `${dir}/${fmt}-${t.toFixed(2).padStart(5, '0')}.png` });
  }
  await b.close(); process.exit(0);
}

const dir = `/tmp/v3-frames-${process.pid}`;
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const f0 = Math.round(from * fps), f1 = Math.round(to * fps), n = f1 - f0;
let next = 0;
await Promise.all(Array.from({ length: W }, async () => {
  const p = await open();
  for (;;) {
    const i = next++; if (i >= n) break;
    for (let s = 0; s < S; s++) {
      const t = (f0 + i + (S > 1 ? (s / S) * shutter : 0)) / fps;
      await p.evaluate(t => window.render(t), t);
      await p.screenshot({ path: `${dir}/${String(i * S + s).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 96 });
    }
    if (i % 60 === 0) console.log(`frame ${i}/${n}`);
  }
  await p.close();
}));
await b.close();

const audio = opt('audio', '');
const vf = S > 1 ? `tmix=frames=${S},select='eq(mod(n\\,${S})\\,${S - 1})',setpts=N/(${fps}*TB)` : 'null';
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps * S), '-i', `${dir}/%06d.jpg`,
  ...(audio ? ['-ss', String(from), '-i', resolve(audio)] : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000']),
  '-vf', vf, '-r', String(fps), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
console.log('ok', out);
