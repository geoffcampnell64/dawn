// one bundle, several stills: node scratch/stills_b14.mjs <entry> <comp> <outdir> <bundleDir> frame:name ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [entry, comp, outdir, bdir, ...frames] = process.argv.slice(2);
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve(entry), outDir: bdir, publicDir: path.resolve('public'), enableCaching: true});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable: BR, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000});
console.log(comp, composition.durationInFrames);
for (const fn of frames) {
  const [f, name] = fn.split(':');
  await renderStill({serveUrl, composition, frame: +f, output: `${outdir}/${name}.png`, scale: 0.5, browserExecutable: BR, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000});
  console.log('ok', name);
}
