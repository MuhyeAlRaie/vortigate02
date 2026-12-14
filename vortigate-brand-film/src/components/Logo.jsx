import React from 'react';
import {Img, staticFile} from 'remotion';
import {BRAND} from '../config';

/**
 * The official VORTIGATE logo, never redrawn. `part` shows the full lockup,
 * only the symbol, or only the wordmark — all three are crops of the SAME
 * image placed at the SAME position, so they always line up exactly.
 *
 * Position is given by the centre of the artwork (cx, cy) in px and the
 * rendered height of the logo file (size).
 */
export const CONTENT_CENTER_X = 0.4927;
export const CONTENT_CENTER_Y = (BRAND.contentTop + BRAND.contentBottom) / 2;

export const logoBox = (cx, cy, size) => {
  const w = size * BRAND.logoAspect;
  return {left: cx - CONTENT_CENTER_X * w, top: cy - CONTENT_CENTER_Y * size, width: w, height: size};
};
/** screen position of the symbol's centre and its diameter */
export const emblemGeometry = (cx, cy, size) => {
  const b = logoBox(cx, cy, size);
  return {x: b.left + BRAND.emblem.cx * b.width, y: b.top + BRAND.emblem.cy * size, d: BRAND.emblem.diameter * b.width};
};

export const Logo = ({cx, cy, size, part = 'full', style, imgStyle}) => {
  const b = logoBox(cx, cy, size);
  const cut = BRAND.wordmarkStart * 100;
  let clipPath = 'none';
  let filter;
  if (part === 'emblem') clipPath = `inset(0 0 ${100 - cut}% 0)`;
  if (part === 'wordmark') {
    clipPath = `inset(${cut}% 0 0 0)`;
    if (BRAND.wordmarkOnDark === 'white') filter = 'brightness(0) invert(1)';
  }
  return (
    <div style={{position: 'absolute', ...b, ...style}}>
      <Img
        src={staticFile(BRAND.logo)}
        style={{width: '100%', height: '100%', display: 'block', clipPath, ...imgStyle, filter: [filter, imgStyle?.filter].filter(Boolean).join(' ') || undefined}}
      />
    </div>
  );
};
