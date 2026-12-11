// node stills.mjs OUTDIR ID:sec[,sec...] ...  (ID = P3A in Part seconds, P3B in seconds from L75; one bundle, 960 px jpg)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [out, ...jobs] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serve = await bundle({entryPoint: path.resolve('entry.tsx'), publicDir: path.resolve('pub'), onProgress: () => {}});
try {
for (const j of jobs) {
  const [id, ts] = j.split(':');
  const comp = await selectComposition({serveUrl: serve, id, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR});
  for (const s of ts.split(',')) {
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(+s * 24)));
    await renderStill({composition: comp, serveUrl: serve, output: `${out}/${id}_${s}.jpg`, frame, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR, timeoutInMilliseconds: 120000});
    console.log(id, s);
  }
}
} finally { fs.rmSync(serve, {recursive: true, force: true}); }
