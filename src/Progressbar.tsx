import { useCurrentFrame, interpolate, useVideoConfig, AbsoluteFill } from 'remotion';

export const Progressbar = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;
  const width = interpolate(progress, [0, 1], [0, 100]);

  return (
    <AbsoluteFill style={{
      backgroundColor: '#1e1e2e',
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <div style={{
        width: '80%',
        height: 50,
        backgroundColor: '#333',
        borderRadius: 25,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${width}%`,
          height: '100%',
          backgroundColor: '#f0f0f0',
          borderRadius: 25,
        }} />
      </div>
      <p style={{ color: 'white', fontSize: 40, marginTop: 30 }}>
        {Math.floor(progress * 100)}%
      </p>
    </AbsoluteFill>
  );
};