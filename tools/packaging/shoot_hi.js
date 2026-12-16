// Screenshot one HTML page at 1280x720 CSS px and a device scale factor (default 3 -> 3840x2160 PNG). Usage: node tools/packaging/shoot_hi.js PAGE.html OUT.png [SCALE]
const {chromium} = require('playwright'); const path = require('path');
(async () => { const [page, out, sc] = process.argv.slice(2); const b = await chromium.launch();
  const pg = await b.newPage({viewport: {width: 1280, height: 720}, deviceScaleFactor: Number(sc || 3)});
  await pg.goto('file://' + path.resolve(page)); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  await pg.screenshot({path: out}); await b.close(); console.log(out); })();
