import gsap from 'gsap';

const easeCache = {};
/** GSAP easing curves, used deterministically (frame-based, no timelines). */
export const ease = (name = 'none') => easeCache[name] || (easeCache[name] = gsap.parseEase(name));

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** progress of `f` between frames a..b, eased */
export const prog = (f, a, b, e = 'none') => ease(e)(clamp((f - a) / (b - a)));

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const hexToRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgba = (hex, a) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
export const mixHex = (h1, h2, t) => {
  const a = hexToRgb(h1), b = hexToRgb(h2);
  return `#${a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('')}`;
};
/** sample a multi-stop gradient (array of hex) at t in 0..1 */
export const gradientAt = (stops, t) => {
  const x = clamp(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  return mixHex(stops[i], stops[i + 1], x - i);
};

/** cached soft glow sprite (radial gradient) for additive particles */
const spriteCache = {};
export function glowSprite(hex, size = 64, core = 0.18) {
  const key = hex + size + core;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(core, rgba(hex, 0.9));
  grd.addColorStop(0.45, rgba(hex, 0.25));
  grd.addColorStop(1, rgba(hex, 0));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  spriteCache[key] = c;
  return c;
}
