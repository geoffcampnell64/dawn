// node src/p3a/build/stills.mjs OUTDIR t1 t2 ...   (Part Three seconds) -> OUTDIR/t_<t>.jpg at 960x540
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [out, ...ts] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/p3a/entry.tsx')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'P3A', browserExecutable, chromiumOptions: {gl: 'swangle'}});
for (const t of ts) {
  const frame = Math.round(Number(t) * 24);
  await renderStill({serveUrl, composition, frame, output: path.join(out, `t_${t}.jpg`), imageFormat: 'jpeg', scale: 0.5, browserExecutable, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
  console.log('ok', t);
}
