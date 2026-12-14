// Scene 03b — Architectural Visualization: a modern pavilion at dusk that
// builds from glowing blueprint lines into a lit, materialised space.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeStage, CameraRig} from '../../components/ThreeStage';
import {additive, toVec3, glowTexture} from '../../components/three-kit';
import {COLORS} from '../../config';
import {prog, lerp, clamp} from '../../utils';

// [w, h, d, x, y, z, material]
const BLOCKS = [
  [22, 0.5, 13, 0, 0.25, 0, 'stone'], // plinth
  [26, 0.38, 15, 1.5, 4.3, -0.5, 'roof'], // cantilevered roof
  [0.6, 3.8, 9, -9.6, 2.4, -1.5, 'wall'], // side wall
  [8, 3.8, 0.5, -5.2, 2.4, -6.1, 'wall'], // back wall
  [0.12, 3.8, 0.12, 9.5, 2.4, 5.6, 'steel'],
  [0.12, 3.8, 0.12, 9.5, 2.4, -5.6, 'steel'],
  [0.12, 3.8, 0.12, 2.5, 2.4, 5.6, 'steel'],
  [12.5, 3.8, 0.06, 3.3, 2.4, 3.2, 'glass'], // front glazing
  [0.06, 3.8, 9.2, 9.5, 2.4, -1.4, 'glass'], // side glazing
  [3.6, 0.7, 1.4, -2, 0.85, -2.5, 'fabric'], // lounge
  [1.4, 0.7, 3.2, -4.8, 0.85, -0.8, 'fabric'],
  [2.2, 0.35, 1.2, -2.2, 0.68, -0.4, 'oak'],
  [7, 0.08, 0.08, -5.2, 3.6, -5.82, 'led'], // turquoise LED line
  [14, 0.12, 6, 4, 0.06, 9.8, 'water'], // reflecting pool
  [10, 0.3, 2, -10, 0.15, 9.5, 'stone'],
];

const MATS = () => ({
  stone: new THREE.MeshStandardMaterial({color: '#cfcad8', roughness: 0.85, metalness: 0.0}),
  roof: new THREE.MeshStandardMaterial({color: '#e9e7ef', roughness: 0.7, metalness: 0.0}),
  wall: new THREE.MeshStandardMaterial({color: '#4a4558', roughness: 0.75, metalness: 0.05}),
  steel: new THREE.MeshStandardMaterial({color: '#1b1a22', roughness: 0.35, metalness: 0.8}),
  glass: new THREE.MeshStandardMaterial({color: '#9fd6ff', roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.22}),
  fabric: new THREE.MeshStandardMaterial({color: '#d8cfc4', roughness: 0.95}),
  oak: new THREE.MeshStandardMaterial({color: '#8a6440', roughness: 0.6}),
  led: new THREE.MeshBasicMaterial({color: toVec3(COLORS.turquoise)}),
  water: new THREE.MeshStandardMaterial({color: '#0b3c52', roughness: 0.08, metalness: 0.9, emissive: toVec3(COLORS.turquoise), emissiveIntensity: 0.25}),
});

const Pavilion = ({t}) => {
  const d = useMemo(() => {
    const mats = MATS();
    Object.values(mats).forEach((m) => { m.transparent = true; m.userData.base = m.opacity; });
    const items = BLOCKS.map(([w, h, dd, x, y, z, m], i) => {
      const geo = new THREE.BoxGeometry(w, h, dd);
      return {geo, edges: new THREE.EdgesGeometry(geo), pos: [x, y, z], mat: mats[m], i};
    });
    return {mats, items, line: additive(new THREE.LineBasicMaterial({color: toVec3(COLORS.turquoise)}))};
  }, []);
  const solid = prog(t, 0.28, 0.6, 'power2.inOut');
  Object.values(d.mats).forEach((m) => (m.opacity = (m.userData.base ?? 1) * solid));
  d.line.opacity = lerp(0.95, 0.12, prog(t, 0.35, 0.65));
  return d.items.map((it) => {
    const s = prog(t, 0.0 + it.i * 0.012, 0.22 + it.i * 0.012, 'power3.out');
    return (
      <group key={it.i} position={it.pos} scale={[1, Math.max(0.001, lerp(0.02, 1, s)), 1]}>
        <mesh geometry={it.geo} material={it.mat} castShadow receiveShadow />
        <lineSegments geometry={it.edges} material={d.line} />
      </group>
    );
  });
};

