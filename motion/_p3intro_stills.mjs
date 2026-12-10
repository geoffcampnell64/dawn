// temp: node _p3intro_stills.mjs BUNDLE OUTDIR variant frame1,frame2,...
import {selectComposition, renderStill} from '@remotion/renderer';
const [bundle, out, variant, frames] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const inputProps = {intro: variant};
const comp = await selectComposition({serveUrl: bundle, id: 'P3A', inputProps, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000});
for (const f of frames.split(',').map(Number)) {
  await renderStill({serveUrl: bundle, composition: comp, frame: f, output: `${out}/${variant}_f${String(f).padStart(4, '0')}.png`, inputProps, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000, scale: 0.5});
  console.log('ok', f);
}
