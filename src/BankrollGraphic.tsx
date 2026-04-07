import { useCurrentFrame, interpolate, spring, AbsoluteFill, useVideoConfig } from 'remotion';
import { useMemo } from 'react';

// Данные: кадр (из 300), баланс
const points = [
  { frame: 0, balance: 1250000, provider: 'Старт' },
  { frame: 60, balance: 1090500, provider: 'Pragmatic' },
  { frame: 120, balance: 1625003, provider: 'Hacksaw' },
  { frame: 180, balance: 1890200, provider: 'Belatra' },
  { frame: 240, balance: 3209000, provider: 'Pragmatic' },
  { frame: 290, balance: 0, provider: 'Amatic' },
];

const MAX_BALANCE = 3209000;
const DURATION = 300;

const getCurrent = (frame: number) => {
  let currentBalance = points[0].balance;
  let currentProvider = points[0].provider;
  let segmentProgress = 0;
  
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i].frame;
    const end = points[i+1].frame;
    if (frame >= start && frame <= end) {
      const t = (frame - start) / (end - start);
      segmentProgress = t;
      currentBalance = interpolate(t, [0, 1], [points[i].balance, points[i+1].balance]);
      currentProvider = points[i].provider;
      break;
    }
  }
  if (frame >= points[points.length-1].frame) {
    currentBalance = 0;
    currentProvider = 'Amatic';
    segmentProgress = 1;
  }
  return { currentBalance, currentProvider, segmentProgress };
};

const Fireworks = ({ frame, active }: { frame: number; active: boolean }) => {
  if (!active) return null;
  const particles = useMemo(() => {
    return Array.from({ length: 150 }, (_, i) => ({
      angle: (i / 150) * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.5,
      startDelay: Math.random() * 30,
      size: 4 + Math.random() * 8,
    }));
  }, []);
  
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 20 }}>
      {particles.map((p, i) => {
        const delay = p.startDelay;
        const t = Math.max(0, frame - delay);
        const distance = t * p.speed * 5;
        const x = 960 + Math.cos(p.angle) * distance;
        const y = 540 + Math.sin(p.angle) * distance;
        const opacity = interpolate(t, [0, 30, 80], [1, 0.6, 0], { extrapolateRight: 'clamp' });
        const size = interpolate(t, [0, 30], [p.size, 2], { extrapolateRight: 'clamp' });
        return (
          <div key={i} style={{
            position: 'absolute',
            left: x,
            top: y,
            width: size,
            height: size,
            borderRadius: '50%',
            background: `radial-gradient(circle, #ffcc44, #ff3300)`,
            opacity,
            boxShadow: '0 0 15px gold',
          }} />
        );
      })}
    </div>
  );
};

