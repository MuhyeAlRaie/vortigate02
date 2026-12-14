// Scene 03a — Immersive Worlds: first-person flight down a crystalline valley
// toward a glowing gate, framed by a minimal VR lens HUD.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeStage, CameraRig} from '../../components/ThreeStage';
import {additive, gradientTube, glossyMaterial, haloMaterial, particleField, glowTexture, toVec3, makeNoise} from '../../components/three-kit';
import {COLORS} from '../../config';
import {prog, lerp, rng, rgba} from '../../utils';

const PORTAL_Z = -150;

const Terrain = () => {
  const {geo, wire} = useMemo(() => {
    const noise = makeNoise(5);
    const g = new THREE.PlaneGeometry(260, 420, 110, 180);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const valley = Math.min(1, Math.pow(Math.abs(x) / 38, 1.6));
      const h = (noise(x * 0.025, z * 0.025) - 0.35) * 46 * valley + noise(x * 0.1, z * 0.1, 3) * 3;
      p.setY(i, h - 2);
    }
    g.translate(0, 0, -120);
    g.computeVertexNormals();
    const ng = g.toNonIndexed();
    ng.computeVertexNormals();
    return {geo: ng, wire: new THREE.WireframeGeometry(g)};
  }, []);
  const mats = useMemo(
    () => ({
      solid: new THREE.MeshStandardMaterial({color: '#140c3c', roughness: 0.55, metalness: 0.35, flatShading: true}),
      wire: additive(new THREE.LineBasicMaterial({color: toVec3(COLORS.turquoise), opacity: 0.16})),
    }),
    []
  );
  return (
    <group>
      <mesh geometry={geo} material={mats.solid} />
      <lineSegments geometry={wire} material={mats.wire} position={[0, 0.02, 0]} />
    </group>
  );
};

const Portal = ({frame}) => {
  const d = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, 13, 13, 0, Math.PI * 2);
    const path = new THREE.CatmullRomCurve3(curve.getPoints(120).map((p) => new THREE.Vector3(p.x, p.y, 0)), true);
    const inner = new THREE.ShaderMaterial({
      uniforms: {uTime: {value: 0}},
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: /* glsl */ `
        uniform float uTime; varying vec2 vUv;
        void main(){
          vec2 p = vUv*2.0-1.0; float r = length(p); float a = atan(p.y,p.x);
          float swirl = sin(a*6.0 + r*10.0 - uTime*3.0)*0.5+0.5;
          vec3 c = mix(vec3(0.08,0.85,0.82), vec3(0.42,0.17,1.0), swirl);
          float core = smoothstep(1.0, 0.0, r);
          vec3 col = c*core*0.55 + vec3(1.0)*pow(core,6.0)*0.9;
          gl_FragColor = vec4(col*smoothstep(1.0,0.92,r), 1.0);
        }`,
    });
    additive(inner);
    return {
      tube: gradientTube(path, {segments: 240, radius: 0.75, radial: 20, cycles: 2}),
      halo: gradientTube(path, {segments: 120, radius: 1.7, radial: 14, cycles: 2}),
      mat: glossyMaterial(COLORS.turquoise),
      hmat: haloMaterial(0.6),
      inner,
      glow: additive(new THREE.SpriteMaterial({map: glowTexture(), color: toVec3(COLORS.turquoise), opacity: 0.8})),
    };
  }, []);
  d.inner.uniforms.uTime.value = frame / 30;
  return (
    <group position={[0, 12, PORTAL_Z]}>
      <sprite material={d.glow} scale={[70, 70, 1]} position={[0, 0, -4]} />
      <mesh geometry={d.tube} material={d.mat} rotation={[0, 0, frame * 0.01]} />
      <mesh geometry={d.halo} material={d.hmat} rotation={[0, 0, frame * 0.01]} />
      <mesh material={d.inner}><circleGeometry args={[12.5, 64]} /></mesh>
    </group>
  );
};

const Crystals = ({frame}) => {
  const items = useMemo(() => {
    const r = rng(77);
    const geo = new THREE.OctahedronGeometry(1, 0);
    const mat = new THREE.MeshStandardMaterial({color: toVec3(COLORS.turquoise), emissive: toVec3(COLORS.blue), emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.6, flatShading: true});
    const mat2 = new THREE.MeshStandardMaterial({color: toVec3(COLORS.purple), emissive: toVec3(COLORS.violet), emissiveIntensity: 1.0, roughness: 0.2, metalness: 0.6, flatShading: true});
    return {geo, mats: [mat, mat2], list: Array.from({length: 26}, (_, i) => ({x: (r() < 0.5 ? -1 : 1) * (9 + r() * 30), y: 6 + r() * 16, z: 40 - r() * 190, s: 0.5 + r() * 1.6, ph: r() * 6, m: i % 2}))};
  }, []);
  return items.list.map((c, i) => (
    <mesh key={i} geometry={items.geo} material={items.mats[c.m]} position={[c.x, c.y + Math.sin(frame * 0.05 + c.ph) * 0.8, c.z]} rotation={[frame * 0.02 + c.ph, frame * 0.03, 0]} scale={[c.s * 0.6, c.s * 1.4, c.s * 0.6]} />
  ));
};

