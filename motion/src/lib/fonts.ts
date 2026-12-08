// Proposed type system (look bible v1 candidate): three voices
//  Archive  = Newsreader italic  (the past: Wells 1902, Haldane 1927, headlines of record)
//  Narrator = Archivo, width axis (titles, Part cards, labels; wide = calm & monumental)
//  Machine  = IBM Plex Mono      (numbers, units, dates, data)
// Inter / JetBrains Mono stay loaded so the v01/v02 chart renders reproduce.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import {continueRender, delayRender} from 'remotion';

const handle = delayRender('fonts');
Promise.all([
  '400 32px "Inter"', '500 32px "Inter"', '600 32px "Inter"',
  '400 32px "JetBrains Mono"', '500 32px "JetBrains Mono"',
  '300 32px "Archivo Variable"', '600 32px "Archivo Variable"',
  'italic 300 32px "Newsreader Variable"',
  '400 32px "IBM Plex Mono"', '500 32px "IBM Plex Mono"',
].map((f) => document.fonts.load(f))).then(() => continueRender(handle), () => continueRender(handle));
