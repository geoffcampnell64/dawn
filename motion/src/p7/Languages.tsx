// ======================= P7-013/014 · L141 "More than four in ten of the world's seven thousand languages are endangered. The same
// tools let those communities build tutors of their own and record their stories while the elders who carry them are still alive."
// The real map of the world's languages (ember = people), the endangered ones in gold from "are endangered" (Geoff 14 Dec; was one
// colour on 10 Dec): 6,712 living spoken L1 languages from Glottolog 5.4 (CC BY 4.0) at their Glottolog coordinates
// (data/langs.json, built by the scratch script tools/langs.py from the CLDF release). Every phrase changes the picture:
//   "More than four in ten"            the relief comes up; dots appear continent by continent, a tally counts them
//   "of the world's seven thousand…"   the tally lands on 6,712 with "languages"
//   "are endangered"                   the label completes; the camera starts to fly to New Guinea, where they are densest
//   "The same tools"                   the relief gives way to the coastline; the island fills the frame
//   "let those communities"            close in on Madang (PNG): each dot is one community's language, named (real names)
//   "build tutors of their own"        a tutor (machine-cool square) joins each named language (illustrative)
//   "and record their stories"         each draws a recording, a waveform in its own ink (illustrative)
//   "while the elders who carry them"  pull back: the whole island, every dot a language
//   "are still alive"                  the dots breathe; hold to the cut
// Projection: equirectangular, so a dot sits exactly at its coordinates; relief = NASA Blue Marble (75N-58S, public/p7/topo.jpg).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import countries50 from 'world-atlas/countries-50m.json';
import {easeInOut} from '../lib/theme';
import {Caption, EMB, F_MACHINE, Head, Lab, MIST, WHITE, cue, fade, hash, lerp, smooth, u01, useCanvas, useT} from './kit';
import langs from './data/langs.json';
import aesRaw from './data/langs_aes.json';
import {useImageOnce} from '../lib/nightGround';

const L = (langs as unknown as {rows: [number, number, string, string][]}).rows;
const N = L.length;                                                                  // 6,712
const COOL = '#3FA7C9';                                                              // machine (theme/tokens machine_cool)
const DOT = EMB.hot;
// Geoff 14 Dec (#112): endangered languages in a second ink. Glottolog's Agglomerated Endangerment Status (AES, CC BY 4.0), matched
// to langs.json by name and coordinates (6,702 of 6,712 matched; 10 unmatched count as not endangered): 1 not endangered, 2 threatened,
// 3 shifting, 4 moribund, 5 nearly extinct. Endangered = 2-5: 4,082 of 6,712 (61%). 14 Dec notes: the on-screen key now states
// Ethnologue's figure (about 44 %), which the narration uses; N_END is no longer shown.
const AES = aesRaw as number[];
const ENDANGERED = '#FFD27A';                                                      // warm gold, the same family as the ember dots
const N_END = AES.filter((v) => v >= 2).length;
const land = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
// G12 (11 Dec (2)): the close view uses the film's shared map ground (slate sea, light land, hairline borders: p3b/Outbreak), with the
// Papua New Guinea - Indonesia border, instead of a near-black coastline
const borders = mesh(countries50 as never, (countries50 as never as {objects: {countries: never}}).objects.countries, (a: unknown, b: unknown) => a !== b) as never;
// continents in turn (Glottolog macroareas), shuffled inside each, so the map fills region by region
const AREAS = ['Africa', 'Eurasia', 'Papunesia', 'Australia', 'North America', 'South America'];
const ORDER = (() => {
  const rank = (m: string) => { const i = AREAS.indexOf(m.split(';')[0]); return i < 0 ? 0 : i; };
  return L.map((_, i) => i).sort((a, b) => rank(L[a][3]) - rank(L[b][3]) || hash(a, 5) - hash(b, 5));
})();
const SEQ = new Float32Array(N); ORDER.forEach((i, k) => (SEQ[i] = k / N));          // 0..1: when each dot appears

// ---- camera: px per degree s, and the screen point (sx, sy) of the geographic point (lon, lat)
type Cam = {s: number; lon: number; lat: number; sx: number; sy: number};
const WORLD: Cam = {s: 1920 / 360, lon: 0, lat: 8.5, sx: 960, sy: 590};
const NG: [number, number] = [143.6, -5.6];                                          // New Guinea
const MADANG: [number, number] = [145.15, -5.05];                                    // Madang province, the densest patch
const S_ISLAND = 74, S_CLOSE = 205;
const toScreen = (c: Cam, lon: number, lat: number): [number, number] => [c.sx + (lon - c.lon) * c.s, c.sy - (lat - c.lat) * c.s];
// fly from camera a to a camera centred on target at scale s1: log-scale zoom, the target's screen point moves on a straight line
const fly = (a: Cam, tg: [number, number], s1: number, u: number, at: [number, number] = [960, 560]): Cam => {
  const p0 = toScreen(a, tg[0], tg[1]), s = Math.exp(lerp(Math.log(a.s), Math.log(s1), u));
  return {s, lon: tg[0], lat: tg[1], sx: lerp(p0[0], at[0], u), sy: lerp(p0[1], at[1], u)};
};

