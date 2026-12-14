// Scene 04 — Logo Formation (hero moment)
// Six luminous ribbons spiral in and lock into a circular structure; on the
// beat the original VORTIGATE symbol resolves inside it, a light sweep plays
// across it, then the wordmark is revealed.
import React, {useCallback} from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneFrame} from '../components/SceneFrame';
import {CanvasLayer} from '../components/CanvasLayer';
import {Logo, logoBox, emblemGeometry} from '../components/Logo';
import {drawHalo, drawAtmosphere} from '../components/Halo';
import {BRAND, COLORS, BRAND_GRADIENT} from '../config';
import {prog, lerp, clamp, rgba, glowSprite, gradientAt} from '../utils';

// Final lockup placement (shared with Scene 05)
export const LOCKUP = {cx: 960, cy: 540, size: 720, endScale: 1.025};

// key moments (fractions of the scene)
// impact lands exactly on the downbeat at 22.0 s (frame 90 of this scene)
export const K = {converge: 90 / 210, impact: 90 / 210, emblemIn: [90 / 210, 0.62], sweep: [0.6, 0.78], word: [0.62, 0.8]};

const RIBBON_COLORS = [COLORS.emerald, COLORS.turquoise, COLORS.blue, COLORS.violet, COLORS.turquoise, COLORS.purple];

