// usage: node stills.mjs COMP OUTPREFIX scale frame1 frame2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const [comp, prefix, scale, ...frames] = process.argv.slice(2);
const root = '/home/user/Dawn/motion';
const serveUrl = process.env.SERVE || await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser, chromiumOptions: {gl: 'swangle'}});
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({serveUrl, composition, frame: Number(f), output: `${prefix}_${f}.png`, scale: Number(scale), puppeteerInstance: browser, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'});
  console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
await browser.close({silent: true});
