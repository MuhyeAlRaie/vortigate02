// Scene 05 — Brand Statement
// The lockup rises, the slogan is revealed line by line, followed by the
// services line and website, then a soft glow and cinematic fade-out.
import React, {useCallback} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneFrame} from '../components/SceneFrame';
import {CanvasLayer} from '../components/CanvasLayer';
import {Logo, emblemGeometry} from '../components/Logo';
import {drawHalo, drawAtmosphere} from '../components/Halo';
import {LOCKUP} from './Scene04';
import {BRAND, COLORS, FONT_FAMILY, sceneById} from '../config';
import {prog, lerp, rgba} from '../utils';

const FINAL = {cx: 960, cy: 360, size: 560};
const TEXT_TOP = 680;

const RevealLine = ({children, p, style}) => (
  <div style={{overflow: 'hidden', paddingBottom: 6}}>
    <div style={{transform: `translateY(${(1 - p) * 110}%)`, opacity: Math.min(1, p * 1.6), ...style}}>{children}</div>
  </div>
);

export const Scene05 = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: D} = useVideoConfig();
  const t = frame / D;
  const offset = sceneById('Scene04').duration; // continue Scene 04's particle clock

  const mv = prog(t, 0.0, 0.3, 'power3.inOut');
  const startSize = LOCKUP.size * LOCKUP.endScale;
  const cx = lerp(LOCKUP.cx, FINAL.cx, mv);
  const cy = lerp(LOCKUP.cy, FINAL.cy, mv);
  const size = lerp(startSize, FINAL.size, mv);
  const em = emblemGeometry(cx, cy, size);

  const l1 = prog(t, 0.2, 0.42, 'expo.out');
  const l2 = prog(t, 0.29, 0.51, 'expo.out');
  const rule = prog(t, 0.44, 0.6, 'power3.inOut');
  const svc = prog(t, 0.5, 0.66, 'power2.out');
  const web = prog(t, 0.57, 0.73, 'power2.out');
  const finalGlow = prog(t, 0.68, 0.82, 'sine.inOut') * (1 - prog(t, 0.86, 1));
  const fadeOut = prog(t, 0.84, 1, 'sine.in');

  const draw = useCallback(
    (ctx, {frame: f, width: W, height: H}) => {
      drawAtmosphere(ctx, {W, H, x: em.x, y: em.y, intensity: 1 + 0.5 * finalGlow});
      drawHalo(ctx, {T: f + offset, x: em.x, y: em.y, r: em.d / 2, conv: 1, alpha: 0.65 + 0.35 * finalGlow});
    },
    [em.x, em.y, em.d, finalGlow, offset]
  );

  const tracking = (p) => `${lerp(0.62, 0.34, p)}em`;
  return (
    <SceneFrame>
      <CanvasLayer draw={draw} />
      <Logo cx={cx} cy={cy} size={size} part="emblem" style={{opacity: 0.38 + 0.3 * finalGlow}} imgStyle={{filter: 'blur(26px) saturate(1.6)'}} />
      <Logo cx={cx} cy={cy} size={size} part="emblem" />
      <Logo cx={cx} cy={cy} size={size} part="wordmark" />

      <AbsoluteFill style={{top: TEXT_TOP, alignItems: 'center', fontFamily: FONT_FAMILY, textAlign: 'center'}}>
        <RevealLine p={l1} style={{fontSize: 54, fontWeight: 300, color: COLORS.white, letterSpacing: tracking(l1), marginRight: `-${tracking(l1)}`}}>
          {BRAND.sloganLine1}
        </RevealLine>
        <RevealLine
          p={l2}
          style={{
            fontSize: 54, fontWeight: 600, letterSpacing: tracking(l2), marginRight: `-${tracking(l2)}`, marginTop: 4,
            background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.turquoise} 40%, ${COLORS.blue} 70%, #8B5CFF)`,
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          }}
        >
          {BRAND.sloganLine2}
        </RevealLine>
        <div style={{width: 520 * rule, height: 1, marginTop: 30, background: `linear-gradient(90deg, ${rgba(COLORS.turquoise, 0)}, ${rgba(COLORS.turquoise, 0.8)}, ${rgba(COLORS.turquoise, 0)})`}} />
        <div style={{marginTop: 26, fontSize: 20, fontWeight: 400, letterSpacing: '0.32em', marginRight: '-0.32em', color: rgba('#E6E3F5', 0.82), textTransform: 'uppercase', opacity: svc, transform: `translateY(${(1 - svc) * 12}px)`}}>
          {BRAND.services.join('  |  ')}
        </div>
        <div style={{marginTop: 20, fontSize: 24, fontWeight: 500, letterSpacing: '0.14em', marginRight: '-0.14em', color: COLORS.turquoise, opacity: web, transform: `translateY(${(1 - web) * 12}px)`, textShadow: `0 0 18px ${rgba(COLORS.turquoise, 0.45)}`}}>
          {BRAND.website}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{background: COLORS.black, opacity: fadeOut}} />
    </SceneFrame>
  );
};