export const Scene04 = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: D} = useVideoConfig();
  const t = frame / D;
  const breathe = lerp(1, LOCKUP.endScale, prog(t, 0.6, 1, 'sine.inOut'));
  const size = LOCKUP.size * breathe;
  const em = emblemGeometry(LOCKUP.cx, LOCKUP.cy, size);
  const R = em.d / 2;

  const draw = useCallback(
    (ctx, {frame: f, duration, width: W, height: H}) => {
      const t = f / duration;
      drawAtmosphere(ctx, {W, H, x: em.x, y: em.y, intensity: prog(t, 0, 0.35, 'sine.inOut') * (1 + 0.4 * prog(t, 0.43, 0.5) * (1 - prog(t, 0.5, 0.7)))});
      drawHalo(ctx, {T: f, x: em.x, y: em.y, r: R, conv: prog(t, 0.02, 0.5), alpha: prog(t, 0, 0.2) * (1 - 0.35 * prog(t, 0.6, 0.8))});

      ctx.globalCompositeOperation = 'lighter';
      // ribbons spiralling in
      const conv = prog(t, 0.03, K.converge, 'power2.inOut');
      const ribbonAlpha = 1 - prog(t, K.impact, 0.6, 'power1.out');
      if (ribbonAlpha > 0) {
        for (let i = 0; i < 6; i++) {
          const base = (i / 6) * Math.PI * 2;
          const pts = [];
          const N = 90;
          for (let k = 0; k < N; k++) {
            const lag = k * 0.0022;
            const c = prog(t - lag, 0.03 + i * 0.012, K.converge, 'power2.inOut');
            const ang = base + c * Math.PI * 2.4 + (t - lag) * 1.5;
            const rad = R * lerp(4.2 + (i % 2) * 0.8, 1.0, c) * (1 + 0.04 * Math.sin(ang * 3 + i));
            pts.push([em.x + Math.cos(ang) * rad, em.y + Math.sin(ang) * rad * lerp(0.6, 1, c)]);
          }
          const col = RIBBON_COLORS[i];
          const intro = ribbonAlpha * prog(t, 0.02, 0.1);
          const CH = 9; // tail fades out in chunks
          for (let ch = 0; ch < CH; ch++) {
            const a0 = Math.floor((ch * (N - 1)) / CH), a1 = Math.floor(((ch + 1) * (N - 1)) / CH);
            const fade = Math.pow(1 - ch / CH, 1.6);
            for (const [lw, al] of [[22, 0.05], [9, 0.14], [2.6, 0.9]]) {
              ctx.beginPath();
              for (let k = a0; k <= a1; k++) (k === a0 ? ctx.moveTo : ctx.lineTo).call(ctx, pts[k][0], pts[k][1]);
              ctx.strokeStyle = rgba(col, al * intro * fade);
              ctx.lineWidth = lw * (0.4 + 0.6 * fade);
              ctx.lineCap = 'round';
              ctx.stroke();
            }
          }
          const [hx, hy] = pts[0];
          ctx.globalAlpha = ribbonAlpha;
          ctx.drawImage(glowSprite(COLORS.white), hx - 30, hy - 30, 60, 60);
          ctx.globalAlpha = 1;
        }
      }
      // the circular structure: locks in on the beat, then dissolves into the symbol
      const ring = prog(t, 0.34, K.impact, 'power2.out') * (1 - prog(t, 0.5, 0.68));
      if (ring > 0) {
        const segs = 120;
        for (let s = 0; s < segs; s++) {
          const a0 = (s / segs) * Math.PI * 2 + t * 4;
          ctx.beginPath();
          ctx.arc(em.x, em.y, R * 1.02, a0, a0 + (Math.PI * 2) / segs + 0.01);
          ctx.strokeStyle = rgba(gradientAt(BRAND_GRADIENT, Math.abs(((s / segs) * 2) % 2 - 1)), 0.9 * ring);
          ctx.lineWidth = 5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(em.x, em.y, R * 1.02, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(COLORS.turquoise, 0.18 * ring);
        ctx.lineWidth = 30;
        ctx.stroke();
      }
      // shockwave on impact
      const sw = prog(t, K.impact, K.impact + 0.22, 'power2.out');
      if (sw > 0 && sw < 1) {
        ctx.beginPath();
        ctx.arc(em.x, em.y, R * lerp(1.0, 3.4, sw), 0, Math.PI * 2);
        ctx.strokeStyle = rgba(COLORS.turquoise, 0.5 * (1 - sw));
        ctx.lineWidth = lerp(8, 1, sw);
        ctx.stroke();
        const g = ctx.createRadialGradient(em.x, em.y, 0, em.x, em.y, R * 2.4);
        g.addColorStop(0, rgba(COLORS.white, 0.55 * (1 - sw)));
        g.addColorStop(0.4, rgba(COLORS.turquoise, 0.25 * (1 - sw)));
        g.addColorStop(1, rgba(COLORS.violet, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalCompositeOperation = 'source-over';
    },
    [em.x, em.y, R]
  );

  // symbol
  const ein = prog(t, K.emblemIn[0], K.emblemIn[1], 'expo.out');
  const emblemScale = lerp(1.14, 1, ein);
  const emblemBlur = lerp(22, 0, prog(t, K.emblemIn[0], K.emblemIn[1] - 0.04, 'power2.out'));
  const emblemBright = lerp(2.4, 1, prog(t, K.emblemIn[0], K.emblemIn[1] + 0.04, 'power2.out'));
  const glow = prog(t, K.emblemIn[0], 0.55) * (0.55 - 0.2 * prog(t, 0.6, 0.85)) + 0.06 * Math.sin(frame * 0.12) * prog(t, 0.6, 0.7);

  // light sweep across the symbol (masked by the logo's own alpha)
  const sweep = prog(t, K.sweep[0], K.sweep[1], 'power2.inOut');
  const box = logoBox(LOCKUP.cx, LOCKUP.cy, size);
  const cut = BRAND.wordmarkStart * 100;
  const sweepX = lerp(-40, 140, sweep);

  // wordmark
  const wp = prog(t, K.word[0], K.word[1], 'expo.out');
  const half = 50 * (1 - wp);
  const wordLine = prog(t, K.word[0] - 0.02, K.word[1] + 0.04, 'power2.inOut');

  const scaleAround = (s) => ({transform: `scale(${s})`, transformOrigin: `${((em.x - box.left) / box.width) * 100}% ${((em.y - box.top) / box.height) * 100}%`});

  return (
    <SceneFrame>
      <CanvasLayer draw={draw} />
      {/* soft bloom behind the symbol */}
      <Logo cx={LOCKUP.cx} cy={LOCKUP.cy} size={size} part="emblem" style={{opacity: glow, ...scaleAround(emblemScale * 1.03)}} imgStyle={{filter: 'blur(28px) saturate(1.6)'}} />
      <Logo cx={LOCKUP.cx} cy={LOCKUP.cy} size={size} part="emblem" style={{opacity: ein, ...scaleAround(emblemScale)}} imgStyle={{filter: `blur(${emblemBlur.toFixed(2)}px) brightness(${emblemBright.toFixed(3)})`}} />
      {sweep > 0 && sweep < 1 ? (
        <div
          style={{
            position: 'absolute', ...box,
            WebkitMaskImage: `url(${staticFile(BRAND.logo)})`, WebkitMaskSize: '100% 100%',
            maskImage: `url(${staticFile(BRAND.logo)})`, maskSize: '100% 100%',
            clipPath: `inset(0 0 ${100 - cut}% 0)`,
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweepX - 14}%, rgba(255,255,255,0.75) ${sweepX}%, rgba(255,255,255,0) ${sweepX + 14}%)`,
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
      {/* wordmark: opens from the centre outwards, guided by a thin light line */}
      <Logo cx={LOCKUP.cx} cy={LOCKUP.cy} size={size} part="wordmark" style={{clipPath: `inset(0 ${half}% 0 ${half}%)`, opacity: prog(t, K.word[0], K.word[0] + 0.06)}} />
      <div
        style={{
          position: 'absolute',
          left: LOCKUP.cx - 360 * wordLine, width: 720 * wordLine,
          top: box.top + (BRAND.contentBottom + 0.018) * size, height: 2,
          background: `linear-gradient(90deg, ${rgba(COLORS.turquoise, 0)}, ${rgba(COLORS.turquoise, 0.95)}, ${rgba(COLORS.white, 1)}, ${rgba(COLORS.turquoise, 0.95)}, ${rgba(COLORS.turquoise, 0)})`,
          opacity: 1 - prog(t, K.word[1], K.word[1] + 0.12),
          boxShadow: `0 0 14px ${COLORS.turquoise}`,
        }}
      />
    </SceneFrame>
  );
};
