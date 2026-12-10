// usage: node stills.mjs OUTDIR seconds...   (bundles once unless SERVE is set; one still at a time, scale 0.5)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const [out, ...secs] = process.argv.slice(2);
const root = '/home/user/Dawn/motion';
const serveUrl = process.env.SERVE || await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const opts = {gl: 'swangle'};
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: opts});
const composition = await selectComposition({serveUrl, id: 'P2B', puppeteerInstance: browser, chromiumOptions: opts});
for (const s of secs) {
  const t0 = Date.now(); const frame = Math.round(Number(s) * 24);
  try { await renderStill({serveUrl, composition, frame, output: `${out}/f_${s}.jpg`, imageFormat: 'jpeg', scale: 0.5, puppeteerInstance: browser, chromiumOptions: opts, logLevel: 'error', timeoutInMilliseconds: 120000});
    console.log(s, ((Date.now() - t0) / 1000).toFixed(1) + 's'); } catch (e) { console.log(s, 'ERR', String(e).slice(0, 400)); }
}
await browser.close({silent: true});
