import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

const START_BALANCE = 1250000;
const SESSIONS = [
  { provider: 'PRAGMATIC', minutes: 36, endBalance: 1090500, color: '#ff3333' },
  { provider: 'HACKSAW',   minutes: 50, endBalance: 1625003, color: '#00ffff' },
  { provider: 'BELATRA',   minutes: 25, endBalance: 1890200, color: '#ff8800' },
  { provider: 'PRAGMATIC', minutes: 32, endBalance: 3209000, color: '#ff3333' },
  { provider: 'AMATIC',    minutes: 3,  endBalance: 0,       color: '#cc44ff' },
];

const TOTAL_MINUTES = SESSIONS.reduce((s, x) => s + x.minutes, 0);

const CHART_LEFT = 140;
const CHART_RIGHT = 1020;
const CHART_TOP = 320;
const CHART_BOTTOM = 1560;
const CHART_W = CHART_RIGHT - CHART_LEFT;
const CHART_H = CHART_BOTTOM - CHART_TOP;
const MAX_BALANCE = 3500000;
const MIN_BALANCE = 0;

function toX(minutes) {
  return CHART_LEFT + (minutes / TOTAL_MINUTES) * CHART_W;
}
function toY(balance) {
  return CHART_BOTTOM - ((balance - MIN_BALANCE) / (MAX_BALANCE - MIN_BALANCE)) * CHART_H;
}
function formatMoney(n) {
  return Math.round(n).toLocaleString('ru-RU') + ' ₽';
}
function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}
function getBalanceAtProgress(progress) {
  const totalTime = TOTAL_MINUTES * progress;
  let elapsed = 0;
  let prevBalance = START_BALANCE;
  for (const s of SESSIONS) {
    if (totalTime <= elapsed + s.minutes) {
      const t = (totalTime - elapsed) / s.minutes;
      return lerp(prevBalance, s.endBalance, t);
    }
    elapsed += s.minutes;
    prevBalance = s.endBalance;
  }
  return 0;
}
function buildPath(progress) {
  const totalTime = TOTAL_MINUTES * progress;
  let pts = [{ time: 0, balance: START_BALANCE }];
  let elapsed = 0;
  let prevBalance = START_BALANCE;
  for (const s of SESSIONS) {
    if (totalTime <= elapsed + s.minutes) {
      const t = (totalTime - elapsed) / s.minutes;
      pts.push({ time: elapsed + s.minutes * t, balance: lerp(prevBalance, s.endBalance, t) });
      break;
    }
    pts.push({ time: elapsed + s.minutes, balance: s.endBalance });
    elapsed += s.minutes;
    prevBalance = s.endBalance;
  }
  return pts.map((p, i) => (i === 0 ? 'M' : 'L') + toX(p.time).toFixed(1) + ' ' + toY(p.balance).toFixed(1)).join(' ');
}

// Цвет линии в зависимости от текущей сессии
function getLineColor(progress) {
  const totalTime = TOTAL_MINUTES * progress;
  let elapsed = 0;
  for (const s of SESSIONS) {
    if (totalTime <= elapsed + s.minutes) return s.color;
    elapsed += s.minutes;
  }
  return '#ffffff';
}