export const BankrollGraphic = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig(); // durationInFrames должно быть 300
  const { currentBalance, currentProvider } = getCurrent(frame);
  
  // Пульсация баланса
  const pulse = spring({
    frame,
    fps,
    config: { mass: 2, damping: 15, stiffness: 200 },
    durationInFrames: 10,
  });
  const balanceScale = 1 + pulse * 0.08;
  
  // Анимация провайдера
  const providerSpring = spring({
    frame,
    fps,
    config: { mass: 1.2, damping: 12, stiffness: 150 },
    durationInFrames: 20,
  });
  const providerScale = 0.85 + providerSpring * 0.25;
  const providerGlow = providerSpring * 40;
  
  // График (кривая)
  const graphPoints = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const f = (i / 200) * DURATION;
      let balance = points[0].balance;
      for (let j = 0; j < points.length - 1; j++) {
        if (f >= points[j].frame && f <= points[j+1].frame) {
          const t = (f - points[j].frame) / (points[j+1].frame - points[j].frame);
          balance = interpolate(t, [0, 1], [points[j].balance, points[j+1].balance]);
          break;
        }
      }
      const x = (i / 200) * 1400;
      const y = 280 - (balance / MAX_BALANCE) * 220;
      pts.push({ x, y });
    }
    return pts;
  }, []);
  
  const currentX = (frame / DURATION) * 1400;
  const currentY = 280 - (currentBalance / MAX_BALANCE) * 220;
  
  // Финальный этап (последние 50 кадров)
  const finalStart = DURATION - 50;
  const isFinal = frame >= finalStart;
  const finalProgress = isFinal ? (frame - finalStart) / 50 : 0;
  const finalSpringVal = spring({
    frame: isFinal ? frame - finalStart : -100,
    fps,
    config: { mass: 1.5, damping: 12, stiffness: 100 },
    durationInFrames: 40,
  });
  const finalWordScale = 0.2 + finalSpringVal * 1.4;
  const finalWordOpacity = Math.min(1, finalSpringVal * 1.2);
  
  const bgIntensity = isFinal ? Math.min(0.7, finalProgress * 1.5) : 0;
  
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(circle at center, ${bgIntensity > 0 ? '#3a0000' : '#0a0a1a'}, #020205)`,
      fontFamily: '"Bebas Neue", "Impact", "Montserrat", sans-serif',
    }}>
      <Fireworks frame={frame - finalStart} active={isFinal && finalSpringVal > 0.2} />
      
      <div style={{ padding: '60px 80px', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 60 }}>
          <div style={{
            fontSize: 80,
            fontWeight: 900,
            letterSpacing: 12,
            background: 'linear-gradient(135deg, #ffd700, #ffaa00, #ffd700)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            textShadow: `0 0 ${providerGlow}px rgba(255,215,0,0.8)`,
            transform: `scale(${providerScale})`,
            transformOrigin: 'left center',
          }}>
            {currentProvider}
          </div>
          <div style={{ transform: `scale(${balanceScale})` }}>
            <div style={{
              fontSize: 100,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #fff, #ffd700, #ffaa00)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              textShadow: '0 0 40px rgba(255,215,0,0.6)',
              letterSpacing: 4,
            }}>
              {Math.floor(currentBalance).toLocaleString('ru-RU')} ₽
            </div>
          </div>
        </div>
        
        <div style={{
          background: 'rgba(0,0,0,0.5)',
          borderRadius: 40,
          padding: 20,
          marginBottom: 70,
          border: '1px solid rgba(255,215,0,0.4)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        }}>
          <svg width="100%" height="280" viewBox="0 0 1400 280" preserveAspectRatio="none">
            <line x1="0" y1="280" x2="1400" y2="280" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <polyline
              points={graphPoints.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#ffd700"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glow)"
            />
            <circle cx={currentX} cy={currentY} r="12" fill="#ffaa00" stroke="#fff" strokeWidth="4" filter="url(#glow)" />
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
          </svg>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
          {points.slice(1).map((item, idx) => {
            const isActive = currentProvider === item.provider;
            const glow = isActive ? 20 : 0;
            const scale = isActive ? 1.05 : 0.98;
            return (
              <div key={idx} style={{
                flex: 1,
                textAlign: 'center',
                background: 'rgba(0,0,0,0.6)',
                borderRadius: 30,
                padding: '15px 10px',
                border: `2px solid ${isActive ? '#ffd700' : 'rgba(255,255,255,0.2)'}`,
                transform: `scale(${scale})`,
                boxShadow: `0 0 ${glow}px rgba(255,215,0,0.5)`,
              }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#ffd700' }}>{item.provider}</div>
                <div style={{ fontSize: 22, color: '#ccc', marginTop: 8 }}>{Math.floor(item.frame / 30)} сек</div>
              </div>
            );
          })}
        </div>
      </div>
      
      {isFinal && finalSpringVal > 0 && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${finalWordScale})`,
          opacity: finalWordOpacity,
          zIndex: 200,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}>
          <div style={{
            fontSize: 280,
            fontWeight: 900,
            fontFamily: '"Impact", "Bebas Neue", sans-serif',
            background: 'linear-gradient(135deg, #ff3300, #ffcc00, #ff3300)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            textShadow: '0 0 80px rgba(255,50,0,0.9), 0 0 40px gold',
            letterSpacing: 40,
          }}>
            ХУЙ
          </div>
          <div style={{
            fontSize: 80,
            marginTop: 40,
            color: '#ffaa44',
            textShadow: '0 0 50px red',
            letterSpacing: 20,
          }}>
            СЛИВ
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};