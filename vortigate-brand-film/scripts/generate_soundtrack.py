#!/usr/bin/env python3
"""
VORTIGATE brand film — original cinematic electronic soundtrack (30 s).

Fully synthesised (no samples, no licensing issues) and locked to the
scene timing in src/timeline.json at 120 BPM, so every cut lands on a beat:

  Scene 01  0–5 s    dark drone, shimmering particles, reverse swell
  Scene 02  5–11 s   sub pulse + filtered arpeggio, chords Dm → Bb
  Scene 03  11–19 s  full groove, Dm–Bb–F–C, whooshes on each sequence cut
  Scene 04  19–26 s  tension build → impact on the logo at 22.0 s, wordmark chime
  Scene 05  26–30 s  resolving chords, slogan chimes, long fade

Usage:  python3 scripts/generate_soundtrack.py   (needs numpy + scipy)
Output: public/assets/soundtrack.wav  (48 kHz, 16-bit stereo)
"""
import json
import os

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
FPS = TL["fps"]
starts, t0 = [], 0.0
for s in TL["scenes"]:
    starts.append(t0)
    t0 += s["duration"] / FPS
DUR = t0
S1, S2, S3, S4, S5 = starts
S3_PART = TL["scenes"][2]["duration"] / FPS / 3
IMPACT = S4 + 90 / FPS  # matches K.impact in Scene04.jsx
WORD = S4 + 0.62 * TL["scenes"][3]["duration"] / FPS

SR = 48000
N = int(DUR * SR) + SR * 2
t = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N)
Rr = np.zeros(N)

BPM = 120
BEAT = 60 / BPM


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_adsr(n, a, d, s, r, sus_len):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    sl = max(0, int(sus_len * SR))
    e = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1)), np.full(sl, s), np.linspace(s, 0, max(r, 1))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "high", output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], "band", output="sos"), x)


def saw(f, tt, detune=0.0):
    ph = (f * (1 + detune)) * tt
    return 2 * (ph - np.floor(ph + 0.5))


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i : i + len(sig)] += sig * gain * gl
    Rr[i : i + len(sig)] += sig * gain * gr


def window(a, b, fade_in=0.5, fade_out=0.5):
    w = np.clip((t - a) / max(fade_in, 1e-3), 0, 1) * np.clip((b - t) / max(fade_out, 1e-3), 0, 1)
    return w


# ── 1. Pad: detuned saws through a slowly opening filter ─────────────────────
CHORDS = {
    "Dm": [50, 57, 62, 65, 69],
    "Bb": [46, 53, 58, 62, 65],
    "F": [41, 53, 57, 60, 65],
    "C": [48, 55, 60, 64, 67],
    "Dm9": [38, 50, 57, 62, 64, 65, 69],
    "Gm": [43, 55, 58, 62, 67],
}
prog = [  # (start, end, chord, level)
    (0.0, S2 + 0.1, "Dm", 0.8),
    (S2, S2 + 4 * BEAT * 1.5, "Dm", 1.0),
    (S2 + 6 * BEAT, S3 + 0.1, "Bb", 1.0),
    (S3, S3 + 4 * BEAT, "Dm", 1.0),
    (S3 + 4 * BEAT, S3 + 8 * BEAT, "Bb", 1.0),
    (S3 + 8 * BEAT, S3 + 12 * BEAT, "F", 1.0),
    (S3 + 12 * BEAT, S4 + 0.05, "C", 1.0),
    (S4, IMPACT, "Gm", 0.75),
    (IMPACT, S5 + 0.1, "Dm9", 1.25),
    (S5, S5 + 4 * BEAT, "Bb", 1.0),
    (S5 + 4 * BEAT, DUR + 2, "Dm9", 1.0),
]
pad_l, pad_r = np.zeros(N), np.zeros(N)
for a, b, ch, lvl in prog:
    w = window(a, b, 0.35, 0.35) * lvl
    if not w.any():
        continue
    for k, m in enumerate(CHORDS[ch]):
        f = note(m)
        pad_l += w * (saw(f, t, -0.004) + 0.6 * saw(f, t, 0.007)) / len(CHORDS[ch])
        pad_r += w * (saw(f, t, 0.004) + 0.6 * saw(f, t, -0.006)) / len(CHORDS[ch])
