import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {WIDTH, HEIGHT} from '../config';

/**
 * Full-frame <canvas> redrawn synchronously for every frame.
 * draw(ctx, {frame, duration, width, height}) must be deterministic.
 */
export const CanvasLayer = ({draw, style}) => {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  useLayoutEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    draw(ctx, {frame, duration: durationInFrames, width: WIDTH, height: HEIGHT});
  }, [frame, durationInFrames, draw]);
  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}}
    />
  );
};
