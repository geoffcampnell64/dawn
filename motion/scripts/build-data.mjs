// Converts data/*.csv into JSON the compositions import. Run: node scripts/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../../data');
const outDir = path.resolve(here, '../src/data');

const csv = (file) => {
  const [head, ...rows] = fs.readFileSync(path.join(dataDir, file), 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [keys[i], Number(v)])));
};

fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, 'labour.json'), JSON.stringify(csv('wargame_labour_by_year.csv'), null, 1));
console.log('wrote src/data/labour.json');
