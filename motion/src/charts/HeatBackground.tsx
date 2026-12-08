// Look D "heat field" backdrop (refs DOG3, DOG4, DOG6, DOG9): blurred orange-on-teal gradients.
// quiet = darker variant for busy charts.
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const HeatBackground: React.FC<{frame: number; quiet?: boolean}> = ({frame, quiet}) => {
  const t = frame / 24;
  const a = Math.sin(t * 0.35) * 4, b = Math.cos(t * 0.27) * 5; // slow drift, in %
  const k = quiet ? 0.55 : 1;
  return (
    <AbsoluteFill>
      {/* base: deep teal sky falling to a burnt floor */}
      <AbsoluteFill style={{background: `linear-gradient(178deg, #06222C 0%, #0A1A22 38%, #0B0D12 62%, #22100A 86%, #3A1206 100%)`}} />
      <AbsoluteFill
        style={{
          filter: 'blur(60px)',
          opacity: k,
          background: [
            `radial-gradient(55% 45% at ${74 + a}% ${16 + b * 0.5}%, rgba(63,167,201,0.55), transparent 70%)`,
            `radial-gradient(40% 35% at ${88 - a}% ${30 - b * 0.3}%, rgba(27,63,214,0.45), transparent 70%)`,
            `radial-gradient(35% 30% at ${18 + b}% ${20 + a * 0.4}%, rgba(23,120,140,0.35), transparent 70%)`,
            `radial-gradient(75% 38% at ${38 - a}% 104%, rgba(240,106,42,0.75), transparent 70%)`,
            `radial-gradient(45% 30% at ${80 + b * 0.6}% 102%, rgba(196,64,47,0.7), transparent 70%)`,
            `radial-gradient(30% 18% at ${50 + a}% 96%, rgba(232,166,74,0.45), transparent 70%)`,
          ].join(','),
        }}
      />
      {/* vignette for depth */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(5,6,9,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};
