import { useCurrentFrame, interpolate, useVideoConfig, staticFile, OffthreadVideo } from 'remotion';
import { z } from 'zod';

export const pokerRangeSchema = z.object({
  bb: z.number().default(11),
});

// === ДИАПАЗОНЫ: AT+ / KJs+ / 77+ ===
const RANGES = {
  ax: {
    minus: [
      'A2o', 'A3o', 'A4o', 'A5o', 'A6o', 'A7o', 'A8o', 'A9o',
      'A2s', 'A3s', 'A4s', 'A5s', 'A6s', 'A7s', 'A8s', 'A9s'
    ],
    plus: [
      'ATo', 'ATs', 'AJo', 'AJs', 'AQo', 'AQs', 'AKo', 'AKs'
    ],
  },
  broadway: {
    minus: [
      'JTo', 'QTo', 'QJo', 'KTo', 'JTs', 'QTs', 'QJs', 'KJo'
    ],
    plus: [
      'KJs', 'KQo', 'KQs'
    ],
  },
  pairs: {
    minus: ['22', '33', '44', '55', '66'],
    plus: ['77', '88', '99', 'TT', 'JJ', 'QQ', 'KK', 'AA'],
  },
};

const CARD_W = 140;
const CARD_H = 200;
const INNER_GAP = -40;
const COMBO_W = CARD_W * 2 + INNER_GAP;
const OUTER_GAP = 16;
const COMBO_STEP = COMBO_W + OUTER_GAP;
const VP_W = 1070;
const VISIBLE = Math.floor(VP_W / COMBO_STEP);

const SPIN_DUR = 28;
const SLOW_DUR = 20;
const PAUSE_DUR = 25;
const PLUS_DUR = 35;

// ========== КАРТА (с маркером s на правой карте) ==========
function SingleCard({ rank, isMinus, showSuitBadge = false }) {
  return (
    <div style={{
      width: CARD_W,
      height: CARD_H,
      background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
      borderRadius: 20,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: `4px solid ${isMinus ? '#ff3333' : '#33ff33'}`,
      boxShadow: '0 12px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.8)',
      position: 'relative',
    }}>
      <div style={{ fontSize: 120, fontWeight: 900, textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>{rank}</div>
      {showSuitBadge && (
        <div style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          fontSize: 60,
          fontWeight: 'bold',
          color: '#2008f5',
          textShadow: '1px 1px 1px rgba(255,255,255,0.8)',
        }}>s</div>
      )}
    </div>
  );
}

// ========== КОМБИНАЦИЯ ==========
function HandCombo({ label, isMinus }) {
  const isSuited = label.toLowerCase().includes('s');
  const card1 = label[0];
  const card2 = label[1];
  return (
    <div style={{ display: 'flex', flexShrink: 0 }}>
      <SingleCard rank={card1} isMinus={isMinus} showSuitBadge={false} />
      <div style={{ marginLeft: INNER_GAP }}>
        <SingleCard rank={card2} isMinus={isMinus} showSuitBadge={isSuited} />
      </div>
    </div>
  );
}

function Badge({ isPush }) {
  return (
    <div style={{
      background: isPush ? '#006b2b' : '#8b1a1a',
      border: `2px solid ${isPush ? '#00e060' : '#ff4444'}`,
      borderRadius: 20,
      padding: '6px 18px',
    }}>
      <span style={{ color: '#fff', fontWeight: 900 }}>
        {isPush ? '+ PUSH' : '- FOLD'}
      </span>
    </div>
  );
}

