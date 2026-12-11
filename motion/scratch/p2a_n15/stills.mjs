// node stills.mjs OUTDIR comp:partSec[,partSec...] ...   (one bundle, many stills, 960 px wide jpg)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [out, ...jobs] = process.argv.slice(2);
const AT = {takeoff: 10.6, cat: 78.106, unseen: 57.75, stamp: 71.493, stretch: 5.7};
fs.mkdirSync(out, {recursive: true});
const serve = await bundle({entryPoint: path.resolve('entry.tsx'), publicDir: path.resolve('pub'), onProgress: () => {}});
for (const j of jobs) {
  const [id, ts] = j.split(':');
  const comp = await selectComposition({serveUrl: serve, id, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR});
  for (const s of ts.split(',')) {
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round((+s - AT[id]) * 24)));
    await renderStill({composition: comp, serveUrl: serve, output: `${out}/${id}_${s}.jpg`, frame, imageFormat: 'jpeg', scale: 0.5, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR});
    console.log(id, s);
  }
}
fs.rmSync(serve, {recursive: true, force: true});
