import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import {continueRender, delayRender} from 'remotion';

// Make sure the webfonts are loaded before any frame is captured.
const handle = delayRender('fonts');
Promise.all([
  document.fonts.load('400 32px "Inter"'),
  document.fonts.load('500 32px "Inter"'),
  document.fonts.load('600 32px "Inter"'),
  document.fonts.load('400 32px "JetBrains Mono"'),
  document.fonts.load('500 32px "JetBrains Mono"'),
]).then(() => continueRender(handle), () => continueRender(handle));
