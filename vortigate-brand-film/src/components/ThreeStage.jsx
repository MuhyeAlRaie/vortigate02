import React, {useLayoutEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {WIDTH, HEIGHT} from '../config';

/** Camera driven per frame: pos [x,y,z], target [x,y,z], fov, roll. */
export const CameraRig = ({pos, target = [0, 0, 0], fov = 40, roll = 0}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 600;
    camera.position.set(...pos);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const ThreeStage = ({children, style, shadows = false}) => (
  <ThreeCanvas
    width={WIDTH}
    height={HEIGHT}
    style={{position: 'absolute', inset: 0, ...style}}
    gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
    dpr={1}
    shadows={shadows}
  >
    {children}
  </ThreeCanvas>
);
