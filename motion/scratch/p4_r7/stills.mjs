// node stills.mjs OUTDIR sec[:scale][,sec...]   (P4 Part seconds; one bundle; jpg at scale (default 0.5); PNG when scale is 1)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [out, list] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serve = await bundle({entryPoint: path.resolve('../../src/p4/entry.tsx'), publicDir: path.resolve('pub'), onProgress: () => {}});
try {
  const comp = await selectComposition({serveUrl: serve, id: 'P4', chromiumOptions: {gl: 'swangle'}, browserExecutable: BR});
  for (const item of list.split(',')) {
    const [s, sc = '0.5'] = item.split(':'); const png = +sc === 1;
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(+s * 24)));
    await renderStill({composition: comp, serveUrl: serve, output: `${out}/${s}${png ? '_full.png' : '.jpg'}`, frame, imageFormat: png ? 'png' : 'jpeg', ...(png ? {} : {jpegQuality: 85}), scale: +sc, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR, timeoutInMilliseconds: 120000});
    console.log(s);
  }
} finally { fs.rmSync(serve, {recursive: true, force: true}); }
