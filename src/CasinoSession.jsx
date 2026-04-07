import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from 'remotion';
import React from 'react';

// ================= DATA =================
const DATA = [
  { name: 'PRAGMATIC', from: 1250000, to: 1090500, dur: 36, color: '#ff3b3b' },
  { name: 'HACKSAW',   from: 1090500, to: 1625003, dur: 50, color: '#ffaa00' },
  { name: 'BELATRA',   from: 1625003, to: 1890200, dur: 25, color: '#bb33ff' },
  { name: 'PRAGMATIC', from: 1890200, to: 3209000, dur: 32, color: '#ff6a00' },
  { name: 'AMATIC',    from: 3209000, to: 0,       dur: 3,  color: '#777' },
];

const FPS = 30;
const VIDEO_SEC = 12;

// нормализация
const TOTAL_MIN = DATA.reduce((s, x) => s + x.dur, 0);
const SCALE = VIDEO_SEC / (TOTAL_MIN / 60);

let acc = 0;
const TL = DATA.map((d) => {
  const start = acc;
  const frames = Math.floor(d.dur * 60 * SCALE * FPS);
  acc += frames;
  return { ...d, start, end: acc };
});

const TOTAL = acc;
const MAX = Math.max(...DATA.map((d) => d.to));

// ================= BALANCE =================
const getBalance = (f: number) => {
  for (let i = 0; i < TL.length; i++) {
    const t = TL[i];
    if (f >= t.start && f <= t.end) {
      const p = (f - t.start) / (t.end - t.start);

      return interpolate(p, [0, 1], [t.from, t.to], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: 'clamp',
      });
    }
  }
  return TL.at(-1)!.to;
};

// ================= GRAPH =================
const Graph = ({ frame }: { frame: number }) => {
  const w = 1500;
  const h = 320;

  let path = '';
  let lastX = 0;

  TL.forEach((t, i) => {
    if (frame < t.start) return;

    const progress = Math.min(1, (frame - t.start) / (t.end - t.start));

    const val = interpolate(progress, [0, 1], [t.from, t.to]);
    const x = (t.start / TOTAL) * w;
    const y = h - (val / MAX) * h;

    path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
    lastX = x;
  });

  const currentVal = getBalance(frame);
  const cx = (frame / TOTAL) * w;
  const cy = h - (currentVal / MAX) * h;

  return (
    <svg width={w} height={h}>
      <defs>
        <linearGradient id="g">
          <stop offset="0%" stopColor="#00ff88" />
          <stop offset="100%" stopColor="#00aaff" />
        </linearGradient>
      </defs>

      <path
        d={path}
        stroke="url(#g)"
        strokeWidth="5"
        fill="none"
        style={{
          filter: 'drop-shadow(0 0 12px rgba(0,255,150,0.7))',
        }}
      />

      <circle
        cx={cx}
        cy={cy}
        r={7}
        fill="#fff"
        style={{ filter: 'drop-shadow(0 0 10px white)' }}
      />
    </svg>
  );
};

// ================= PROVIDER =================
const Provider = ({ frame }: { frame: number }) => {
  const active = TL.find((t) => frame >= t.start && frame <= t.end);
  if (!active) return null;

  const p = (frame - active.start) / (active.end - active.start);

  const scale = interpolate(p, [0, 0.2, 1], [0.8, 1.15, 1], {
    easing: Easing.out(Easing.back(2)),
  });

  const opacity = interpolate(p, [0, 0.1, 1], [0, 1, 1]);

  return (
    <div
      style={{
        fontSize: 80,
        fontWeight: 900,
        color: active.color,
        transform: `scale(${scale})`,
        opacity,
        letterSpacing: 8,
        textShadow: `0 0 30px ${active.color}`,
      }}
    >
      {active.name}
    </div>
  );
};

// ================= BALANCE UI =================
const Balance = ({ frame }: { frame: number }) => {
  const val = getBalance(frame);
  const prev = getBalance(frame - 2);

  const diff = val - prev;

  const scale =
    Math.abs(diff) > 5000 ? 1 + Math.sin(frame / 3) * 0.06 : 1;

  const color =
    diff > 0 ? '#00ff88' :
    diff < 0 ? '#ff4444' :
    '#fff';

  return (
    <div
      style={{
        fontSize: 110,
        fontWeight: 900,
        color,
        transform: `scale(${scale})`,
        textShadow: `0 0 25px ${color}`,
      }}
    >
      {Math.floor(val).toLocaleString('ru-RU')} ₽
    </div>
  );
};

// ================= FLASH (акценты) =================
const Flash = ({ frame }: { frame: number }) => {
  const active = TL.find((t) => frame >= t.start && frame <= t.end);
  if (!active) return null;

  const mid = (active.start + active.end) / 2;

  const dist = Math.abs(frame - mid);
  if (dist > 10) return null;

  const intensity = 1 - dist / 10;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: active.color,
        opacity: intensity * 0.15,
      }}
    />
  );
};

// ================= FINAL =================
const Final = ({ frame }: { frame: number }) => {
  const start = TOTAL - 80;
  if (frame < start) return null;

  const p = (frame - start) / 80;

  const scale = interpolate(p, [0, 1], [0.5, 1.6]);
  const glow = interpolate(p, [0, 1], [20, 140]);

  const shake = Math.sin(frame * 0.5) * 10 * p;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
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
            0 0 ${glow}px #ff0000,
            0 0 ${glow * 2}px #ff6600
          `,
        }}
      >
        ХУЙ
      </div>
    </div>
  );
};

// ================= MAIN =================
export const CasinoSession: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg,#0a0a12,#000)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
        color: '#fff',
      }}
    >
      <Flash frame={frame} />
      <Provider frame={frame} />
      <Balance frame={frame} />
      <Graph frame={frame} />
      <Final frame={frame} />
    </AbsoluteFill>
  );
};