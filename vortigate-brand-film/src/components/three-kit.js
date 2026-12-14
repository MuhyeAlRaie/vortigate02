// Shared Three.js building blocks: brand-gradient tube shader, fresnel glow,
// soft additive point particles and canvas-generated textures.
import * as THREE from 'three';
import {BRAND_GRADIENT} from '../config';
import {gradientAt, hexToRgb, rng} from '../utils';

/**
 * Additive glow that leaves the canvas alpha untouched, so glows add light
 * over the CSS background behind the transparent WebGL canvas.
 */
export function additive(mat) {
  mat.blending = THREE.CustomBlending;
  mat.blendEquation = THREE.AddEquation;
  mat.blendSrc = THREE.SrcAlphaFactor;
  mat.blendDst = THREE.OneFactor;
  mat.blendSrcAlpha = THREE.ZeroFactor;
  mat.blendDstAlpha = THREE.OneFactor;
  mat.depthWrite = false;
  mat.transparent = true;
  return mat;
}

export const toVec3 = (hex) => new THREE.Color(...hexToRgb(hex).map((v) => v / 255));

/** Tube along `curve` with a per-vertex brand gradient (cycles `cycles` times). */
export function gradientTube(curve, {segments = 600, radius = 0.1, radial = 20, cycles = 1, offset = 0, closed = true, stops = BRAND_GRADIENT} = {}) {
  const geo = new THREE.TubeGeometry(curve, segments, radius, radial, closed);
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i <= segments; i++) {
    let u = ((i / segments) * cycles + offset) % 1;
    u = u < 0.5 ? u * 2 : (1 - u) * 2; // ping-pong so the loop is seamless
    const c = toVec3(gradientAt(stops, u));
    for (let j = 0; j <= radial; j++) {
      const k = (i * (radial + 1) + j) * 3;
      if (k + 2 < col.length) { col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
    }
  }
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  return geo;
}

