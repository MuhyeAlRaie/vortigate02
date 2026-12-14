// Scene 03 — Beyond Reality: three technology sequences, each with its own
// transition (through the gate · anamorphic light sweep · dissolve to dark).
import React from 'react';
import {Sequence, useVideoConfig} from 'remotion';
import {SceneFrame} from '../components/SceneFrame';
import {ImmersiveWorlds} from './scene03/ImmersiveWorlds';
import {Architecture} from './scene03/Architecture';
import {InteractiveTech} from './scene03/InteractiveTech';

export const Scene03 = () => {
  const {durationInFrames} = useVideoConfig();
  const part = Math.round(durationInFrames / 3);
  return (
    <SceneFrame>
      <Sequence durationInFrames={part} name="Immersive Worlds"><ImmersiveWorlds /></Sequence>
      <Sequence from={part} durationInFrames={part} name="Architectural Visualization"><Architecture /></Sequence>
      <Sequence from={part * 2} durationInFrames={durationInFrames - part * 2} name="Interactive Technology"><InteractiveTech /></Sequence>
    </SceneFrame>
  );
};
