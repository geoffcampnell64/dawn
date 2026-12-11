// Converts data/*.csv into JSON the compositions import. Run: node scripts/build-data.mjs
// Film run = wargame v5, Pact typical run that went well (run 4316); CSVs written by data/wargame/v5/code/film_export.py.
// v4 copies (run 34) are kept as *_v4.csv / *_v4.json and are not rebuilt.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../../data');
const src = path.resolve(here, '../src');
const outDir = path.join(src, 'data');
const END = 2040.75; // the film's charts run to the end of 2040; the CSVs go on to 2045

const csv = (file) => {
  const [head, ...rows] = fs.readFileSync(path.join(dataDir, file), 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [keys[i], Number(v)])));
};
const write = (rel, obj, indent) => {
  fs.writeFileSync(path.join(src, rel), JSON.stringify(obj, null, indent));
  console.log('wrote src/' + rel);
};

fs.mkdirSync(outDir, {recursive: true});
write('data/labour.json', csv('wargame_labour_by_year.csv'), 1);

// wg4.json (name kept so imports stay valid): s10/s50/s90 across the Pact runs that went well + the film run ("medoid")
const SERIES = {
  emis: ['Net CO2 emissions', 'Gt/yr', 1],
  elec: ['World electricity', 'TW', 1],
  ai_gw: ['AI power', 'GW', 1],
  ind_share: ['Heavy industry on new processes', '%', 100],
  deaths_averted: ['Deaths averted by medicine', 'M/yr', 1],
  ppm: ['CO2 concentration', 'ppm', 1],
  compute: ['Compute', 'H100-equivalents', 1],
};
const bands = fs.readFileSync(path.join(dataDir, 'wargame_bands_quarterly.csv'), 'utf8').trim().split(/\r?\n/).slice(1)
  .map((r) => r.split(',')).filter((r) => Number(r[1]) <= END);
const r3 = (v) => Math.round(v * 1000) / 1000;
const wg = {years: [...new Set(bands.map((r) => Number(r[1])))]};
for (const [k, [name, unit, mul]] of Object.entries(SERIES)) {
  const rows = bands.filter((r) => r[0] === k);
  const col = (i) => rows.map((r) => (k === 'compute' ? Math.round(Number(r[i])) : r3(Number(r[i]) * mul)));
  wg[k] = {k, name, unit, s10: col(2), s50: col(3), s90: col(4), medoid: col(5)};
}
write('data/wg4.json', wg);

// Part data files: replace only the simulation part, keep the measured history
const q = csv('wargame_medoid_quarterly.csv').filter((r) => r.year_quarter <= END);
const patch = (rel, key, fn) => {
  const f = path.join(src, rel);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j[key] = q.map(fn);
  write(rel, j);
};
// P6/P7 climate 'sim' (and P6 'temp_sim') come from the film climate layer v2 (Review 5 N65), not from the wargame's own emissions:
// python3 tools/climate/sim_v2.py --write   (docs/climate_sim_v2.md). Not patched here, so a rebuild cannot undo it.
write('p4/sim.json', q.map((r) => [r.year_quarter, r.world_electricity_TW, r.ai_power_TW, r.compute_multiple_vs_2027]));
write('p3b/data/averted.json', q.map((r) => [r.year_quarter, r.deaths_averted_M_per_yr]));