// the named languages at the close view: greedy, no two labels overlap
const pickNamed = () => {
  const c: Cam = {s: S_CLOSE, lon: MADANG[0], lat: MADANG[1], sx: 960, sy: 560};
  const boxes: [number, number, number, number][] = [], out: number[] = [];
  const cand = L.map((r, i) => i).filter((i) => { const [x, y] = toScreen(c, L[i][0], L[i][1]); return x > 140 && x < 1640 && y > 230 && y < 900 && L[i][2].length <= 16; })
    .sort((a, b) => hash(a, 11) - hash(b, 11));
  for (const i of cand) {
    const [x, y] = toScreen(c, L[i][0], L[i][1]);
    const b: [number, number, number, number] = [x - 40, y - 34, x + 40 + Math.max(L[i][2].length * 11, 150), y + 34];
    if (boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue;
    boxes.push(b); out.push(i); if (out.length >= 16) break;
  }
  return out;
};

export const Languages: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({more: cue('L141', 'More'), four: cue('L141', 'four'), seven: cue('L141', 'seven'), langs: cue('L141', 'languages', 1, true),
    endangered: cue('L141', 'endangered'), endE: cue('L141', 'endangered', 1, true), tools: cue('L141', 'tools', 2), communities: cue('L141', 'communities'),
    build: cue('L141', 'build'), record: cue('L141', 'record'), stories: cue('L141', 'stories', 1, true), elders: cue('L141', 'elders'), while: cue('L141', 'while'),
    alive: cue('L141', 'alive'), still: cue('L141', 'still')}), []);
  const named = useMemo(pickNamed, []);
  const IS_NAMED = useMemo(() => { const a = new Uint8Array(N); named.forEach((i) => (a[i] = 1)); return a; }, [named]);
  // the dots that would sit under a named language's label, tutor or waveform at the close view (hidden there)
  const NEAR_WAVE = useMemo(() => { const c: Cam = {s: S_CLOSE, lon: MADANG[0], lat: MADANG[1], sx: 960, sy: 560}, a = new Uint8Array(N);
    const boxes = named.map((i) => { const [x, y] = toScreen(c, L[i][0], L[i][1]); return [x - 40, y - 44, x + 200, y + 40]; });
    for (let i = 0; i < N; i++) { if (IS_NAMED[i]) continue; const [x, y] = toScreen(c, L[i][0], L[i][1]); if (boxes.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3])) a[i] = 1; }
    return a; }, [named, IS_NAMED]);
  // ---- the camera, phrase by phrase
  const z0 = C.endangered + 0.25, z1 = C.communities + 0.55;                         // the flight in
  const p0 = C.while, p1 = C.still + 0.3;                                            // the pull back to the island
  const world: Cam = {...WORLD, s: WORLD.s * lerp(1, 1.04, u01(t, at, z0))};
  const close0 = fly(world, MADANG, S_CLOSE, 1);
  const close: Cam = {...close0, s: close0.s * lerp(1, 1.05, u01(t, z1, p0))};
  const cam: Cam = t < z0 ? world : t < z1 ? fly(world, MADANG, S_CLOSE, easeInOut(u01(t, z0, z1)))
    : t < p0 ? close : fly(close, NG, S_ISLAND, easeInOut(u01(t, p0, p1)), [960, 590]);
  const fill = smooth(u01(t, C.more - 0.15, C.langs));                               // dots appear
  const nShown = Math.round(N * fill);
  const reliefO = 1 - smooth(u01(Math.log(cam.s), Math.log(14), Math.log(40)));      // the photo relief gives way to the coastline
  const coastO = smooth(u01(Math.log(cam.s), Math.log(10), Math.log(28)));
  const nameO = fade(t, C.communities, C.communities + 0.5) * (1 - fade(t, p0, p0 + 0.5));
  const tutorK = (k: number) => fade(t, C.build + 0.04 * k, C.build + 0.4 + 0.04 * k);
  const recK = (k: number) => smooth(u01(t, C.record + 0.06 * k, C.stories + 0.9 + 0.06 * k));
  const breathe = fade(t, C.still - 0.2, C.alive);
  const clear = fade(t, C.communities - 0.2, C.communities + 0.6) * (1 - fade(t, p0 + 0.2, p0 + 1.0));   // the thinning, close view only
  const topo = useImageOnce('earth/earth-topology.png');
  const canvas = useCanvas((ctx) => {
    // coastline (vector, crisp at any zoom)
    if (coastO > 0.01) {
      const pr = geoEquirectangular().scale(cam.s * 180 / Math.PI).center([cam.lon, cam.lat]).translate([cam.sx, cam.sy]).clipExtent([[-20, -20], [1940, 1100]]);
      const g = geoPath(pr, ctx);
      ctx.globalAlpha = coastO;
      ctx.beginPath(); ctx.rect(-20, -20, 1960, 1120); g(land); ctx.fillStyle = '#16283A'; ctx.fill('evenodd');      // sea
      ctx.beginPath(); g(land); ctx.fillStyle = '#C5CCD3'; ctx.fill();                                                  // land
      // sparkle (#113): the land carries its relief (NASA's elevation map, multiplied in): the valleys darker, the ranges light, so the
      // languages sit visibly in the valleys that separate them. The map is equirectangular, so the texture maps straight on.
      if (topo) { const [ax, ay] = toScreen(cam, -180, 90), [bx, by] = toScreen(cam, 180, -90);
        ctx.save(); ctx.beginPath(); g(land); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = coastO * 0.7;
        ctx.filter = 'contrast(1.6) brightness(1.15)'; ctx.drawImage(topo, ax, ay, bx - ax, by - ay); ctx.restore(); ctx.globalAlpha = coastO; }
      ctx.strokeStyle = '#8D97A1'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); g(borders); ctx.strokeStyle = '#5E6873'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1;
    }
    // the languages: one ink
    const r0 = Math.min(6.5, 2.1 * Math.pow(cam.s / WORLD.s, 0.33));
    const endO = fade(t, C.endangered - 0.1, C.endangered + 0.3);                   // the endangered languages turn gold on "are endangered"
    ctx.fillStyle = DOT;
    for (let i = 0; i < N; i++) {
      const sq = SEQ[i]; if (sq * N >= nShown) continue;
      const [x, y] = toScreen(cam, L[i][0], L[i][1]); if (x < -10 || x > 1930 || y < -10 || y > 1090) continue;
      const pop = Math.min(1, (nShown - sq * N) / (N * 0.03));                     // each dot comes up over a moment
      const br = 1 + breathe * 0.28 * Math.sin(t * 2.6 + hash(i, 2) * 6.283);
      // batch 4 (Geoff): at the close view the other languages thin right back (small, faint, and none under a recording), so the
      // named ones and their waveforms read
      const named = IS_NAMED[i] === 1;
      if (!named && clear > 0.01 && NEAR_WAVE[i]) { if (clear > 0.95) continue; }
      const a = named ? 1 : 1 - 0.8 * clear * (NEAR_WAVE[i] ? 1.25 : 1);
      if (a <= 0.01) continue;
      ctx.fillStyle = AES[i] >= 2 && endO > 0.5 ? ENDANGERED : DOT;
      ctx.globalAlpha = 0.88 * pop * Math.min(1, a); ctx.beginPath(); ctx.arc(x, y, r0 * br * (named ? 1 + 0.35 * nameO : 1 - 0.45 * clear), 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // tutors and recordings at the named languages (illustrative); they shrink with the pull back
    const kz = Math.min(1, cam.s / S_CLOSE);
    named.forEach((i, k) => {
      const [x, y] = toScreen(cam, L[i][0], L[i][1]);
      const tk = tutorK(k), rk = recK(k);
      if (tk > 0) {
        ctx.globalAlpha = tk; ctx.strokeStyle = COOL; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 8 * kz, y + 6 * kz); ctx.lineTo(x - 22 * kz, y + 18 * kz); ctx.stroke();
        ctx.fillStyle = COOL; const q = 13 * kz; ctx.fillRect(x - 22 * kz - q / 2, y + 18 * kz - q / 2, q, q);
      }
      if (rk > 0) {                                                                   // a waveform drawn left to right, the story being recorded
        const len = 150 * kz * rk, x0 = x + 14 * kz;
        ctx.globalAlpha = 0.7 * Math.min(1, rk * 4); ctx.fillStyle = 'rgba(10,18,28,0.85)'; ctx.fillRect(x0 - 4 * kz, y - 22 * kz, len + 8 * kz, 44 * kz);
        ctx.strokeStyle = DOT; ctx.lineWidth = 2.4 * Math.max(0.5, kz); ctx.globalAlpha = 1; ctx.beginPath();
        for (let j = 0; j * 4 * kz < len; j++) {
          const xx = x0 + j * 4 * kz, env = 0.3 + 0.7 * Math.abs(Math.sin(j * 0.17 + k)), a = (2 + 15 * env * hash(i * 131 + j, 7)) * kz;
          ctx.moveTo(xx, y - a); ctx.lineTo(xx, y + a);
        }
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }, [t, topo], '');
  // the relief: the same equirectangular frame as the dots (75N..58S across 360 degrees)
  const rx = cam.sx + (-180 - cam.lon) * cam.s, ry = cam.sy - (75 - cam.lat) * cam.s;
  const tally = Math.min(N, nShown);
  const nameLabels = nameO > 0.01 ? named.map((i) => { const [x, y] = toScreen(cam, L[i][0], L[i][1]);
    return <div key={i} style={{position: 'absolute', left: x + 14, top: y - 38, fontFamily: F_MACHINE, fontSize: 22, color: '#F0E4D4', opacity: nameO, whiteSpace: 'nowrap',
      background: 'rgba(10,18,28,0.82)', padding: '2px 8px', borderRadius: 5}}>{L[i][2]}</div>; }) : null;
  const o4 = fade(t, C.four, C.four + 0.4) * (1 - fade(t, C.tools - 0.2, C.tools + 0.3));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    {/* Geoff 14 Dec (#112): the same map, slightly brighter: relief, sea, land and dots lifted together by 20% (hues and their relation kept) */}
    <AbsoluteFill style={{filter: 'brightness(1.2)'}}>
    {reliefO > 0.01 && <Img src={staticFile('p7/topo.jpg')} style={{position: 'absolute', left: rx, top: ry, width: 360 * cam.s, height: 133.03 * cam.s, opacity: reliefO * fade(t, at, at + 0.6),
      filter: 'grayscale(0.85) sepia(0.35) brightness(0.30) contrast(1.25)'}} />}
    {canvas}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.72) 0px, rgba(0,0,0,0.45) 170px, rgba(0,0,0,0) 260px)'}} />
    {nameLabels}
    <Head t="About 7,000 languages" sub="each dot one language, where it is spoken" o={fade(t, at, at + 0.5) * (1 - fade(t, z0 + 0.6, z0 + 1.2))} />
    {/* the tally, then the narration's share, as words (one ink: the picture never singles out which ones) */}
    <Lab x={1810} y={70} t={`${tally.toLocaleString('en-GB')} languages`} size={30} mono c={MIST} right o={fade(t, C.more - 0.1, C.more + 0.3) * (1 - fade(t, z0 + 0.6, z0 + 1.2))} />
    <Lab x={1810} y={116} t={t < C.endangered ? 'more than 4 in 10' : 'more than 4 in 10 are endangered'} size={44} right o={o4} />
    {/* the data behind it, and the key, as one direct line under the claim */}
    {/* 14 Dec notes (item 11, Geoff D15): the key is put on Ethnologue's definition (EGIDS 6b-9, "threatened" to "nearly extinct"),
        about 44 % of living languages, so it matches the narration's "more than four in ten" (was Glottolog's AES count, 61 %). The dots
        keep Glottolog's per-language status (the only open per-language source; Ethnologue's per-language data is not open), which
        counts more of them threatened: the caption says so. */}
    <Lab x={1810} y={176} t="gold: endangered · about 44 % of living languages (Ethnologue)" size={22} mono c={ENDANGERED} right o={o4 * fade(t, C.endangered, C.endangered + 0.4)} />
    <Lab x={110} y={70} t="New Guinea" size={46} o={fade(t, C.tools, C.tools + 0.5)} />
    <Lab x={110} y={128} t={t < p0 ? 'Papua New Guinea · each dot one community\'s language' : 'the island and its neighbours · every dot a language'}
      size={22} mono c={MIST} o={fade(t, C.communities, C.communities + 0.5)} />
    <Lab x={110} y={164} t="their own tutors · their stories recorded" size={22} mono c={WHITE} o={fade(t, C.build, C.build + 0.4) * (1 - fade(t, p0, p0 + 0.4))} />
    <Caption top={214} t="Glottolog 5.4 (Hammarström, Forkel, Haspelmath & Bank, 2026; CC BY 4.0): 6,712 living spoken languages at their recorded coordinates · endangered: about 44 % of living languages (Ethnologue, SIL International); gold dots: Glottolog AES, threatened or worse (CC BY 4.0), a wider count · relief: NASA Blue Marble · tutors and recordings illustrative"
      o={fade(t, at + 0.3, at + 0.8) * (1 - fade(t, z0, z0 + 0.5))} since={t - at - 0.3} />
  </AbsoluteFill>;
};
