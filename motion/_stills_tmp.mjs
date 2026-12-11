// node stills.mjs <entry> <comp> <outdir> <bundleDir|-> t1 t2 ...  (comp seconds) -> outdir/<comp>_<t>.jpg at 960 px
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const [entry, id, out, bdir, ...ts] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
let serveUrl = bdir;
if (!fs.existsSync(path.join(bdir, 'index.html'))) serveUrl = await bundle({entryPoint: path.resolve(entry), publicDir: process.env.PUB, outDir: bdir});
const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions: {gl: 'swangle'}});
fs.mkdirSync(out, {recursive: true});
for (const t of ts) {
  const frame = Math.round(Number(t) * 24);
  await renderStill({serveUrl, composition, frame, output: path.join(out, `${id}_${t}.jpg`), imageFormat: 'jpeg', scale: 0.5, browserExecutable, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
  console.log('ok', t);
}
