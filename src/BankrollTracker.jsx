import { useCurrentFrame, interpolate, useVideoConfig } from 'remotion';

// ======================
// ДАННЫЕ
// ======================
const TIMELINE = [
  { name: 'PRAGMATIC', duration: 36, value: 1250000 },
  { name: 'HACKSAW', duration: 50, value: 1625003 },
  { name: 'BELATRA', duration: 25, value: 1890200 },
  { name: 'PRAGMATIC', duration: 32, value: 3209000 },
  { name: 'AMATIC', duration: 3, value: 0 },
];

const MAX_VALUE = Math.max(...TIMELINE.map((t) => t.value));
const FPS = 30;

const toFrames = (min) => min * 60 * FPS;

// таймлайн
let cumulative = 0;
const timelineFrames = TIMELINE.map((t) => {
  const start = cumulative;
  const dur = toFrames(t.duration);
  cumulative += dur;
  return { ...t, start, end: cumulative };
});

// ======================
// ТЕКУЩЕЕ ЗНАЧЕНИЕ
// ======================
const getCurrentValue = (frame) => {
  let current = TIMELINE[0].value;

  for (let i = 0; i < timelineFrames.length; i++) {
    const t = timelineFrames[i];
    const prev = i === 0 ? TIMELINE[0].value : TIMELINE[i - 1].value;

    if (frame >= t.start && frame <= t.end) {
      const p = (frame - t.start) / (t.end - t.start);
      return interpolate(p, [0, 1], [prev, t.value], {
        extrapolateRight: 'clamp',
      });
    }

    if (frame > t.end) current = t.value;
  }

  return current;
};

// ======================
// ГРАФИК
// ======================
const Graph = ({ frame }) => {
  const width = 1600;
  const height = 400;

  let path = '';
  let lastValue = TIMELINE[0].value;

  let currentX = 0;
  let currentY = 0;

  timelineFrames.forEach((t, i) => {
    const progress = Math.min(
      1,
      Math.max(0, (frame - t.start) / (t.end - t.start))
    );

    const val = lastValue + (t.value - lastValue) * progress;

    const x = (t.start / cumulative) * width;
    const y = height - (val / MAX_VALUE) * height;

    if (frame >= t.start) {
      path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
      currentX = x;
      currentY = y;
    }

    if (frame >= t.end) lastValue = t.value;
  });

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height}>
        <defs>
          <linearGradient id="g" x1="0" x2="1">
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

        {/* текущая точка */}
        <circle
          cx={currentX}
          cy={currentY}
          r="8"
          fill="#fff"
          style={{
            filter: 'drop-shadow(0 0 10px white)',
          }}
        />
      </svg>
    </div>
  );
};

// ======================
// БАЛАНС
// ======================
const Balance = ({ frame }) => {
  const value = getCurrentValue(frame);
  const prev = getCurrentValue(frame - 2);

  const diff = value - prev;

  const pulse = Math.abs(diff) > 1000
    ? 1 + Math.sin(frame / 3) * 0.05
    : 1;

  const color =
    diff > 0 ? '#00ff88' :
    diff < 0 ? '#ff4444' :
    '#ffffff';

  return (
    <div style={{
      fontSize: 90,
      fontWeight: 900,
      color,
      transform: `scale(${pulse})`,
      textShadow: `0 0 20px ${color}`,
    }}>
      {Math.floor(value).toLocaleString()} ₽
    </div>
  );
};

// ======================
// ПРОВАЙДЕР
// ======================
const Provider = ({ frame }) => {
  let active = TIMELINE[0].name;
  let start = 0;

  for (let t of timelineFrames) {
    if (frame >= t.start && frame <= t.end) {
      active = t.name;
      start = t.start;
    }
  }

  const p = Math.min(1, (frame - start) / 20);

  const y = interpolate(p, [0, 1], [40, 0]);
  const opacity = interpolate(p, [0, 1], [0, 1]);

  return (
    <div style={{
      fontSize: 60,
      fontWeight: 900,
      color: '#fff',
      letterSpacing: 10,
      transform: `translateY(${y}px)`,
      opacity,
      textShadow: '0 0 20px rgba(255,255,255,0.6)',
    }}>
      {active}
    </div>
  );
};

// ======================
// ФИНАЛ
// ======================
const Final = ({ frame, duration }) => {
  const start = duration - 120;

  if (frame < start) return null;

  const p = (frame - start) / 120;

  const scale = interpolate(p, [0, 1], [0.5, 1.6]);
  const opacity = interpolate(p, [0, 1], [0, 1]);

  const flicker = Math.sin(frame * 2) * 0.5 + 0.5;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity,
    }}>
      <div style={{
        fontSize: 200,
        fontWeight: 900,
        color: '#ff2200',
        transform: `scale(${scale})`,
        textShadow: `
          0 0 ${40 + flicker * 60}px #ff0000,
          0 0 120px #ffaa00
        `,
      }}>
        ХУЙ
      </div>
    </div>
  );
};

// ======================
// ГЛАВНЫЙ
// ======================
export const BankrollTracker = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bgPulse = 20 + Math.sin(frame / 15) * 10;

  return (
    <div style={{
      width: 1920,
      height: 1080,
      background: '#000',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 40,
      position: 'relative',
      overflow: 'hidden',
    }}>
      
      {/* фон */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle, rgba(0,255,150,0.08) ${bgPulse}%, transparent 60%)`,
      }} />

      <Provider frame={frame} />
      <Balance frame={frame} />
      <Graph frame={frame} />

      <Final frame={frame} duration={durationInFrames} />
    </div>
  );
};