# Syntetisk lydspor til webleads-shopping-20s-v2 (ingen licenser): beat 120 BPM, kicks på slams, whooshes på overgange.
# Usage: python3 scripts/video/lyd-v2.py out.wav
import sys, wave, numpy as np
SR = 48000; DUR = 20.0; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[: max(0, N - i)] * gain
    L[i:i+len(sig)] += sig * (1 - max(0, pan)); R[i:i+len(sig)] += sig * (1 + min(0, pan))
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def kick(g=1.0, d=.35):
    n = int(SR * d); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, .001, .16) * g
def hat(d=.05):
    n = int(SR * d); x = rng.standard_normal(n); x = np.diff(x, prepend=0); return x * env(n, .0005, .012) * .25
def lp(x, a):  # one-pole lowpass, a in (0,1)
    a = np.broadcast_to(np.asarray(a, float), x.shape); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a[i] * (v - s); y[i] = s
    return y
def whoosh(d=.4, up=True):
    n = int(SR * d); t = np.linspace(0, 1, n); x = rng.standard_normal(n)
    sw = (t if up else 1 - t); a = .02 + .35 * sw
    y = np.empty(n); s = 0.0
    for i in range(n): s += a[i] * (x[i] - s); y[i] = s
    shape = np.sin(np.pi * np.clip(t if up else t, 0, 1)) ** 1.5
    return y * shape * 1.6
def impact(g=1.0):
    n = int(SR * .9); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (38 + 60 * np.exp(-t * 12)) * t) * np.exp(-t * 4)
    noise = lp(rng.standard_normal(n), .25) * np.exp(-t * 18) * .6
    return (boom + noise) * g
def tick(f=2400, g=.35):
    n = int(SR * .03); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * 180) * g
def riser(d):
    n = int(SR * d); t = np.arange(n) / SR; f = 200 + 1400 * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * .15 + lp(rng.standard_normal(n), .05 + .4 * t / d) * .5
    return s * (t / d) ** 2
def bass(note_hz, d=.48):
    n = int(SR * d); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * note_hz * t) + .3 * np.sin(4 * np.pi * note_hz * t)) * env(n, .005, .25) * .35
# beat grid
roots = [55.0, 55.0, 65.41, 49.0]  # A1 A1 C2 G1
for k in range(int(DUR / .5)):
    t = k * .5
    if t < 1.0 or 3.8 <= t < 4.1 or 10.3 <= t < 11.0 or t >= 17.0: continue
    add(kick(.8), t); add(hat(), t + .25, 1, .3 if k % 2 else -.3)
    add(bass(roots[(k // 4) % 4]), t)
    if k % 2: add(hat(.03), t + .375, .6, -.2)
# hits
for t in [.05, .33, .61]: add(impact(.9), t); add(kick(1), t)
for t, g in [(6.15, 1.0), (8.7, .9), (11.15, .8), (12.45, 1.0), (15.1, 1.0), (17.1, .7)]: add(impact(g), t); add(kick(1), t)
add(rng.standard_normal(int(SR * .12)) * env(int(SR * .12), .001, .03) * .8, 6.1)  # slash
for t in [8.0, 10.32]: add(kick(.8), t)
add(tick(1800, .5), 3.38); add(tick(1200, .4), 3.42)
# whooshes
for t, d, up in [(.92, .3, True), (1.0, 1.4, False), (3.75, .4, True), (4.4, .45, False), (7.7, .35, True), (8.0, .4, False),
                 (9.4, .4, False), (10.55, .5, True), (14.3, .4, True), (16.9, .35, True)]:
    add(whoosh(d, up), t, .9, .4 if up else -.4)
add(riser(.75), 10.3, .9)
# roller ticks 11.6 → 12.45
for i in range(11): add(tick(2200 + i * 120, .3), 11.6 + .85 * (1 - (1 - i / 10) ** 2))
# letters GRATIS, end logo pings
for i in range(7): add(tick(900 + i * 80, .25), 14.7 + i * .05 + .35)
for i, t in enumerate([18.25, 18.45]): add(tick(1600 + 400 * i, .35), t)
# end pad
n = int(SR * 2.9); t = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * f * t) for f in [220, 277.18, 329.63, 440]) * .06 * np.minimum(t / .3, 1) * np.minimum((2.9 - t) / .8, 1)
add(pad, 17.1)
mix = np.stack([L, R], 1); mix /= np.max(np.abs(mix)) / .89
mix = np.tanh(mix * 1.3) / np.tanh(1.3) * .89
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok')