# filter opens over the film, closes at the end; done in blocks for a moving cutoff
cut = np.interp(t, [0, S2, S3, S4 - 0.5, S4, IMPACT, IMPACT + 1.5, S5, DUR], [300, 900, 2600, 3800, 700, 1200, 4200, 2600, 900])
for x in (pad_l, pad_r):
    out = np.zeros_like(x)
    blk = 2400
    for i in range(0, N, blk):
        seg = x[max(0, i - blk) : i + blk]
        y = lp(seg, cut[min(i, N - 1)], 2)
        out[i : i + blk] = y[-len(x[i : i + blk]) :]
    x[:] = out
L += pad_l * 0.22
Rr += pad_r * 0.22

# ── 2. Sub drone ──────────────────────────────────────────────────────────────
drone = np.sin(2 * np.pi * note(26) * t) + 0.4 * np.sin(2 * np.pi * note(38) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t))
drone *= np.interp(t, [0, 2.5, S2, S4, S4 + 0.3, IMPACT, IMPACT + 2, DUR - 1.5, DUR], [0, 0.5, 0.55, 0.55, 0.75, 0.9, 0.55, 0.45, 0])
L += drone * 0.22
Rr += drone * 0.22

# ── 3. Particle shimmer (Scene 01, returns in 04/05) ─────────────────────────
for _ in range(170):
    st = rng.uniform(0.3, DUR - 1)
    dens = 1.0 if st < S2 else (0.25 if st < S4 else 0.7)
    if rng.random() > dens:
        continue
    f = note(rng.choice([74, 76, 77, 81, 86, 88, 89, 93]))
    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.2) * (1 - np.exp(-tt * 300))
    add(s, st, 0.045 * min(1, st / 2.5), rng.uniform(-0.9, 0.9))

# ── 4. Drums: soft cinematic kick, hats, claps ───────────────────────────────
def kick(gain=1.0):
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    f = 42 + 110 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) * gain


def hat(gain=1.0, dec=40):
    n = int(0.15 * SR)
    tt = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-tt * dec) * gain


def clap():
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    return bp(rng.standard_normal(n), 900, 4000) * (np.exp(-tt * 14) + 0.5 * np.exp(-((tt - 0.012) % 0.011) * 300) * (tt < 0.035))


b = S2
while b < S5 + 3.9:
    in_s2, in_s3, in_s4, in_s5 = S2 <= b < S3, S3 <= b < S4, S4 <= b < S5, b >= S5
    if in_s2:
        add(kick(0.55), b)
    elif in_s3:
        add(kick(0.8), b)
        add(hat(0.12), b + BEAT / 2, pan=0.3)
        add(hat(0.06, 70), b + BEAT / 4, pan=-0.3)
        add(hat(0.06, 70), b + 3 * BEAT / 4, pan=0.4)
        if int(round((b - S3) / BEAT)) % 2 == 1:
            add(clap(), b, 0.22, -0.1)
    elif in_s4 and b < IMPACT - 0.01:
        # heartbeat pulses accelerate into the logo impact
        add(kick(0.45), b)
        if b > IMPACT - 2 * BEAT - 0.01:
            add(kick(0.35), b + BEAT / 2)
    elif in_s5 and b < S5 + 2.5:
        add(kick(0.35), b)
        add(hat(0.05), b + BEAT / 2, pan=0.3)
    b += BEAT

# ── 5. Arpeggio plucks (Scene 02 + 03) ───────────────────────────────────────
ARP = {"Dm": [62, 65, 69, 74], "Bb": [58, 62, 65, 70], "F": [60, 65, 69, 72], "C": [60, 64, 67, 72]}


def chord_at(x):
    cur = "Dm"
    for a, bb, ch, _ in prog:
        if a <= x < bb and ch in ARP:
            cur = ch
    return cur


