// Geoff's supplied footage (11 Dec, assets/broll/incoming_geoff_11dec; fair use per Geoff). One constant per clip: to swap a clip,
// rebuild its file with tools/edit/supplied_11dec_media.py and change the constant here. `caption` is the on-screen source line
// (what the picture is); the credit goes in the description only (docs/description_credits.md, "supplied footage").
export type Supplied = {src: string; from: number; rate: number; caption: string};

// FC06, P4-028, L101 "holding a plasma many times hotter than the Sun's core": plasma inside a tokamak (F12). Geoff: real, not an
// animation, so no "visualisation" tag; ITER has not run plasma yet, so the caption does not name ITER.
export const F12_PLASMA: Supplied = {src: 'p4/sup_plasma.mp4', from: 0, rate: 1, caption: 'Plasma in a tokamak'};

// FC07, P4-030a, L101 "In the early twenty thirties an experimental reactor": the National Ignition Facility's target bay (F13),
// today's experiment, before the gain chart (magnetic confinement) builds on "releases more than ten times".
// 12 Dec pacing: the shot is now 89 frames (3.71 s) and the source is only 75 frames long, so the whole clip plays (from 0, was
// 0.15; frame 0 is clean) slowed to 0.84 (75 / 89 = 0.843), instead of freezing on its last frame.
export const F13_NIF: Supplied = {src: 'p4/sup_nif_s24.mp4', from: 0, rate: 1, caption: 'National Ignition Facility target bay, Livermore, California'};

// FC08, P4-031, L101 "By twenty forty the first fusion power plants are under construction": ITER, a vacuum-vessel sector lowered
// into the tokamak pit (F11, time-lapse, sped up 2.35x in the media pass).
export const F11_ITER_PIT: Supplied = {src: 'p4/sup_iter_pit_s75.mp4', from: 0, rate: 1,
  caption: 'ITER, Saint-Paul-lès-Durance, France: a vacuum-vessel sector lowered into the tokamak pit · time-lapse'};

// 14 Dec notes (P4-013t, P4-027): real photos from Wikimedia Commons (credits in docs/description_credits.md, Part Four, 14 Dec notes),
// cover-cropped and graded by tools/edit/notes1214_p4p6_media.py. `context` is the kept "today: ..." line (labels audit KEEP-CONTEXT).
// PENDING (Commons returned HTTP 429 to every download this session): until the new photos are in public/p4, these point at the old
// files, and the truck's context line is empty (the old photo is a construction tipper, not a tractor unit).
export const ETRUCK = {img: 'p4/truck_volvo_fhe.jpg', origin: '40% 62%', context: ''};   // Volvo FH Electric tractor, Matti Blume, CC BY-SA 4.0 (Commons)
export const LITHIUM = {img: 'p4/lithium_crystal.jpg', origin: '40% 50%'};   // Crystalline lithium 2, AdvancedTinkering, CC BY-SA 4.0 (Commons)
