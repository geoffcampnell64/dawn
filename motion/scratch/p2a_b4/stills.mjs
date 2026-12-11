// node stills.mjs OUTDIR partSec[,partSec...]  -> OUTDIR/p2a_<t>.jpg (960 px wide). One bundle per run; deleted at the end.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [out, ts, scale = '0.5'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serve = await bundle({entryPoint: path.resolve('../../src/p2a/entry.tsx'), publicDir: path.resolve('pub'), onProgress: () => {}});
const browser = await openBrowser('chrome', {browserExecutable: BR, chromiumOptions: {gl: 'swangle'}});
try {
  const comp = await selectComposition({serveUrl: serve, id: 'P2A', puppeteerInstance: browser, chromiumOptions: {gl: 'swangle'}});
  for (const s of ts.split(',')) {
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(+s * 24)));
    await renderStill({composition: comp, serveUrl: serve, output: `${out}/p2a_${(+s).toFixed(2)}.jpg`, frame, imageFormat: 'jpeg', jpegQuality: 85, scale: +scale, puppeteerInstance: browser, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
    process.stdout.write(s + ' ');
  }
} finally { await browser.close({silent: true}); fs.rmSync(serve, {recursive: true, force: true}); }
console.log('done');
