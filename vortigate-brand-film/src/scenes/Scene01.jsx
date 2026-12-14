// Scene 01 — Digital Awakening
// Black → glowing particles → flowing light lines, a plexus of digital
// connections and wireframe geometry, while the camera glides forward.
import React, {useCallback} from 'react';
import {SceneFrame} from '../components/SceneFrame';
import {CanvasLayer} from '../components/CanvasLayer';
import {COLORS} from '../config';
import {rng, prog, clamp, lerp, rgba, glowSprite, ease} from '../utils';

const DEPTH = 5200;
const FOCAL = 900;
const PALETTE = [COLORS.violet, COLORS.purple, COLORS.turquoise, COLORS.blue, COLORS.turquoise, COLORS.white];

// ── static scene data (seeded, built once) ──────────────────
const R = rng(2024);
const DUST = Array.from({length: 1500}, () => ({
  x: (R() - 0.5) * 5200,
  y: (R() - 0.5) * 3000,
  z: R() * DEPTH,
  s: 0.6 + R() * 1.8,
  c: PALETTE[Math.floor(R() * PALETTE.length)],
  appear: R() * 0.35,
  tw: R() * Math.PI * 2,
}));
const NODES = Array.from({length: 110}, () => ({
  x: (R() - 0.5) * 2600,
  y: (R() - 0.5) * 1500,
  z: 600 + R() * 3600,
  appear: 0.12 + R() * 0.3,
}));
const RIBBONS = Array.from({length: 7}, (_, i) => ({
  phase: R() * Math.PI * 2,
  amp: 260 + R() * 420,
  yOff: (R() - 0.5) * 700,
  freq: 0.0011 + R() * 0.0009,
  twist: 0.6 + R() * 0.8,
  color: [COLORS.turquoise, COLORS.purple, COLORS.blue, COLORS.violet, COLORS.emerald, COLORS.turquoise, COLORS.purple][i],
  start: 0.12 + i * 0.045,
}));
const icosa = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  const e = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
    if (Math.abs(d - 2) < 0.01) e.push([i, j]);
  }
  return {v, e};
})();
const SHAPES = [
  {x: -900, y: -260, z: 2300, r: 230, rot: 0.3, appear: 0.25},
  {x: 1050, y: 320, z: 3000, r: 300, rot: -0.25, appear: 0.32},
  {x: 260, y: -420, z: 4300, r: 420, rot: 0.18, appear: 0.4},
  {x: -380, y: 380, z: 1500, r: 140, rot: -0.4, appear: 0.5},
];

