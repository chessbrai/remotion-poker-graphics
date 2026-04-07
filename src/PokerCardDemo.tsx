import { PokerCard } from './PokerCard';

export const PokerCardDemo = () => {
  return (
    <div style={{ display: 'flex', gap: 40, justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%', backgroundColor: '#0f172a' }}>
      <PokerCard rank="A" suit="spades" delay={0} />
      <PokerCard rank="K" suit="hearts" delay={15} />
      <PokerCard rank="7" suit="diamonds" delay={30} />
    </div>
  );
};