export const CasinoTimeline = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const lineProgress = interpolate(frame, [0, 200], [0, 1], { extrapolateRight: 'clamp' });
  const currentBalance = getBalanceAtProgress(lineProgress);
  const dotX = toX(TOTAL_MINUTES * lineProgress);
  const dotY = toY(currentBalance);
  const lineColor = getLineColor(lineProgress);

  const showИтог = frame >= 220;
  const showFinal = frame >= 245;
  const showDots = frame >= 262;
  const showBoom = frame >= 278;

  const итогOpacity = interpolate(frame, [220, 238], [0, 1], { extrapolateRight: 'clamp' });
  const finalOpacity = interpolate(frame, [245, 258], [0, 1], { extrapolateRight: 'clamp' });
  const finalScale = interpolate(frame, [245, 260], [2.2, 1], { extrapolateRight: 'clamp' });
  const shakeX = showFinal && frame < 272 ? Math.sin(frame * 3.1) * 10 * interpolate(frame, [245, 272], [1, 0], { extrapolateRight: 'clamp' }) : 0;

  const boomScale = showBoom ? interpolate(frame, [278, 292], [0.2, 1], { extrapolateRight: 'clamp' }) : 0;
  const boomOpacity = showBoom ? interpolate(frame, [278, 288], [0, 1], { extrapolateRight: 'clamp' }) : 0;

  const dot1 = frame >= 262 ? interpolate(frame, [262, 267], [0, 1], { extrapolateRight: 'clamp' }) : 0;
  const dot2 = frame >= 267 ? interpolate(frame, [267, 272], [0, 1], { extrapolateRight: 'clamp' }) : 0;
  const dot3 = frame >= 272 ? interpolate(frame, [272, 277], [0, 1], { extrapolateRight: 'clamp' }) : 0;

  const zeroFlash = frame >= 200 && frame < 218
    ? interpolate(frame, [200, 206, 218], [0, 0.8, 0], { extrapolateRight: 'clamp' })
    : 0;

  const titleOpacity = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = interpolate(frame, [0, 25], [-40, 0], { extrapolateRight: 'clamp' });

  const gridLines = [0, 500000, 1000000, 1500000, 2000000, 2500000, 3000000, 3500000];

  // Метки провайдеров на точках
  const sessionEndTimes = (() => {
    let elapsed = 0;
    return SESSIONS.map(s => { elapsed += s.minutes; return elapsed; });
  })();

  return (
    <div style={{
      width: 1080,
      height: 1920,
      position: 'relative',
      overflow: 'hidden',
      background: '#040610',
    }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;700&family=Playfair+Display:wght@700;900&display=swap');
      `}</style>

      {/* Фон — сетка как Bloomberg */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,200,0,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,200,0,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '80px 80px',
        zIndex: 0,
      }} />

      {/* Градиентный фон */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(10,20,60,0.9) 0%, rgba(4,6,16,0.95) 60%, rgba(20,4,4,0.9) 100%)',
        zIndex: 1,
      }} />

      {/* Виньетка по краям */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.8) 100%)',
        zIndex: 2, pointerEvents: 'none',
      }} />

      {/* Красная вспышка при нуле */}
      {zeroFlash > 0 && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(255,0,0,' + zeroFlash + ')',
          zIndex: 25, pointerEvents: 'none',
        }} />
      )}

      {/* Заголовок */}
      <div style={{
        position: 'absolute', top: 80, width: '100%', textAlign: 'center', zIndex: 10,
        opacity: titleOpacity,
        transform: 'translateY(' + titleY + 'px)',
      }}>
        <div style={{
          fontSize: 56,
          fontWeight: 900,
          color: '#ff7b00',
          letterSpacing: 8,
          fontFamily: "'Playfair Display', Georgia, serif",
          textShadow: '0 0 20px rgba(255,215,0,0.8), 0 0 60px rgba(255,140,0,0.4)',
          lineHeight: 1.1,
        }}>JOYCASINO</div>
        <div style={{
          fontSize: 65,
          color: 'rgba(35, 179, 236, 0.93)',
          marginTop: 12,
          letterSpacing: 5,
          fontFamily: "'Oswald', sans-serif",
          fontWeight: 400,
        }}>СТАРТ: {formatMoney(START_BALANCE)}</div>
      </div>

      {/* SVG График */}
      <svg style={{ position: 'absolute', top: 0, left: 0, zIndex: 5 }} width={1080} height={1920}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="strongGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Горизонтальные линии сетки */}
        {gridLines.map(v => (
          <g key={v}>
            <line
              x1={CHART_LEFT} y1={toY(v)} x2={CHART_RIGHT} y2={toY(v)}
              stroke="rgba(255,200,0,0.1)" strokeWidth={1} strokeDasharray="8 8"
            />
            <text
              x={CHART_LEFT - 14} y={toY(v) + 6}
              textAnchor="end"
              fill="rgba(255,200,0,0.45)"
              fontSize={22}
              fontFamily="'Oswald', monospace"
              fontWeight={400}
            >
              {v === 0 ? '0' : (v / 1000000).toFixed(1) + 'M'}
            </text>
          </g>
        ))}

        {/* Оси */}
        <line x1={CHART_LEFT} y1={CHART_TOP - 20} x2={CHART_LEFT} y2={CHART_BOTTOM + 20}
          stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
        <line x1={CHART_LEFT - 20} y1={CHART_BOTTOM} x2={CHART_RIGHT + 20} y2={CHART_BOTTOM}
          stroke="rgba(255,255,255,0.15)" strokeWidth={2} />

        {/* Метки времени */}
        {(() => {
          let elapsed = 0;
          return SESSIONS.map((s, i) => {
            elapsed += s.minutes;
            const x = toX(elapsed);
            return (
              <g key={i}>
                <line x1={x} y1={CHART_BOTTOM} x2={x} y2={CHART_BOTTOM + 18}
                  stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                <text x={x} y={CHART_BOTTOM + 44} textAnchor="middle"
                  fill="rgba(255,255,255,0.35)" fontSize={21} fontFamily="'Oswald', sans-serif">
                  {elapsed}м
                </text>
              </g>
            );
          });
        })()}

        {/* Линия графика */}
        <path
          d={buildPath(lineProgress)}
          fill="none"
          stroke={lineColor}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
          opacity={0.9}
        />
        {/* Дублирующая тонкая белая линия для объёма */}
        <path
          d={buildPath(lineProgress)}
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Провайдеры на точках */}
        {(() => {
          let elapsed = 0;
          let prevBalance = START_BALANCE;
          return SESSIONS.map((s, i) => {
            elapsed += s.minutes;
            const progress = elapsed / TOTAL_MINUTES;
            const show = lineProgress >= progress;
            const px = toX(elapsed);
            const py = toY(s.endBalance);
            prevBalance = s.endBalance;
            if (!show) return null;

            const arriveFrame = Math.round(progress * 200);
            const relFrame = Math.max(0, frame - arriveFrame);
            const pulseR = 14 + Math.sin(relFrame * 0.15) * 7;
            const labelOpacity = interpolate(relFrame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
            const labelScale = interpolate(relFrame, [0, 18], [1.5, 1], { extrapolateRight: 'clamp' });
            // чередуем метку вверх/вниз чтобы не перекрывались
            const labelOffsetY = i % 2 === 0 ? -65 : 55;

            return (
              <g key={i}>
                {/* Пульс */}
                <circle cx={px} cy={py} r={pulseR}
                  fill="none" stroke={s.color} strokeWidth={2.5}
                  opacity={0.4 + Math.sin(relFrame * 0.15) * 0.3} />
                {/* Точка */}
                <circle cx={px} cy={py} r={9}
                  fill={s.color} filter="url(#strongGlow)" />
                <circle cx={px} cy={py} r={4}
                  fill="#ffffff" />
                {/* Вертикальная линия к метке */}
                <line
                  x1={px} y1={py + (labelOffsetY > 0 ? 12 : -12)}
                  x2={px} y2={py + labelOffsetY * 0.6}
                  stroke={s.color} strokeWidth={1.5} opacity={labelOpacity * 0.5}
                  strokeDasharray="4 3"
                />
                {/* Метка провайдера */}
                <text
                  x={px} y={py + labelOffsetY}
                  textAnchor="middle"
                  fill={s.color}
                  fontSize={30}
                  fontWeight={700}
                  fontFamily="'Oswald', sans-serif"
                  opacity={labelOpacity}
                  filter="url(#glow)"
                  transform={'scale(' + labelScale + ') translate(' + (px * (1 - 1/labelScale)) + ', ' + ((py + labelOffsetY) * (1 - 1/labelScale)) + ')'}
                >
                  {s.provider}
                </text>
                {/* Баланс под меткой */}
                <text
                  x={px} y={py + labelOffsetY + (labelOffsetY > 0 ? 32 : -8)}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.6)"
                  fontSize={20}
                  fontFamily="'Oswald', monospace"
                  opacity={labelOpacity}
                >
                  {formatMoney(s.endBalance)}
                </text>
              </g>
            );
          });
        })()}

        {/* Движущийся баланс на кончике линии */}
        {frame <= 205 && (
          <g>
            <circle cx={dotX} cy={dotY} r={12} fill={lineColor} filter="url(#strongGlow)" opacity={0.9} />
            <circle cx={dotX} cy={dotY} r={5} fill="#ffffff" />
            {/* Плашка с балансом */}
            <rect
              x={Math.min(dotX - 180, CHART_RIGHT - 360)} y={dotY - 62}
              width={360} height={50}
              rx={10}
              fill="rgba(0,0,0,0.85)"
              stroke={lineColor}
              strokeWidth={1.5}
            />
            <text
              x={Math.min(dotX, CHART_RIGHT - 180)} y={dotY - 28}
              textAnchor="middle"
              fill="#ffd700"
              fontSize={30}
              fontWeight={700}
              fontFamily="'Oswald', monospace"
            >
              {formatMoney(currentBalance)}
            </text>
          </g>
        )}
      </svg>

      {/* Финальная сцена */}
      {showИтог && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 30,
          background: 'rgba(0,0,0,' + Math.min(0.94, итогOpacity) + ')',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          transform: 'translateX(' + shakeX + 'px)',
        }}>
          {/* ИТОГ */}
          <div style={{
            fontSize: 36,
            color: 'rgba(200,200,200,0.7)',
            letterSpacing: 18,
            fontFamily: "'Oswald', sans-serif",
            fontWeight: 400,
            opacity: итогOpacity,
            textTransform: 'uppercase',
          }}>МАРАФОН</div>

          {/* Сумма */}
          {showFinal && (
            <div style={{
              fontSize: 108,
              fontWeight: 900,
              color: '#ff2222',
              fontFamily: "'Playfair Display', Georgia, serif",
              textShadow: '0 0 30px rgba(255,0,0,0.9), 0 0 80px rgba(255,0,0,0.4)',
              opacity: finalOpacity,
              transform: 'scale(' + finalScale + ')',
              letterSpacing: 2,
              lineHeight: 1,
              textAlign: 'center',
            }}>
              −1 250 000 ₽
            </div>
          )}

          {/* Подпись */}
          {showFinal && (
            <div style={{
              fontSize: 26,
              color: 'rgba(255,100,100,0.6)',
              fontFamily: "'Oswald', sans-serif",
              letterSpacing: 4,
              opacity: finalOpacity * 0.8,
              marginTop: -10,
            }}>ЗА {TOTAL_MINUTES} МИНУТ ИГРЫ</div>
          )}

          {/* Точки */}
          {showDots && (
            <div style={{ display: 'flex', gap: 22, marginTop: 16 }}>
              {[dot1, dot2, dot3].map((o, i) => (
                <div key={i} style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: '#ff4444',
                  boxShadow: '0 0 24px #ff0000, 0 0 48px rgba(255,0,0,0.4)',
                  opacity: o,
                }} />
              ))}
            </div>
          )}

          {/* {ХУЙ} */}
          {showBoom && (
            <div style={{
              fontSize: 120,
              fontWeight: 900,
              fontFamily: "'Playfair Display', Georgia, serif",
              background: 'linear-gradient(180deg, #ffff44 0%, #ff8800 45%, #ff2200 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 20px rgba(255,100,0,0.9)) drop-shadow(0 0 50px rgba(255,50,0,0.5))',
              transform: 'scale(' + boomScale + ')',
              opacity: boomOpacity,
              letterSpacing: 4,
              textAlign: 'center',
              padding: '0 30px',
              lineHeight: 1,
            }}>
            Х-У-Й...
            </div>
          )}
        </div>
      )}
    </div>
  );
};