function Carousel({ title, minus, plus, frame, startFrame, pushStartIndex, pauseDur = PAUSE_DUR }) {
  const all = [...minus, ...plus];
  const B = minus.length;

  const t1 = startFrame;
  const t2 = t1 + SPIN_DUR;
  const t3 = t2 + SLOW_DUR;
  const t4 = t3 + pauseDur;
  const t5 = t4 + PLUS_DUR;

  const boundaryOffset = Math.max(0, (B - Math.floor(VISIBLE / 2)) * COMBO_STEP);
  const endOffset = boundaryOffset + 400;

  let offset = 0;

  if (frame <= t1) offset = 0;
  else if (frame <= t2) offset = interpolate(frame, [t1, t2], [0, boundaryOffset * 0.88], { extrapolateRight: 'clamp' });
  else if (frame <= t3) offset = interpolate(frame, [t2, t3], [boundaryOffset * 0.88, boundaryOffset], { extrapolateRight: 'clamp' });
  else if (frame <= t4) offset = boundaryOffset;
  else if (frame <= t5) offset = interpolate(frame, [t4, t5], [boundaryOffset, endOffset], { extrapolateRight: 'clamp' });
  else offset = endOffset;

  const safeOffset = isNaN(offset) ? 0 : offset;
  const centerIdx = Math.floor((safeOffset + VP_W / 2) / COMBO_STEP);
  const isPush = centerIdx >= pushStartIndex;

  const atPause = frame >= t3 && frame <= t4;

  const flash = atPause
    ? interpolate(frame, [t3, t3+6, t4-6, t4], [0, 0.6, 0.6, 0], { extrapolateRight: 'clamp' })
    : 0;

  const slideY = interpolate(frame, [t1 - 5, t1 + 20], [80, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bounceY = (frame > t1 && frame < t1 + 20)
    ? Math.sin((frame - t1) / 20 * Math.PI) * -8
    : 0;
  const appearOpacity = interpolate(frame, [t1 - 5, t1 + 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{
      width: VP_W,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      background: 'rgba(0,0,0,0.4)',
      padding: 12,
      borderRadius: 14,
      position: 'relative',
      overflow: 'hidden',
      transform: `translateY(${slideY + bounceY}px)`,
      opacity: appearOpacity,
    }}>
      {atPause && (
        <>
          <div style={{
            position:'absolute',
            left:0, top:0, bottom:0, width:'50%',
            background:`rgba(255,0,0,${flash})`
          }}/>
          <div style={{
            position:'absolute',
            right:0, top:0, bottom:0, width:'50%',
            background:`rgba(0,255,80,${flash})`
          }}/>
        </>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ color: '#fff', fontWeight: 900 }}>{title}</div>
        <Badge isPush={isPush} />
      </div>

      <div style={{ overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: OUTER_GAP, transform: `translateX(${-safeOffset}px)` }}>
          {all.map((label, i) => {
            const dist = Math.abs(i - centerIdx);
            const isCenter = dist === 0;

            const baseScale = interpolate(dist, [0, 3], [1.1, 0.8], { extrapolateRight: 'clamp' });

            const pulse = atPause && isCenter
              ? 1 + Math.sin((frame - t3) / 5) * 0.1
              : 1;

            const scale = baseScale * pulse;

            const glow = isCenter
              ? (isPush ? '0 0 40px #00ff99, 0 0 20px gold' : '0 0 40px #ff2222, 0 0 20px darkred')
              : 'none';

            const border = isCenter ? '3px solid gold' : 'none';
            const opacity = interpolate(dist, [0, 4], [1, 0.4], { extrapolateRight: 'clamp' });

            return (
              <div key={label+i} style={{
                transform:`scale(${scale})`,
                opacity,
                boxShadow: glow,
                borderRadius: 12,
                border
              }}>
                <HandCombo label={label} isMinus={i < B} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const PokerRange = ({ bb }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bbVal = bb || 11;

  const getPause = (start, pauseDur) => {
    const t3 = start + SPIN_DUR + SLOW_DUR;
    const t4 = t3 + pauseDur;
    return { t3, t4 };
  };

  const ax = getPause(40, 100);
  const br = getPause(65, 60);
  const pr = getPause(90, 60);

  let active = null;
  if (frame >= ax.t3 && frame <= ax.t4) active = ax;
  else if (frame >= br.t3 && frame <= br.t4) active = br;
  else if (frame >= pr.t3 && frame <= pr.t4) active = pr;

  let bbScale = 1;
  let bbGlow = 0;
  if (active) {
    const p = (frame - active.t3) / (active.t4 - active.t3);
    const t = Math.sin(p * Math.PI);
    bbScale = 1 + t * 0.2;
    bbGlow = t * 30;
  }

  const outroStart = durationInFrames - 40;
  const outroScale = interpolate(frame, [outroStart, durationInFrames], [1, 1.1], { extrapolateLeft: 'clamp' });
  const outroOpacity = interpolate(frame, [outroStart, durationInFrames], [1, 0], { extrapolateLeft: 'clamp' });

  return (
    <div style={{
      width:1080,
      height:1920,
      position:'relative',
      overflow:'hidden',
      fontFamily: 'Arial, sans-serif',
    }}>
      <OffthreadVideo
        src={staticFile('PokerMeme.mp4')}
        loop
        muted
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />

      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.7) 100%)',
        zIndex: 1,
      }} />

      <div style={{
        position: 'relative',
        zIndex: 2,
        width: '100%',
        height: '100%',
        transform: `scale(${outroScale})`,
        opacity: outroOpacity,
      }}>
        <div style={{
          position: 'absolute',
          top: 60,
          left: 40,
          right: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(10px)',
          borderRadius: 80,
          padding: '16px 40px',
          border: '1px solid rgba(180,130,255,0.4)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        }}>
          <div style={{
            fontSize: 72,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #c084fc, #a855f7)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            textShadow: '0 0 20px rgba(160,120,255,0.5)',
            letterSpacing: 4,
            padding: '0 20px',
          }}>UTG</div>

          <div style={{
            fontSize: 96,
            fontWeight: 900,
            textAlign: 'center',
            transform: `scale(${bbScale})`,
            textShadow: `0 0 ${bbGlow}px rgba(255,215,0,0.8), 0 0 10px gold`,
            background: 'linear-gradient(135deg, #ffffff, #dddddd)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            lineHeight: 1,
            padding: '0 30px',
          }}>
            {bbVal} BB
          </div>

          <div style={{
            fontSize: 52,
            fontWeight: 800,
            background: 'linear-gradient(135deg, #e0e0e0, #a0a0a0)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            textShadow: '0 2px 5px rgba(0,0,0,0.5)',
            letterSpacing: 3,
            padding: '0 20px',
          }}>ICM</div>
        </div>

        <div style={{
          position:'absolute',
          bottom:100,
          width:'100%',
          display:'flex',
          flexDirection:'column',
          alignItems:'center',
          gap:30
        }}>
          <Carousel title="AX" minus={RANGES.ax.minus} plus={RANGES.ax.plus} frame={frame} startFrame={40} pushStartIndex={16} pauseDur={100} />
          <Carousel title="BROADWAY" minus={RANGES.broadway.minus} plus={RANGES.broadway.plus} frame={frame} startFrame={65} pushStartIndex={8} pauseDur={60} />
          <Carousel title="PAIRS" minus={RANGES.pairs.minus} plus={RANGES.pairs.plus} frame={frame} startFrame={90} pushStartIndex={5} pauseDur={60} />
        </div>
      </div>
    </div>
  );
};