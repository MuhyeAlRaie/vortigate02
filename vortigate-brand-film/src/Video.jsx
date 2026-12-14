import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import '@fontsource/montserrat/300.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import {SCENES} from './config';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';

export const SCENE_COMPONENTS = {Scene01, Scene02, Scene03, Scene04, Scene05};

/** Full 30-second film: the five scenes in sequence + soundtrack. */
export const Video = ({withAudio = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Series>
      {SCENES.map((s) => {
        const C = SCENE_COMPONENTS[s.id];
        return (
          <Series.Sequence key={s.id} durationInFrames={s.duration} name={`${s.id} — ${s.name}`}>
            <C />
          </Series.Sequence>
        );
      })}
    </Series>
    {withAudio ? <Audio src={staticFile('assets/soundtrack.wav')} /> : null}
  </AbsoluteFill>
);
