// Look D "heat field" backdrop (refs DOG3, DOG6, DOG9): dark, blurred warm-on-teal gradient.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../lib/theme';

export const HeatBackground: React.FC<{frame: number}> = ({frame}) => {
  const drift = Math.sin(frame / 90) * 3; // very slow breathing, in %
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.ink} 0%, #0E1820 55%, #1A1310 100%)`}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 45% at ${72 + drift}% 18%, rgba(63,167,201,0.20), transparent 70%),
                       radial-gradient(70% 40% at ${30 - drift}% 105%, rgba(240,106,42,0.24), transparent 70%),
                       radial-gradient(40% 30% at 85% 95%, rgba(196,64,47,0.14), transparent 70%)`,
          filter: 'blur(40px)',
        }}
      />
    </AbsoluteFill>
  );
};
