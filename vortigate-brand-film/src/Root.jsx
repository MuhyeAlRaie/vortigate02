import React from 'react';
import {Composition} from 'remotion';
import {Video, SCENE_COMPONENTS} from './Video';
import {FPS, WIDTH, HEIGHT, TOTAL_FRAMES, SCENES} from './config';
import '@fontsource/montserrat/300.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';

export const RemotionRoot = () => (
  <>
    <Composition id="VortigateBrandFilm" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{withAudio: true}} />
    {/* Each scene on its own — for previewing and per-scene rendering */}
    {SCENES.map((s) => (
      <Composition key={s.id} id={s.id} component={SCENE_COMPONENTS[s.id]} durationInFrames={s.duration} fps={FPS} width={WIDTH} height={HEIGHT} />
    ))}
  </>
);
