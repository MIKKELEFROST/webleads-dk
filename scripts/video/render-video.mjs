// Renders a CSS-animated HTML page frame by frame (no dropped frames) to an H.264 MP4 (30 fps, yuv420p,
// faststart, silent AAC track), like scripts/social/render-reel.mjs but with a choice of format.
// Usage: node scripts/video/render-video.mjs <html> <secs> [9x16|16x9] [out.mp4]
// 16x9 opens the page with #wide, so the page can lay itself out for landscape.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const [arg, secs = '20', fmt = '9x16', outArg] = process.argv.slice(2);
const wide = fmt === '16x9', [w, h] = wide ? [1920, 1080] : [1080, 1920];
const src = resolve(arg);
const out = outArg ? resolve(outArg) : `${root}/brand/video/${basename(src, '.html')}-${fmt}.mp4`;
mkdirSync(resolve(out, '..'), { recursive: true });
const fps = 30, n = Math.round(+secs * fps), dir = `/tmp/video-frames-${process.pid}`;
const only = process.env.FRAMES ? process.env.FRAMES.split(',').map(Number) : null; // FRAMES=0,90,… → stills only
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: w, height: h } });
await p.route(/fonts\.(googleapis|gstatic)\.com/, async r => r.fulfill({
  body: execFileSync('curl', ['-sSL', '-A', 'Mozilla/5.0 Chrome/120', r.request().url()]),
  contentType: r.request().url().includes('gstatic') ? 'font/woff2' : 'text/css'
}));
await p.goto('file://' + src + (wide ? '#wide' : ''), { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
for (const f of only || [...Array(n).keys()]) {
  await p.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), f * 1000 / fps);
  await p.screenshot({ path: `${dir}/${String(f).padStart(4, '0')}.${only ? 'png' : 'jpg'}`, type: only ? 'png' : 'jpeg', quality: only ? undefined : 94 });
}
await b.close();
if (only) { console.log('stills in', dir); process.exit(0); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%04d.jpg`,
  '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-maxrate', '6M', '-bufsize', '12M',
  '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out]);
rmSync(dir, { recursive: true, force: true });
console.log('ok', out);
