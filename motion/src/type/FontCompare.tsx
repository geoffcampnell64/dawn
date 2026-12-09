// Typeface comparison stills: the title over the limb and a chart header, in Archivo (current) and Inter Tight.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/inter-tight/200.css';
import '@fontsource/inter-tight/300.css';
import {Earth} from '../earth/Earth';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';

const IT = '"Inter Tight", Helvetica, Arial, sans-serif';
export const FontCompare: React.FC<{font?: 'archivo' | 'inter'; card?: 'title' | 'chart'}> = ({font = 'inter', card = 'title'}) => {
  const fam = font === 'inter' ? IT : F_NARRATOR, stretch = font === 'inter' ? undefined : '125%';
  if (card === 'title') return <AbsoluteFill style={{background: '#000'}}>
    <Earth lat={0} lon={0} alt={0.6} pitch={53} heading={90} decl={0} sunLon={146} grade={0} dawn={1.4} />
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: fam, fontStretch: stretch, fontWeight: font === 'inter' ? 300 : 200, fontSize: 76, letterSpacing: font === 'inter' ? '-0.01em' : '0', color: '#F2EEE8', transform: 'translateY(-90px)'}}>The Dawn of the Superintelligence Era</div>
    </AbsoluteFill></AbsoluteFill>;
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 110, top: 64}}>
      <div style={{fontFamily: fam, fontStretch: stretch, fontWeight: font === 'inter' ? 300 : 200, fontSize: 64, color: '#F5E6DE', letterSpacing: '-0.01em'}}>How fast the models improve</div>
      <div style={{fontFamily: F_MACHINE, fontSize: 24, color: '#A8895C', marginTop: 6}}>Anthropic's models, assessed by METR, November 2026</div>
    </div>
    <div style={{position: 'absolute', left: 1400, top: 470, fontFamily: fam, fontStretch: stretch, fontWeight: 300, fontSize: 34, color: '#F5E6DE'}}>twice as fast</div>
    <div style={{position: 'absolute', left: 110, bottom: 60, fontFamily: fam, fontStretch: stretch, fontWeight: 300, fontSize: 40, color: '#9FA5A8'}}>{font === 'inter' ? 'Inter Tight' : 'Archivo (current)'}</div>
  </AbsoluteFill>;
};