const Ground = ({t}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: '#1a1726', roughness: 0.9, transparent: true}), []);
  const grid = useMemo(() => additive(new THREE.LineBasicMaterial({color: toVec3(COLORS.blue)})), []);
  const gridGeo = useMemo(() => {
    const pts = [];
    for (let i = -60; i <= 60; i += 3) { pts.push(i, 0, -60, i, 0, 60, -60, 0, i, 60, 0, i); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  m.opacity = prog(t, 0.2, 0.55);
  grid.opacity = 0.35 * (1 - prog(t, 0.3, 0.6));
  return (
    <group>
      <mesh material={m} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <lineSegments geometry={gridGeo} material={grid} position={[0, 0.01, 0]} />
    </group>
  );
};

const Sky = ({t}) => {
  const m = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {uMix: {value: 0}},
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: /* glsl */ `
          uniform float uMix; varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 top = vec3(0.04,0.03,0.16);
            vec3 mid = vec3(0.20,0.10,0.48);
            vec3 hor = vec3(0.30,0.62,0.78);
            vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h));
            c = mix(c, top, smoothstep(0.18, 0.6, h));
            c = mix(c, vec3(0.03,0.02,0.07), smoothstep(0.0,-0.1,h));
            gl_FragColor = vec4(mix(vec3(0.01,0.01,0.04), c, uMix), 1.0);
          }`,
      }),
    []
  );
  m.uniforms.uMix.value = prog(t, 0.15, 0.6);
  return <mesh material={m}><sphereGeometry args={[300, 32, 16]} /></mesh>;
};

const InteriorGlow = ({t}) => {
  const m = useMemo(() => additive(new THREE.SpriteMaterial({map: glowTexture(), color: new THREE.Color('#ffcf8f')})), []);
  m.opacity = 0.55 * prog(t, 0.45, 0.75);
  return (
    <group>
      <sprite material={m} position={[-3, 2.4, -2]} scale={[16, 7, 1]} />
      <sprite material={m} position={[4, 2.2, -1]} scale={[12, 6, 1]} />
    </group>
  );
};

export const Architecture = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const k = prog(t, 0, 1, 'sine.inOut');
  const ang = lerp(-0.85, -0.25, k);
  const dist = lerp(34, 27, k);
  const lit = prog(t, 0.4, 0.75);
  const entry = 1 - prog(t, 0, 0.16, 'power2.out');
  const streak = prog(t, 0.84, 1, 'expo.in');
  return (
    <AbsoluteFill style={{background: '#02010a'}}>
      <ThreeStage shadows>
        <Sky t={t} />
        <fog attach="fog" args={['#1a2350', 45, 190]} />
        <hemisphereLight args={['#7d6bff', '#120d22', 0.55 + 0.4 * lit]} />
        <directionalLight position={[-30, 40, 25]} intensity={1.6 * prog(t, 0.25, 0.6)} color="#c9d8ff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
        <pointLight position={[-3, 3.2, -2]} intensity={60 * lit} distance={22} color="#ffcf8f" />
        <pointLight position={[4, 3, 0]} intensity={40 * lit} distance={18} color="#ffd9a8" />
        <pointLight position={[-5, 3.3, -5]} intensity={30 * lit} distance={10} color={COLORS.turquoise} />
        <CameraRig pos={[Math.sin(ang) * dist, lerp(3.2, 2.4, k), Math.cos(ang) * dist]} target={[lerp(-1, 1.5, k), 2.2, 0]} fov={40} />
        <Ground t={t} />
        <Pavilion t={t} />
        <InteriorGlow t={t} />
      </ThreeStage>
      {/* entry: residual light from the gate */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${entry}) 0%, rgba(20,216,208,${entry * 0.9}) 45%, rgba(106,44,255,${entry * 0.7}) 100%)`}} />
      {/* exit: anamorphic light streak that opens into the next shot */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: '140%', height: `${clamp(2 + 1100 * Math.pow(streak, 2.2), 0, 1200)}px`, opacity: clamp(streak * 3), background: `linear-gradient(90deg, rgba(20,216,208,0) 0%, rgba(20,216,208,0.85) 25%, rgba(255,255,255,1) 50%, rgba(106,44,255,0.85) 75%, rgba(106,44,255,0) 100%)`, filter: 'blur(6px)'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
