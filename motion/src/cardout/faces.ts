// The Part cards' Earths in one place (match cuts, 12 Dec, docs/match_cuts_20261212.md): each card's approved face and drift span,
// so a card (CardExit) and the shot that leads into it (CardLead, in the previous composition's last frames) draw the same planet.
// Values are the cards' own, unchanged: p2a/Card, p3a/PartCard, p4/PartCard, p5/Code PartCard, p7/Card (P6 draws its own Globe).
import {EarthProps} from '../earth/Earth';
import {cardStage} from './CardExit';
import p3 from '../../../vo/P3/lines.json';

const L65 = (p3.lines as {line: string; start: number}[]).find((l) => l.line === 'L65')!.start;
const ST2 = cardStage(2, 112);

export type CardFace = {earth: EarthProps; span: number};
export const CARD_FACE: Record<number, CardFace> = {
  // Part Two: the Pacific; its sun slides to first light under the exit (sunTo/dawnTo in p2a/Card)
  2: {span: 6.3, earth: {lat: 28, lon: 112, alt: ST2.alt, pitch: ST2.pitch, heading: 78, decl: 0, sunLon: -38, dLon: 2.2, dSun: 0, grade: 0, dawn: 0, lights: 1,
    heat: 1, heatR: 1.45, shiftX: ST2.shiftX, shiftY: ST2.shiftY}},
  // Part Three: Africa from the Gulf of Guinea (span = the card's own CARD_N, the L65 start)
  3: {span: L65, earth: {lat: 3, lon: 8, heading: 90, decl: 0, dLon: 1.4, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(3, 8)}},
  // Part Four: the Sahara at dawn
  4: {span: 5.55, earth: {lat: 21, lon: -6, heading: 90, decl: -20, dLon: 1.4, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(4, -6)}},
  // Part Five: west of Gibraltar, looking along the Mediterranean
  5: {span: 5.70, earth: {lat: 33, lon: -14, heading: 82, decl: 0, dLon: 1.6, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(5, -14)}},
  // Part Seven: Africa and Europe, the disc fully risen
  7: {span: 5.0, earth: {lat: 14, lon: 6, heading: 95, decl: -20, dLon: 1.2, dSun: 0, grade: 0, lights: 1, heat: 1, heatR: 1.45, ...cardStage(7, 6)}},
};
