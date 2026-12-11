import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const serve = await bundle({entryPoint: path.resolve('../../src/p2a/entry.tsx'), publicDir: path.resolve('pub'), onProgress: () => {}});
const comp = await selectComposition({serveUrl: serve, id: 'P2A', chromiumOptions: {gl: 'swangle'}, browserExecutable: BR});
for (const s of ts) { await renderStill({composition: comp, serveUrl: serve, output: `${out}/P2A_${s}.jpg`, frame: Math.round(+s * 24), imageFormat: 'jpeg', scale: 0.5, chromiumOptions: {gl: 'swangle'}, browserExecutable: BR}); console.log(s); }
fs.rmSync(serve, {recursive: true, force: true});