step = BEAT / 4
x = S2 + 2 * BEAT
i = 0
while x < S4 - 0.02:
    ch = chord_at(x)
    m = ARP[ch][[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + (12 if (i // 8) % 4 == 3 else 0)
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    s = (saw(note(m), tt) * 0.6 + np.sin(2 * np.pi * note(m) * tt)) * np.exp(-tt * 11)
    s = lp(s, 2200 if x < S3 else 3600)
    lvl = np.interp(x, [S2, S3, S3 + 1, S4], [0.05, 0.1, 0.13, 0.14])
    add(s, x, lvl, 0.45 * np.sin(i * 0.9))
    x += step
    i += 1

# ── 6. Bass pulse (Scene 03) ─────────────────────────────────────────────────
BASS = {"Dm": 38, "Bb": 34, "F": 41, "C": 36}
x = S3
while x < S4 - 0.02:
    m = BASS[chord_at(x)]
    n = int(0.24 * SR)
    tt = np.arange(n) / SR
    s = lp(saw(note(m), tt), 500) * env_adsr(n, 0.005, 0.08, 0.6, 0.08, 0.06)
    add(s, x + BEAT / 2 * 0, 0.18)
    x += BEAT / 2

# ── 7. Transitions: risers, whooshes, impacts ───────────────────────────────
def riser(length):
    n = int(length * SR)
    tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 1200
    for k in range(0, n, blk):
        fc = 300 + 7000 * (k / n) ** 2
        out[k : k + blk] = bp(noise[k : k + blk], fc * 0.7, fc * 1.3)
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1000 * (tt / length) ** 2) / SR) * 0.3
    return (out + tone) * (tt / length) ** 2


def whoosh(length=0.9):
    n = int(length * SR)
    tt = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(tt / length, 0, 1)) ** 2
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 1200
    for k in range(0, n, blk):
        fc = 600 + 3000 * np.sin(np.pi * k / n)
        out[k : k + blk] = bp(noise[k : k + blk], fc * 0.6, fc * 1.4)
    return out * e


def boom(gain=1.0, length=3.5):
    n = int(length * SR)
    tt = np.arange(n) / SR
    f = 30 + 70 * np.exp(-tt * 6)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.3)
    crack = lp(rng.standard_normal(n), 2500) * np.exp(-tt * 18) * 0.5
    return (body + crack) * gain


add(riser(2.2), S2 - 2.2, 0.22)  # Scene 01 → 02 swell
add(boom(0.5, 2.5), S2)
add(riser(1.8), S3 - 1.8, 0.2)
add(boom(0.55, 2.5), S3)
add(whoosh(1.0), S3 + S3_PART - 0.55, 0.28, -0.4)  # into the gate
add(whoosh(1.0), S3 + 2 * S3_PART - 0.55, 0.28, 0.4)  # light sweep
add(whoosh(1.6), S4 - 0.9, 0.22)  # dissolve to dark
add(riser(IMPACT - S4 - 0.2), S4 + 0.2, 0.18)
add(boom(1.0, 4.5), IMPACT)  # ← the logo impact
add(whoosh(1.2), IMPACT - 0.6, 0.2)
# chimes: wordmark + slogan lines + website
for when, ms, g in [(WORD, [81, 86, 88], 0.07), (S5 + 0.2 * 4, [74, 81], 0.06), (S5 + 0.29 * 4, [77, 84], 0.06), (S5 + 0.57 * 4, [86, 93], 0.045)]:
    for k, m in enumerate(ms):
        n = int(3 * SR)
        tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(2 * np.pi * note(m) * 2.01 * tt)) * np.exp(-tt * 1.6) * (1 - np.exp(-tt * 200))
        add(s, when + k * 0.06, g, (-0.4, 0.4, 0)[k % 3])

# ── 8. Reverb + mastering ────────────────────────────────────────────────────
irn = int(2.8 * SR)
irt = np.arange(irn) / SR
ir_l = rng.standard_normal(irn) * np.exp(-irt * 2.3)
ir_r = rng.standard_normal(irn) * np.exp(-irt * 2.3)
ir_l, ir_r = lp(ir_l, 6000), lp(ir_r, 6000)
ir_l /= np.sqrt(np.sum(ir_l**2))
ir_r /= np.sqrt(np.sum(ir_r**2))
wet_l = fftconvolve(L, ir_l)[:N]
wet_r = fftconvolve(Rr, ir_r)[:N]
L = L + 0.35 * wet_l
Rr = Rr + 0.35 * wet_r

master_env = np.interp(t, [0, 0.4, DUR - 2.2, DUR - 0.05, DUR + 3], [0, 1, 1, 0, 0])
out = np.stack([L, Rr], 1) * master_env[:, None]
out = hp(out.T, 25).T
out = np.tanh(out * 1.6) / np.tanh(1.6)  # gentle saturation / limiting
out /= np.max(np.abs(out)) + 1e-9
out *= 0.89  # ≈ -1 dBFS peak
out = out[: int(DUR * SR)]
path = os.path.join(ROOT, "public", "assets", "soundtrack.wav")
wavfile.write(path, SR, (out * 32767).astype(np.int16))
print(f"wrote {path}  ({DUR:.2f} s)  impact at {IMPACT:.2f} s")
