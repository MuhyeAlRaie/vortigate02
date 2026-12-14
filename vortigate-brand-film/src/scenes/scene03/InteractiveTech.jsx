// Scene 03c — Interactive Technology: floating holographic interfaces in
// 3D space; a touch point activates the system and data flows between panels.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../config';
import {prog, lerp, rgba, rng, clamp} from '../../utils';

const TQ = COLORS.turquoise;
const label = {fontFamily: FONT_FAMILY, fontWeight: 500, fontSize: 15, letterSpacing: '0.28em', color: rgba(TQ, 0.85)};

const Panel = ({x, y, z, ry, rx = 0, w, h, appear, t, children, active = 0}) => {
  const a = prog(t, appear, appear + 0.18, 'power3.out');
  const out = prog(t, 0.86, 1, 'power2.in');
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h,
        transform: `translateZ(${z - 260 * (1 - a) - 400 * out}px) rotateY(${ry}deg) rotateX(${rx}deg)`,
        opacity: a * (1 - out),
        borderRadius: 18,
        border: `1px solid ${rgba(TQ, 0.45 + 0.4 * active)}`,
        background: `linear-gradient(145deg, ${rgba('#2a1a8a', 0.42)}, ${rgba('#06102e', 0.55)})`,
        boxShadow: `0 0 ${30 + 40 * active}px ${rgba(TQ, 0.18 + 0.3 * active)}, inset 0 0 40px ${rgba(COLORS.purple, 0.25)}`,
        padding: 26, boxSizing: 'border-box', overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

const Globe = ({frame, t}) => {
  const pts = [];
  const r = 150;
  const rot = frame * 0.02;
  for (let lat = -80; lat <= 80; lat += 10) {
    const n = Math.max(6, Math.round(36 * Math.cos((lat * Math.PI) / 180)));
    for (let i = 0; i < n; i++) {
      const lo = (i / n) * Math.PI * 2 + rot, la = (lat * Math.PI) / 180;
      const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
      pts.push([x * r, -y * r, z]);
    }
  }
  const sweep = (frame * 4) % 360;
  return (
    <svg width={360} height={360} viewBox="-180 -180 360 360">
      <defs>
        <radialGradient id="gcore"><stop offset="0%" stopColor={TQ} stopOpacity="0.35" /><stop offset="100%" stopColor={COLORS.violet} stopOpacity="0" /></radialGradient>
      </defs>
      <circle r={170} fill="url(#gcore)" />
      {pts.map(([x, y, z], i) => (
        <circle key={i} cx={x} cy={y} r={z > 0 ? 1.9 : 1} fill={z > 0 ? TQ : COLORS.purple} opacity={z > 0 ? 0.4 + 0.6 * z : 0.25} />
      ))}
      {[0, 60, 120].map((a, i) => (
        <ellipse key={i} rx={172} ry={42} fill="none" stroke={rgba(i === 1 ? COLORS.emerald : TQ, 0.55)} strokeWidth={1.2} transform={`rotate(${a + frame * 0.4})`} strokeDasharray="4 8" />
      ))}
      <path d={`M0 0 L ${170 * Math.cos((sweep * Math.PI) / 180)} ${170 * Math.sin((sweep * Math.PI) / 180)}`} stroke={rgba(TQ, 0.8)} strokeWidth={1.5} />
    </svg>
  );
};

const Chart = ({t}) => {
  const r = rng(9);
  const vals = Array.from({length: 24}, (_, i) => 0.25 + 0.5 * (i / 23) + (r() - 0.5) * 0.22);
  const W = 400, H = 150;
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${(i / 23) * W},${H - v * H}`).join(' ');
  const p = prog(t, 0.15, 0.6, 'power2.inOut');
  return (
    <svg width={W} height={H + 10} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="carea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={TQ} stopOpacity="0.35" /><stop offset="100%" stopColor={TQ} stopOpacity="0" /></linearGradient>
        <clipPath id="cclip"><rect x={0} y={-10} width={W * p} height={H + 20} /></clipPath>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke={rgba('#ffffff', 0.08)} />)}
      <g clipPath="url(#cclip)">
        <path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#carea)" />
        <path d={d} fill="none" stroke={TQ} strokeWidth={2.5} />
      </g>
      <circle cx={W * p} cy={H - vals[Math.min(23, Math.round(p * 23))] * H} r={5} fill="#fff" opacity={p > 0.02 ? 1 : 0} />
    </svg>
  );
};

const Gauges = ({t}) => {
  const items = [['TRACKING', 0.96, TQ], ['RENDER', 0.88, COLORS.emerald], ['SYNC', 0.99, COLORS.purple]];
  return (
    <div style={{display: 'flex', gap: 26, marginTop: 18}}>
      {items.map(([name, v, c], i) => {
        const p = prog(t, 0.25 + i * 0.05, 0.6 + i * 0.05, 'power3.out') * v;
        const C = 2 * Math.PI * 38;
        return (
          <div key={name} style={{textAlign: 'center'}}>
            <svg width={96} height={96} viewBox="-48 -48 96 96">
              <circle r={38} fill="none" stroke={rgba('#ffffff', 0.1)} strokeWidth={6} />
              <circle r={38} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${C * p} ${C}`} transform="rotate(-90)" />
              <text y={7} textAnchor="middle" fill="#fff" style={{fontFamily: FONT_FAMILY, fontWeight: 600, fontSize: 20}}>{Math.round(p * 100)}</text>
            </svg>
            <div style={{...label, fontSize: 11, marginTop: 6}}>{name}</div>
          </div>
        );
      })}
    </div>
  );
};