const Motes = ({frame}) => {
  const f = useMemo(() => particleField({count: 2200, seed: 3, spread: [140, 50, 260], size: [0.5, 1.8]}), []);
  f.mat.uniforms.uTime.value = frame / 30;
  f.mat.uniforms.uScale.value = 220;
  return <points geometry={f.geo} material={f.mat} position={[0, 20, -80]} />;
};

const Hud = ({t}) => {
  const a = prog(t, 0.05, 0.25) * (1 - prog(t, 0.8, 0.9));
  const c = rgba(COLORS.turquoise, 0.75 * a);
  const corner = (s) => ({position: 'absolute', width: 70, height: 70, borderColor: c, borderStyle: 'solid', borderWidth: 0, ...s});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* lens edge */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 62% 70% at 50% 50%, rgba(0,0,0,0) 72%, rgba(4,2,20,0.9) 100%)'}} />
      <div style={corner({left: 170, top: 120, borderLeftWidth: 2, borderTopWidth: 2})} />
      <div style={corner({right: 170, top: 120, borderRightWidth: 2, borderTopWidth: 2})} />
      <div style={corner({left: 170, bottom: 120, borderLeftWidth: 2, borderBottomWidth: 2})} />
      <div style={corner({right: 170, bottom: 120, borderRightWidth: 2, borderBottomWidth: 2})} />
      {/* reticle */}
      <div style={{position: 'absolute', left: 960 - 34, top: 540 - 34, width: 68, height: 68, borderRadius: '50%', border: `1.5px solid ${c}`}} />
      <div style={{position: 'absolute', left: 960 - 3, top: 540 - 3, width: 6, height: 6, borderRadius: '50%', background: c}} />
      {/* horizon ticks */}
      {Array.from({length: 13}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 960 + (i - 6) * 34, top: 940, width: 1.5, height: i % 3 === 0 ? 18 : 9, background: c}} />
      ))}
      <div style={{position: 'absolute', left: 1700, top: 340, width: 1.5, height: 400, background: `linear-gradient(${rgba(COLORS.turquoise, 0)}, ${c}, ${rgba(COLORS.turquoise, 0)})`}} />
      <div style={{position: 'absolute', left: 218, top: 340, width: 1.5, height: 400, background: `linear-gradient(${rgba(COLORS.turquoise, 0)}, ${c}, ${rgba(COLORS.turquoise, 0)})`}} />
    </AbsoluteFill>
  );
};

export const ImmersiveWorlds = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const z = lerp(60, -40, prog(t, 0, 0.78, 'sine.inOut')) + lerp(0, PORTAL_Z + 35, prog(t, 0.72, 1, 'expo.in'));
  const y = lerp(13, 9.5, prog(t, 0, 1, 'sine.inOut'));
  const roll = Math.sin(t * Math.PI * 1.5) * 0.05;
  const flash = prog(t, 0.86, 1, 'expo.in');
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#05021a 0%, #160a46 45%, #1d0f5c 56%, #05030f 70%)'}}>
      <ThreeStage>
        <fog attach="fog" args={['#120836', 40, 260]} />
        <hemisphereLight args={['#5a3cff', '#0a0620', 0.9]} />
        <directionalLight position={[0, 30, -200]} intensity={2.2} color={COLORS.turquoise} />
        <directionalLight position={[-60, 40, 80]} intensity={0.6} color={COLORS.purple} />
        <CameraRig pos={[Math.sin(t * 3) * 1.5, y, z]} target={[0, lerp(9, 12, prog(t, 0.6, 1)), z - 80]} fov={58} roll={roll} />
        <Terrain />
        <Crystals frame={frame} />
        <Portal frame={frame} />
        <Motes frame={frame} />
      </ThreeStage>
      <Hud t={t} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${flash}) 0%, rgba(20,216,208,${flash * 0.9}) 45%, rgba(106,44,255,${flash * 0.7}) 100%)`}} />
    </AbsoluteFill>
  );
};
