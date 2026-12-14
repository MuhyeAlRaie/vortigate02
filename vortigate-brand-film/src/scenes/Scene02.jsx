// Scene 02 — Connected Innovation
// Interlaced glowing structures inspired by the VORTIGATE symbol form and
// rotate in 3D space, surrounded by a node lattice, particles and light shafts.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SceneFrame} from '../components/SceneFrame';
import {ThreeStage, CameraRig} from '../components/ThreeStage';
import {additive, KnotCurve, gradientTube, glossyMaterial, haloMaterial, particleField, beamTexture, glowTexture, toVec3} from '../components/three-kit';
import {COLORS} from '../config';
import {prog, lerp, rng} from '../utils';

const KNOTS = [
  {rot: 0, offset: 0.0, radius: 0.2},
  {rot: Math.PI / 3, offset: 0.35, radius: 0.2},
];

const Structure = ({t, frame}) => {
  const parts = useMemo(
    () =>
      KNOTS.map((k) => {
        const curve = new KnotCurve(2, 3, 2.1, 0.95, k.rot, 0.9);
        return {
          geo: gradientTube(curve, {segments: 700, radius: k.radius, radial: 24, cycles: 2, offset: k.offset}),
          halo: gradientTube(curve, {segments: 350, radius: k.radius * 1.9, radial: 16, cycles: 2, offset: k.offset}),
          mat: glossyMaterial(COLORS.turquoise),
          hmat: haloMaterial(0.35),
        };
      }),
    []
  );
  // outer segmented ring — echoes the slotted outer band of the logo
  const ring = useMemo(() => {
    const segs = [];
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2 + 0.12, a1 = a0 + (Math.PI * 2) / 6 - 0.24;
      const g = new THREE.TorusGeometry(3.55, 0.07, 12, 60, a1 - a0);
      g.rotateZ(a0);
      segs.push(g);
    }
    return {segs, mat: new THREE.MeshBasicMaterial({color: toVec3(COLORS.purple), transparent: true})};
  }, []);

  const draw = prog(t, 0.04, 0.55, 'power3.inOut');
  const spin = frame * 0.006 + prog(t, 0, 1, 'sine.inOut') * 1.2;
  const pulse = 1 + 0.15 * Math.sin(frame * 0.15) * prog(t, 0.5, 0.7);
  return (
    <group rotation={[lerp(-0.9, -0.05, prog(t, 0, 0.9, 'sine.inOut')), Math.sin(t * 2.4) * 0.35, spin]}>
      {parts.map((p, i) => {
        const idx = p.geo.index.count;
        p.geo.setDrawRange(0, Math.floor((idx * draw) / 6) * 6);
        p.halo.setDrawRange(0, Math.floor((p.halo.index.count * draw) / 6) * 6);
        p.mat.uniforms.uBright.value = 1.0 + 0.25 * prog(t, 0.82, 1);
        p.hmat.uniforms.uStrength.value = 0.35 * pulse;
        return (
          <group key={i} rotation={[0, 0, i * 0.0]}>
            <mesh geometry={p.geo} material={p.mat} />
            <mesh geometry={p.halo} material={p.hmat} />
          </group>
        );
      })}
      {ring.segs.map((g, i) => {
        ring.mat.opacity = prog(t, 0.3 + i * 0.03, 0.5 + i * 0.03) * 0.85;
        return <mesh key={i} geometry={g} material={ring.mat} rotation={[0, 0, -spin * 0.6]} />;
      })}
    </group>
  );
};

