// Screenshot every *.html in a folder to a 1280x720 PNG next to it (Playwright Chromium). Usage: node tools/packaging/shoot.js DIR
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const dir = path.resolve(process.argv[2]); const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: 1280, height: 720}});
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html')).sort()) {
    await pg.goto('file://' + path.join(dir, f)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
    await pg.screenshot({path: path.join(dir, f.replace('.html', '.png'))}); console.log(f); }
  await b.close(); })();
