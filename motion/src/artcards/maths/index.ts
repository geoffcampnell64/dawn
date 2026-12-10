// Separate entry for the maths art cards (keeps Root.tsx untouched):
// npx remotion still src/artcards/maths/index.ts ART-MATHS-1 ../review/artcards/maths_1.jpg
import {registerRoot} from 'remotion';
import {MathsRoot} from './Root';
registerRoot(MathsRoot);
