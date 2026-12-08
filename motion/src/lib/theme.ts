import tokens from '../../../theme/tokens.json';

export const T = tokens;
export const C = tokens.color;
export const FPS = tokens.motion.fps;
export const [W, H] = tokens.motion.resolution_draft as [number, number];

// tokens.motion.ease = cubic-bezier(0.22, 1, 0.36, 1)
import {Easing} from 'remotion';
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const FONT_DISPLAY = '"Inter", system-ui, sans-serif';
export const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

// Slow camera push from tokens: camera_push_pct_per_10s
export const pushScale = (frame: number) =>
  1 + (tokens.motion.camera_push_pct_per_10s / 100) * (frame / (FPS * 10));

// v1 candidate type voices
export const F_ARCHIVE = '"Newsreader Variable", Georgia, serif';
export const F_NARRATOR = '"Archivo Variable", "Inter", sans-serif';
export const F_MACHINE = '"IBM Plex Mono", "JetBrains Mono", monospace';
