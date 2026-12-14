import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {WIDTH, HEIGHT, COLORS} from '../config';
import {rng} from '../utils';

let noiseTile = null;
const getNoiseTile = () => {
  if (noiseTile) return noiseTile;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(r() * 255);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  noiseTile = c;
  return c;
};

/** Subtle animated film grain — a cached noise tile shifted every frame. */
export const FilmGrain = ({opacity = 0.055}) => {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const ctx = ref.current.getContext('2d');
    const r = rng(frame * 13 + 5);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = ctx.createPattern(getNoiseTile(), 'repeat');
    ctx.translate(-Math.floor(r() * 256), -Math.floor(r() * 256));
    ctx.fillRect(0, 0, WIDTH + 256, HEIGHT + 256);
  }, [frame]);
  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}
    />
  );
};

export const Vignette = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Wraps every scene: dark base, content, then grain + vignette on top. */
export const SceneFrame = ({children, background = COLORS.black, grain = 0.055, vignette = 0.75}) => (
  <AbsoluteFill style={{background, overflow: 'hidden'}}>
    {children}
    <Vignette strength={vignette} />
    <FilmGrain opacity={grain} />
  </AbsoluteFill>
);
