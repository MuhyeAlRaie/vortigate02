// Deterministic orbiting particles + atmosphere used by Scenes 04 and 05 so
// the logo's light field continues seamlessly across the cut.
import {COLORS} from '../config';
import {rng, glowSprite, rgba, clamp, lerp, ease} from '../utils';

const R = rng(404);
const COLS = [COLORS.turquoise, COLORS.emerald, COLORS.blue, COLORS.purple, COLORS.white];
export const HALO = Array.from({length: 420}, () => ({
  a0: R() * Math.PI * 2,
  orbit: 0.62 + Math.pow(R(), 1.6) * 1.9, // in emblem radii
  far: 2.5 + R() * 4,
  speed: (0.15 + R() * 0.35) * (R() < 0.5 ? 1 : -1) * 0.02,
  tilt: 0.55 + R() * 0.45,
  size: 4 + R() * 14,
  c: COLS[Math.floor(R() * COLS.length)],
  delay: R() * 0.25,
  tw: R() * 6.28,
}));

/**
 * @param T       global frame counter (continuous across scenes)
 * @param conv    0 → particles far away, 1 → settled on their orbits
 * @param alpha   overall opacity
 */
export function drawHalo(ctx, {T, x, y, r, conv = 1, alpha = 1}) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of HALO) {
    const c = ease('power3.out')(clamp((conv - p.delay) / (1 - p.delay)));
    const ang = p.a0 + T * p.speed + (1 - c) * 2.2;
    const rad = r * lerp(p.far, p.orbit, c);
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad * p.tilt;
    const a = alpha * (0.25 + 0.75 * c) * (0.5 + 0.5 * Math.sin(T * 0.09 + p.tw)) * (p.orbit > 1.05 ? 1 : 0.35);
    if (a < 0.01) continue;
    ctx.globalAlpha = a;
    ctx.drawImage(glowSprite(p.c), px - p.size / 2, py - p.size / 2, p.size, p.size);
  }
  ctx.restore();
}

export function drawAtmosphere(ctx, {W, H, x, y, intensity = 1}) {
  let g = ctx.createRadialGradient(x, y + 60, 0, x, y + 60, 900);
  g.addColorStop(0, rgba(COLORS.violet, 0.32 * intensity));
  g.addColorStop(0.5, rgba(COLORS.deep, 0.25 * intensity));
  g.addColorStop(1, rgba(COLORS.black, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(x, y, 0, x, y, 420);
  g.addColorStop(0, rgba(COLORS.turquoise, 0.1 * intensity));
  g.addColorStop(1, rgba(COLORS.turquoise, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // floor reflection band
  g = ctx.createLinearGradient(0, H * 0.78, 0, H);
  g.addColorStop(0, rgba(COLORS.purple, 0));
  g.addColorStop(0.5, rgba(COLORS.purple, 0.07 * intensity));
  g.addColorStop(1, rgba(COLORS.purple, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
}
