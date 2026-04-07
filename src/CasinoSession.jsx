import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  AbsoluteFill,
} from 'remotion';
import React from 'react';

// ===== ДАННЫЕ =====
const DATA = [
  { name: 'PRAGMATIC', from: 1250000, to: 1090500, dur: 36 },
  { name: 'HACKSAW', from: 1090500, to: 1625003, dur: 50 },
  { name: 'BELATRA', from: 1625003, to: 1890200, dur: 25 },
  { name: 'PRAGMATIC', from: 1890200, to: 3209000, dur: 32 },
  { name: 'AMATIC', from: 3209000, to: 0, dur: 3 },
];

const FPS = 30;
const TOTAL_MIN = DATA.reduce((s, d) => s + d.dur, 0);
const VIDEO_SEC = 12;

// нормальное сжатие таймлайна
const SCALE = (VIDEO_SEC * FPS) / (TOTAL_MIN * 60);

// ===== ТАЙМИНГ =====
let acc = 0;
const timeline = DATA.map((d) => {
  const start = acc;
  const frames = d.dur * 60 * SCALE;
  acc += frames;
  return { ...d, start, end: acc };
});

const TOTAL_FRAMES = acc;

// ===== ГРАФИК =====
const Graph = ({ frame }) => {
  const w = 1600;
  const h = 350;

  let path = '';
  let last = DATA[0].from;

  timeline.forEach((t, i) => {
    const p = Math.min(1, Math.max(0, (frame - t.start) / (t.end - t.start)));
    const val = last + (t.to - last) * p;

    const x = (t.start / TOTAL_FRAMES) * w;
    const y = h - (val / 3209000) * h;

    path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;

    if (frame >= t.end) last = t.to;
  });

  return (
    <svg width={w} height={h}>
      <path d={path} stroke="#00ffcc" strokeWidth="5" fill="none" />
    </svg>
  );
};

// ===== БАЛАНС =====
const Balance = ({ frame }) => {
  let current = DATA[0].from;

  for (let i = 0; i < timeline.length; i++) {
    const t = timeline[i];
    const prev = i === 0 ? DATA[0].from : DATA[i - 1].to;

    if (frame >= t.start && frame <= t.end) {
      const p = (frame - t.start) / (t.end - t.start);

      current = interpolate(p, [0, 1], [prev, t.to], {
        extrapolateRight: 'clamp',
      });

      break;
    }

    if (frame > t.end) current = t.to;
  }

  return (
    <div
      style={{
        fontSize: 100,
        fontWeight: 900,
        color: '#ffffff',
        textShadow: '0 0 40px rgba(0,255,200,0.6)',
      }}
    >
      {Math.floor(current).toLocaleString('ru-RU')} ₽
    </div>
  );
};

// ===== ПРОВАЙДЕР =====
const Provider = ({ frame }) => {
  let name = DATA[0].name;

  for (let t of timeline) {
    if (frame >= t.start && frame <= t.end) {
      name = t.name;
    }
  }

  const pulse = Math.sin(frame * 0.1) * 0.05 + 1;

  return (
    <div
      style={{
        fontSize: 70,
        fontWeight: 900,
        letterSpacing: 10,
        transform: `scale(${pulse})`,
        textShadow: '0 0 30px rgba(255,255,255,0.6)',
      }}
    >
      {name}
    </div>
  );
};

// ===== ФИНАЛ =====
const Final = ({ frame }) => {
  const start = TOTAL_FRAMES - 120;

  if (frame < start) return null;

  const p = (frame - start) / 120;

  const scale = interpolate(p, [0, 1], [0.3, 1.4]);
  const opacity = interpolate(p, [0, 1], [0, 1]);
  const shake = Math.sin(frame * 0.5) * 10;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: `translateX(${shake}px)`,
      }}
    >
      <div
        style={{
          fontSize: 260,
          fontWeight: 900,
          color: '#ff2222',
          transform: `scale(${scale})`,
          textShadow: `
            0 0 40px #ff0000,
            0 0 80px #ff5500,
            0 0 140px #ffaa00
          `,
        }}
      >
        ХУЙ
      </div>
    </div>
  );
};

// ===== ГЛАВНЫЙ =====
export const CasinoSession = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle, #0a0a1a, #000)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 50,
      }}
    >
      <Provider frame={frame} />
      <Balance frame={frame} />
      <Graph frame={frame} />

      <Final frame={frame} />
    </AbsoluteFill>
  );
};