// IMS station marks for the L51 treaty map (motion/src/p2b/Map.tsx). 14 Dec note 7: island stations sat on blue sea because the
// map's land (and even Natural Earth 50m/10m) cannot show islands a few km wide at ~25 km per pixel, and 1-dp coordinates put
// coastal stations a few km offshore. Writes motion/src/p2b/ims_marks.json, indexed like ims.json (re-run after
// tools/data/export_ims_stations.py):
//   hydro: the six hydroacoustic HYDROPHONE stations (underwater instruments, drawn as a ring): HA1 Cape Leeuwin, HA3 Juan
//          Fernandez, HA4 Crozet, HA8 Chagos (Diego Garcia), HA10 Ascension, HA11 Wake. Matched to the facility nearest to the
//          station's coordinates in Annex 1 to the CTBT Protocol (Table 2-A), within 60 km; at a tie, the one off land. The five
//          T-phase stations (HA2, 5, 6, 7, 9) are seismometers on islands and stay ordinary dots.
//   islet: stations not inside Natural Earth 50m land, or inside a 50m land polygon under 2,000 km2 (an island the map cannot
//          show): Map.tsx draws a small land disc under them, so they sit on their island. Positions are never moved.
// Usage: node tools/data/ims_marks.mjs [ROOT]
import {createRequire} from 'module';
import {readFileSync, writeFileSync} from 'fs';
import {fileURLToPath} from 'url';
import path from 'path';
const ROOT = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'motion/package.json'));
const {geoArea, geoContains, geoDistance} = require('d3-geo'), {feature} = require('topojson-client');
const ims = JSON.parse(readFileSync(path.join(ROOT, 'motion/src/p2b/ims.json'), 'utf8'));
const topo = require('world-atlas/land-50m.json'), land = feature(topo, topo.objects.land);
const polys = land.features.flatMap((f) => f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((c) => ({type: 'Polygon', coordinates: c})) : [f.geometry]);
const R2 = 6371 * 6371;
const HYDRO = {HA1: [-34.4, 115.1], HA3: [-33.7, -78.8], HA4: [-46.5, 52.2], HA8: [-7.3, 72.4], HA10: [-8.0, -14.3], HA11: [19.3, 166.6]};
const onLand = ims.map((r) => geoContains(land, [r[1], r[0]]));
const hydro = Object.entries(HYDRO).map(([code, [la, lo]]) => {
  const c = ims.map((r, i) => [geoDistance([r[1], r[0]], [lo, la]) * 6371 + (onLand[i] ? 0.5 : 0), i]).sort((a, b) => a[0] - b[0])[0];
  if (c[0] > 60) throw new Error(`${code}: no facility within 60 km`);
  console.log(code, 'facility', c[1], ims[c[1]].slice(0, 2).join(','), `${c[0].toFixed(0)} km`);
  return c[1];
});
const islet = ims.map((r, i) => i).filter((i) => {
  if (hydro.includes(i)) return false;
  const p = [ims[i][1], ims[i][0]];
  if (!onLand[i]) return true;
  const poly = polys.find((g) => geoContains(g, p));
  return !poly || geoArea(poly) * R2 < 2000;
});
writeFileSync(path.join(ROOT, 'motion/src/p2b/ims_marks.json'), JSON.stringify({hydro, islet}) + '\n');
console.log(`hydro ${hydro.length}, islet ${islet.length} of ${ims.length}`);