// icosahedral lattice of nodes and connections orbiting the core
const Lattice = ({t, frame}) => {
  const data = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(6.5, 1);
    const edges = new THREE.EdgesGeometry(ico);
    const verts = [];
    const p = ico.attributes.position;
    const seen = new Set();
    for (let i = 0; i < p.count; i++) {
      const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
      if (!seen.has(key)) { seen.add(key); verts.push([p.getX(i), p.getY(i), p.getZ(i)]); }
    }
    return {
      edges,
      lmat: additive(new THREE.LineBasicMaterial({color: toVec3(COLORS.turquoise)})),
      verts,
      smat: additive(new THREE.SpriteMaterial({map: glowTexture(), color: toVec3(COLORS.turquoise)})),
    };
  }, []);
  const a = prog(t, 0.18, 0.5, 'sine.out');
  data.lmat.opacity = 0.22 * a;
  data.smat.opacity = 0.9 * a;
  return (
    <group rotation={[frame * 0.002, -frame * 0.004, 0.3]} scale={lerp(1.4, 1, prog(t, 0.15, 0.6, 'power2.out'))}>
      <lineSegments geometry={data.edges} material={data.lmat} />
      {data.verts.map((v, i) => (
        <sprite key={i} position={v} material={data.smat} scale={0.45 + 0.25 * Math.sin(frame * 0.1 + i)} />
      ))}
    </group>
  );
};

const Beams = ({t}) => {
  const mats = useMemo(
    () => [COLORS.purple, COLORS.turquoise, COLORS.violet].map((c) => additive(new THREE.MeshBasicMaterial({map: beamTexture(), color: toVec3(c), side: THREE.DoubleSide}))),
    []
  );
  const a = prog(t, 0.1, 0.5);
  mats.forEach((m, i) => (m.opacity = a * [0.22, 0.12, 0.18][i]));
  return (
    <group>
      <mesh material={mats[0]} position={[-4, 6, -8]} rotation={[0, 0, 0.45]}><planeGeometry args={[7, 26]} /></mesh>
      <mesh material={mats[1]} position={[5, 7, -10]} rotation={[0, 0, -0.35]}><planeGeometry args={[5, 28]} /></mesh>
      <mesh material={mats[2]} position={[0.5, 8, -14]} rotation={[0, 0, 0.05]}><planeGeometry args={[10, 30]} /></mesh>
    </group>
  );
};

const Particles = ({t, frame}) => {
  const f = useMemo(() => particleField({count: 2600, seed: 11, shell: [4.5, 22], size: [0.8, 2.6]}), []);
  f.mat.uniforms.uTime.value = frame / 30;
  f.mat.uniforms.uOpacity.value = prog(t, 0, 0.25);
  f.mat.uniforms.uScale.value = 70;
  return <points geometry={f.geo} material={f.mat} rotation={[0, frame * 0.0025, frame * 0.001]} />;
};

export const Scene02 = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  // camera: orbit + push; final beat flies through the centre of the structure
  const orbit = lerp(-0.6, 0.5, prog(t, 0, 0.85, 'sine.inOut'));
  const dist = lerp(15, 10.5, prog(t, 0, 0.8, 'power1.inOut')) - 10 * prog(t, 0.84, 1, 'expo.in');
  const pos = [Math.sin(orbit) * dist, lerp(2.5, 0.4, prog(t, 0, 0.85, 'sine.inOut')), Math.cos(orbit) * dist];
  const entryFlash = 1 - prog(t, 0, 0.14, 'power2.out');
  const exitFlash = prog(t, 0.9, 1, 'expo.in');
  return (
    <SceneFrame background={`radial-gradient(ellipse at 50% 55%, #160a44 0%, #07041a 45%, ${COLORS.black} 100%)`}>
      <ThreeStage>
        <CameraRig pos={pos} target={[0, 0, 0]} fov={38} roll={Math.sin(t * 3) * 0.04} />
        <Beams t={t} />
        <Particles t={t} frame={frame} />
        <Lattice t={t} frame={frame} />
        <Structure t={t} frame={frame} />
      </ThreeStage>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${entryFlash}) 0%, rgba(20,216,208,${entryFlash * 0.7}) 35%, rgba(74,22,224,${entryFlash * 0.4}) 70%, rgba(0,0,0,0) 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${exitFlash}) 0%, rgba(20,216,208,${exitFlash * 0.8}) 40%, rgba(74,22,224,${exitFlash * 0.5}) 100%)`, mixBlendMode: 'screen'}} />
    </SceneFrame>
  );
};