export const Scene01 = () => {
  const draw = useCallback((ctx, {frame, duration, width: W, height: H}) => {
    const t = frame / duration;
    const cx = W / 2, cy = H / 2;
    // camera: slow drift forward, gentle acceleration into the transition
    const camZ = 900 * t + 2600 * Math.pow(prog(t, 0.78, 1, 'power3.in'), 1);
    const sway = Math.sin(t * Math.PI * 1.2) * 40;
    const fadeIn = prog(t, 0.0, 0.18, 'sine.inOut');

    // atmosphere — deep purple + turquoise volumetric fog
    const fog = prog(t, 0.05, 0.6, 'sine.inOut');
    let g = ctx.createRadialGradient(cx - 260, cy + 120, 0, cx - 260, cy + 120, 1100);
    g.addColorStop(0, rgba(COLORS.violet, 0.28 * fog));
    g.addColorStop(1, rgba(COLORS.violet, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(cx + 420, cy - 160, 0, cx + 420, cy - 160, 900);
    g.addColorStop(0, rgba(COLORS.turquoise, 0.12 * fog));
    g.addColorStop(1, rgba(COLORS.turquoise, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    const project = (x, y, z) => {
      const dz = z - camZ;
      if (dz < 40) return null;
      const k = FOCAL / dz;
      return {x: cx + (x - sway) * k, y: cy + y * k, k, dz};
    };
    const depthFade = (dz) => clamp(1 - dz / (DEPTH * 0.92)) * clamp((dz - 40) / 300);

    // dust particles (wrap around depth for an endless flight)
    const streak = prog(t, 0.8, 1, 'power2.in');
    for (const p of DUST) {
      const vis = clamp((t - p.appear) / 0.12);
      if (vis <= 0) continue;
      let z = p.z;
      while (z - camZ < 40) z += DEPTH;
      const q = project(p.x, p.y, z);
      if (!q) continue;
      const a = vis * depthFade(q.dz) * (0.55 + 0.45 * Math.sin(frame * 0.12 + p.tw)) * fadeIn;
      if (a < 0.01) continue;
      const size = Math.max(2, p.s * q.k * 26);
      ctx.globalAlpha = a;
      ctx.drawImage(glowSprite(p.c), q.x - size / 2, q.y - size / 2, size, size);
      if (streak > 0) {
        const q2 = project(p.x, p.y, z + 260 * streak);
        if (q2) {
          ctx.strokeStyle = rgba(p.c, 0.6 * a);
          ctx.lineWidth = Math.max(0.6, q.k * 3);
          ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q2.x, q2.y); ctx.stroke();
        }
      }
    }

    // flowing light lines
    for (const rb of RIBBONS) {
      const reveal = prog(t, rb.start, rb.start + 0.4, 'power2.inOut');
      if (reveal <= 0) continue;
      const pts = [];
      const zStart = camZ + 60, zEnd = camZ + 60 + 4800 * reveal;
      for (let z = zStart; z <= zEnd; z += 45) {
        const w = z * rb.freq + rb.phase + frame * 0.012 * rb.twist;
        const q = project(Math.sin(w) * rb.amp * 1.5, rb.yOff + Math.cos(w * 0.8) * rb.amp * 0.75, z);
        if (q) pts.push(q);
      }
      if (pts.length < 2) continue;
      for (const [lw, al] of [[10, 0.05], [3.5, 0.16], [1.2, 0.75]]) {
        ctx.strokeStyle = rgba(rb.color, al * fadeIn);
        ctx.lineWidth = lw;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.stroke();
      }
      const head = pts[pts.length - 1];
      ctx.globalAlpha = 0.9 * clamp(1 - prog(t, rb.start + 0.38, rb.start + 0.48));
      const hs = 60 * head.k * 3;
      ctx.drawImage(glowSprite(COLORS.white), head.x - hs / 2, head.y - hs / 2, hs, hs);
    }

    // plexus of digital connections
    const nodePts = NODES.map((n) => {
      const vis = clamp((t - n.appear) / 0.15);
      const q = project(n.x, n.y + Math.sin(frame * 0.02 + n.x) * 20, n.z);
      return q && vis > 0 ? {...q, a: vis * depthFade(q.dz) * fadeIn} : null;
    });
    ctx.lineWidth = 1;
    for (let i = 0; i < nodePts.length; i++) {
      const a = nodePts[i];
      if (!a) continue;
      for (let j = i + 1; j < nodePts.length; j++) {
        const b = nodePts[j];
        if (!b) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const lim = 150 + 140 * Math.min(a.k, 1.2);
        if (d > lim) continue;
        ctx.globalAlpha = (1 - d / lim) * Math.min(a.a, b.a) * 0.55;
        ctx.strokeStyle = j % 3 ? COLORS.turquoise : COLORS.purple;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = a.a;
      const s = Math.max(6, 34 * a.k);
      ctx.drawImage(glowSprite(i % 4 ? COLORS.turquoise : COLORS.purple), a.x - s / 2, a.y - s / 2, s, s);
    }

    // abstract wireframe geometry
    for (const sh of SHAPES) {
      const vis = prog(t, sh.appear, sh.appear + 0.25, 'sine.out') * fadeIn;
      if (vis <= 0) continue;
      const ang = frame * 0.01 * sh.rot * 4 + sh.rot * 10;
      const ca = Math.cos(ang), sa = Math.sin(ang), cb = Math.cos(ang * 0.7), sb = Math.sin(ang * 0.7);
      const pv = icosa.v.map(([x, y, z]) => {
        let X = x * ca - z * sa, Z = x * sa + z * ca;
        let Y = y * cb - Z * sb; Z = y * sb + Z * cb;
        return project(sh.x + X * sh.r * 0.55, sh.y + Y * sh.r * 0.55, sh.z + Z * sh.r * 0.55);
      });
      if (pv.some((q) => !q)) continue;
      const df = depthFade(pv[0].dz);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = COLORS.turquoise;
      ctx.globalAlpha = 0.5 * vis * df;
      ctx.beginPath();
      for (const [i, j] of icosa.e) { ctx.moveTo(pv[i].x, pv[i].y); ctx.lineTo(pv[j].x, pv[j].y); }
      ctx.stroke();
      for (const q of pv) {
        const s = 22 * q.k * 3;
        ctx.globalAlpha = 0.8 * vis * df;
        ctx.drawImage(glowSprite(COLORS.white), q.x - s / 2, q.y - s / 2, s, s);
      }
    }

    // exit: bright core blooms at the vanishing point — matches Scene 02's first frame
    const flare = prog(t, 0.84, 1, 'power2.in');
    if (flare > 0) {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
      fg.addColorStop(0, rgba(COLORS.white, flare));
      fg.addColorStop(0.35, rgba(COLORS.turquoise, 0.7 * flare));
      fg.addColorStop(0.7, rgba(COLORS.violet, 0.4 * flare));
      fg.addColorStop(1, rgba(COLORS.violet, 0));
      ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  return (
    <SceneFrame>
      <CanvasLayer draw={draw} />
    </SceneFrame>
  );
};