const surfaceVert = /* glsl */ `
attribute vec3 aColor;
varying vec3 vColor; varying vec3 vN; varying vec3 vV;
void main(){
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

/** Glossy surface lit by a key light + coloured rim (cheap, no post-fx). */
export const glossyMaterial = (rim = '#7FE9FF') =>
  new THREE.ShaderMaterial({
    uniforms: {uRim: {value: toVec3(rim)}, uBright: {value: 1}, uOpacity: {value: 1}},
    transparent: true,
    vertexShader: surfaceVert,
    fragmentShader: /* glsl */ `
      uniform vec3 uRim; uniform float uBright; uniform float uOpacity;
      varying vec3 vColor; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 n = normalize(vN);
        vec3 l = normalize(vec3(0.35,0.75,0.55));
        float dif = max(dot(n,l),0.0);
        float fr = pow(1.0 - max(dot(n,vV),0.0), 2.4);
        float sp = pow(max(dot(n, normalize(l + vV)),0.0), 48.0);
        vec3 c = vColor * (0.28 + 0.9*dif) + uRim * fr * 0.85 + vec3(sp) * 0.55;
        gl_FragColor = vec4(c * uBright, uOpacity);
      }`,
  });

/** Additive fresnel halo — wraps a slightly fatter copy of a mesh. */
export const haloMaterial = (strength = 0.7) =>
  additive(new THREE.ShaderMaterial({
    uniforms: {uStrength: {value: strength}},
    vertexShader: surfaceVert,
    fragmentShader: /* glsl */ `
      uniform float uStrength;
      varying vec3 vColor; varying vec3 vN; varying vec3 vV;
      void main(){
        float fr = pow(1.0 - abs(dot(normalize(vN), vV)), 3.0);
        gl_FragColor = vec4(vColor * fr * uStrength, 1.0);
      }`,
  }));

/** Soft round additive particles with per-point colour and size. */
export function particleField({count = 3000, seed = 1, spread = [30, 18, 30], colors = BRAND_GRADIENT, size = [0.6, 2.2], shell = null} = {}) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), siz = new Float32Array(count), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (shell) {
      const th = r() * Math.PI * 2, u = r() * 2 - 1, rad = shell[0] + r() * (shell[1] - shell[0]);
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(th) * s * rad, u * rad, Math.sin(th) * s * rad], i * 3);
    } else {
      pos.set([(r() - 0.5) * spread[0], (r() - 0.5) * spread[1], (r() - 0.5) * spread[2]], i * 3);
    }
    const c = toVec3(colors[Math.floor(r() * colors.length)]);
    col.set([c.r, c.g, c.b], i * 3);
    siz[i] = size[0] + r() * (size[1] - size[0]);
    ph[i] = r() * 6.28;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const mat = additive(new THREE.ShaderMaterial({
    uniforms: {uTime: {value: 0}, uOpacity: {value: 1}, uScale: {value: 60}},
    vertexShader: /* glsl */ `
      attribute vec3 aColor; attribute float aSize; attribute float aPhase;
      uniform float uTime; uniform float uScale;
      varying vec3 vColor; varying float vTw;
      void main(){
        vColor = aColor;
        vTw = 0.55 + 0.45*sin(uTime*2.0 + aPhase);
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = aSize * uScale / max(0.1, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying vec3 vColor; varying float vTw;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.0, d); a *= a;
        vec3 c = mix(vColor, vec3(1.0), smoothstep(0.35, 0.0, d)*0.7);
        gl_FragColor = vec4(c * a * uOpacity * vTw, 1.0);
      }`,
  }));
  return {geo, mat};
}

/** Soft vertical light-shaft texture for fake volumetric beams. */
let beamTex = null;
export function beamTexture() {
  if (beamTex) return beamTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 512;
  const g = c.getContext('2d');
  const h = g.createLinearGradient(0, 0, 128, 0);
  h.addColorStop(0, 'rgba(255,255,255,0)');
  h.addColorStop(0.5, 'rgba(255,255,255,1)');
  h.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = h; g.fillRect(0, 0, 128, 512);
  g.globalCompositeOperation = 'destination-in';
  const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, 'rgba(0,0,0,1)');
  v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 128, 512);
  beamTex = new THREE.CanvasTexture(c);
  return beamTex;
}

/** Radial glow sprite texture */
const glowTexCache = {};
export function glowTexture(inner = 0.0) {
  if (glowTexCache[inner]) return glowTexCache[inner];
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(Math.max(inner, 0.05), 'rgba(255,255,255,0.6)');
  grd.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  return (glowTexCache[inner] = new THREE.CanvasTexture(c));
}

/** Closed torus-knot curve (p,q) — basis for the interlaced symbol. */
export class KnotCurve extends THREE.Curve {
  constructor(p = 2, q = 3, R = 2, r = 0.8, rot = 0, zAmp = 1) {
    super();
    Object.assign(this, {p, q, R, r, rot, zAmp});
  }
  getPoint(t, target = new THREE.Vector3()) {
    const u = t * Math.PI * 2 * this.p;
    const qu = (this.q / this.p) * u;
    const cr = this.R + this.r * Math.cos(qu);
    const x = cr * Math.cos(u), y = cr * Math.sin(u), z = this.r * Math.sin(qu) * this.zAmp;
    const c = Math.cos(this.rot), s = Math.sin(this.rot);
    return target.set(x * c - y * s, x * s + y * c, z);
  }
}

/** seeded 2D value noise + fbm (terrain, procedural detail) */
export function makeNoise(seed = 1) {
  const r = rng(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256).map(() => r());
  const p = [...Array(256).keys()].sort(() => r() - 0.5);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const sm = (t) => t * t * (3 - 2 * t);
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const v = (a, b) => vals[perm[(perm[a & 255] + b) & 511]];
    const u = sm(xf), w = sm(yf);
    const a = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * u;
    const b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * u;
    return a + (b - a) * w;
  };
  return (x, y, oct = 5) => {
    let s = 0, amp = 0.5, f = 1;
    for (let i = 0; i < oct; i++) { s += amp * n2(x * f, y * f); f *= 2.03; amp *= 0.5; }
    return s;
  };
}