const NODE_R = rng(31);
const NODES = Array.from({length: 11}, (_, i) => [30 + NODE_R() * 300, 20 + NODE_R() * 150]);
const EDGES = [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [5, 6], [3, 7], [7, 8], [6, 9], [9, 10], [8, 10], [2, 5]];
const Network = ({frame, t}) => (
  <svg width={360} height={200}>
    {EDGES.map(([a, b], i) => {
      const [x1, y1] = NODES[a], [x2, y2] = NODES[b];
      const ph = ((frame * 0.025 + i * 0.37) % 1);
      const vis = prog(t, 0.3 + i * 0.015, 0.45 + i * 0.015);
      return (
        <g key={i} opacity={vis}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(TQ, 0.4)} strokeWidth={1.2} />
          <circle cx={lerp(x1, x2, ph)} cy={lerp(y1, y2, ph)} r={2.6} fill="#fff" />
        </g>
      );
    })}
    {NODES.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 7 : 4.5} fill={i % 4 === 0 ? COLORS.emerald : COLORS.purple} stroke="#fff" strokeOpacity={0.6} opacity={prog(t, 0.28 + i * 0.012, 0.4 + i * 0.012)} />
    ))}
  </svg>
);

const Bars = ({frame}) => (
  <div style={{display: 'flex', alignItems: 'flex-end', gap: 7, height: 90, marginTop: 16}}>
    {Array.from({length: 16}).map((_, i) => {
      const h = 18 + 70 * (0.5 + 0.5 * Math.sin(frame * 0.18 + i * 0.7) * Math.cos(frame * 0.07 + i));
      return <div key={i} style={{width: 10, height: h, borderRadius: 3, background: `linear-gradient(${TQ}, ${COLORS.violet})`}} />;
    })}
  </div>
);

const FloorGrid = ({frame}) => {
  const hy = 640, vx = 960, vy = 330; // horizon line, vanishing point
  const lines = [];
  for (let i = -24; i <= 24; i++) {
    const xb = vx + i * 260; // x at the bottom edge
    const k = (hy - vy) / (1080 - vy);
    lines.push(<line key={'v' + i} x1={vx + (xb - vx) * k} y1={hy} x2={xb} y2={1080} />);
  }
  const off = (frame * 0.035) % 1;
  for (let j = 0; j < 14; j++) {
    const d = j + 1 - off; // depth units
    const y = vy + (1080 - vy) / (d * 0.55 + 0.45) ;
    if (y < hy || y > 1080) continue;
    lines.push(<line key={'h' + j} x1={0} y1={y} x2={1920} y2={y} />);
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gridfade" x1="0" y1={hy} x2="0" y2={1080} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={TQ} stopOpacity="0" />
          <stop offset="35%" stopColor={TQ} stopOpacity="0.28" />
          <stop offset="100%" stopColor={TQ} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g stroke="url(#gridfade)" strokeWidth={1.2}>{lines}</g>
    </svg>
  );
};

