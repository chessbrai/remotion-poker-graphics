import { Composition } from 'remotion';
import { PokerRange } from './PokerRange';
import { Progressbar } from './Progressbar';
import { BankrollTracker } from './BankrollTracker';
import { BankrollGraphic } from './BankrollGraphic';
import { CasinoSession } from './CasinoSession';
import { CasinoTimeline } from './CasinoTimeline';
import { PokerCardDemo } from './PokerCardDemo'; // 👈 Наш новый компонент

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="PokerRange"
        component={PokerRange}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Progressbar"
        component={Progressbar}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BankrollTracker"
        component={BankrollTracker}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BankrollGraphic"
        component={BankrollGraphic}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CasinoSession"
        component={CasinoSession}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CasinoTimeline"
        component={CasinoTimeline}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      
      {/* 👇 Добавляем наше демо */}
      <Composition
        id="PokerCardDemo"
        component={PokerCardDemo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};