import React from 'react';
import { useCurrentFrame, interpolate, spring } from 'remotion';

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

type PokerCardProps = {
  rank: string;
  suit: Suit;
  delay?: number;
};

const suitColors: Record<Suit, string> = {
  hearts: '#e74c3c',
  diamonds: '#e74c3c',
  clubs: '#2c3e50',
  spades: '#2c3e50',
};

const suitSymbols: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const PokerCard: React.FC<PokerCardProps> = ({ rank, suit, delay = 0 }) => {
  const frame = useCurrentFrame();

  // Анимация появления (Scale)
  const scale = spring({
    frame: frame - delay,
    fps: 30,
    config: { damping: 20, stiffness: 120 },
  });

  // Анимация прозрачности (Opacity)
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp', // 🔥 Исправление: не уходим в минус до 0 кадра
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{
      width: 120,
      height: 168,
      backgroundColor: '#ffffff',
      borderRadius: 12,
      border: '2px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: 10,
      transform: `scale(${scale})`,
      opacity,
      boxShadow: '0 6px 16px rgba(0,0,0,0.15)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      userSelect: 'none',
    }}>
      {/* Верхний левый угол */}
      <div style={{ color: suitColors[suit], fontSize: 18, fontWeight: 700, lineHeight: 1 }}>
        {rank}{suitSymbols[suit]}
      </div>

      {/* Центр */}
      <div style={{
        color: suitColors[suit],
        fontSize: 56,
        textAlign: 'center',
        lineHeight: 1,
      }}>
        {suitSymbols[suit]}
      </div>

      {/* Нижний правый угол */}
      <div style={{
        color: suitColors[suit],
        fontSize: 18,
        fontWeight: 700,
        transform: 'rotate(180deg)',
        textAlign: 'right',
        lineHeight: 1,
      }}>
        {rank}{suitSymbols[suit]}
      </div>
    </div>
  );
};