export const InteractiveTech = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  // touch interaction on the central panel
  const tap = prog(t, 0.42, 0.5, 'power2.inOut');
  const ripple = prog(t, 0.5, 0.75, 'power2.out');
  const active = clamp(prog(t, 0.5, 0.58) * (1 - 0.5 * prog(t, 0.75, 0.9)));
  const cursorX = lerp(1320, 960, prog(t, 0.25, 0.5, 'power3.inOut'));
  const cursorY = lerp(820, 560, prog(t, 0.25, 0.5, 'power3.inOut'));
  const entryLight = 1 - prog(t, 0, 0.16, 'power2.out');
  const exitDark = prog(t, 0.88, 1, 'sine.in');
  const rotY = lerp(-12, 9, prog(t, 0, 1, 'sine.inOut'));

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, #150a4a 0%, #070420 50%, ${COLORS.black} 100%)`, overflow: 'hidden'}}>
      {/* perspective floor grid (drawn in 2D: light on the compositor) */}
      <FloorGrid frame={frame} />
      <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 45%'}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${lerp(120, 260, prog(t, 0, 1, 'sine.inOut'))}px) rotateY(${rotY}deg) rotateX(4deg)`}}>
          {/* data links between panels, lit by the interaction */}
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transform: 'translateZ(-60px)', opacity: prog(t, 0.2, 0.4)}}>
            {[[960, 540, 470, 380], [960, 540, 1460, 330], [960, 540, 1470, 760], [960, 540, 500, 790]].map(([x1, y1, x2, y2], i) => {
              const len = Math.hypot(x2 - x1, y2 - y1);
              const flow = prog(t, 0.5 + i * 0.03, 0.7 + i * 0.03, 'power2.out');
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(TQ, 0.18)} strokeWidth={1.5} strokeDasharray="3 9" />
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rgba(TQ, 0.9)} strokeWidth={2.5} strokeDasharray={`${len * flow} ${len}`} style={{filter: `drop-shadow(0 0 6px ${TQ})`}} />
                </g>
              );
            })}
          </svg>
          <Panel x={960} y={540} z={40} ry={0} w={440} h={440} appear={0.04} t={t} active={active}>
            <div style={{...label, position: 'absolute', left: 26, top: 22}}>SPATIAL ENGINE</div>
            <div style={{position: 'absolute', left: 40, top: 50}}><Globe frame={frame} t={t} /></div>
          </Panel>
          <Panel x={470} y={380} z={-80} ry={22} w={470} h={270} appear={0.1} t={t} active={active * 0.6}>
            <div style={label}>ENGAGEMENT</div>
            <div style={{fontFamily: FONT_FAMILY, fontWeight: 300, fontSize: 40, color: '#fff', margin: '6px 0 10px'}}>{(lerp(0, 98.6, prog(t, 0.15, 0.6, 'power2.out'))).toFixed(1)}%</div>
            <Chart t={t} />
          </Panel>
          <Panel x={1460} y={330} z={-60} ry={-22} w={420} h={230} appear={0.16} t={t} active={active * 0.6}>
            <div style={label}>SYSTEM STATUS</div>
            <Gauges t={t} />
          </Panel>
          <Panel x={1470} y={760} z={-30} ry={-26} rx={4} w={420} h={260} appear={0.22} t={t} active={active * 0.6}>
            <div style={label}>XR NETWORK</div>
            <Network frame={frame} t={t} />
          </Panel>
          <Panel x={500} y={790} z={-20} ry={24} rx={4} w={400} h={200} appear={0.27} t={t} active={active * 0.6}>
            <div style={label}>LIVE SESSION</div>
            <Bars frame={frame} />
          </Panel>
          {/* touch point */}
          <div style={{position: 'absolute', left: cursorX - 16, top: cursorY - 16, width: 32, height: 32, borderRadius: '50%', transform: `translateZ(120px) scale(${1 - 0.35 * tap + 0.35 * prog(t, 0.5, 0.56)})`, background: `radial-gradient(circle, #fff 0%, ${rgba(TQ, 0.9)} 35%, ${rgba(TQ, 0)} 70%)`, opacity: prog(t, 0.22, 0.3) * (1 - prog(t, 0.7, 0.8))}} />
          {[0, 0.12, 0.24].map((d, i) => {
            const rp = clamp((ripple - d) / (1 - d));
            return <div key={i} style={{position: 'absolute', left: 960, top: 560, width: 0, height: 0, transform: 'translateZ(110px)'}}><div style={{position: 'absolute', left: -rp * 260, top: -rp * 260, width: rp * 520, height: rp * 520, borderRadius: '50%', border: `2px solid ${rgba(TQ, (1 - rp) * 0.9)}`}} /></div>;
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(255,255,255,${entryLight}) 0%, rgba(20,216,208,${entryLight}) 50%, rgba(106,44,255,${entryLight}) 100%)`, opacity: entryLight}} />
      <AbsoluteFill style={{background: COLORS.black, opacity: exitDark}} />
    </AbsoluteFill>
  );
};
