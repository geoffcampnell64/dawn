// Geoff's supplied footage (11 Dec, assets/broll/incoming_geoff_11dec; fair use per Geoff). One constant per clip: to swap a clip,
// rebuild its file with tools/edit/supplied_11dec_media.py and change the constant here. `caption` is the on-screen source line
// (what the picture is); the credit goes in the description only (docs/description_credits.md, "supplied footage").
export type Supplied = {src: string; from: number; rate: number; caption: string};

// FC15, P5-022a, L115 "Robots lay high-speed rail at thousands of kilometres a year": F16 (ETF track-laying film, East European
// high-speed line). Batch 3 re-scan (Geoff: a true rail-laying stretch): the ground-level shot (source 114.32-116.96 s) of two long
// welded rails coming down off the rail train onto the new sleepers and fastenings, logo-free, slowed 1.62x
// (tools/edit/p5_r6_media.py). Was the top-down spider-excavator shot (118.53-121.88 s, p5/sup_rail.mp4).
export const F16_RAIL: Supplied = {src: 'p5/sup_rail_r6.mp4', from: 0, rate: 1, caption: 'Long welded rails come down off the rail train onto new sleepers, high-speed line track-laying'};

// FC16, P5-022b, L115 "robotic shipyards turn out cargo ships powered by small nuclear reactors": one shot of the F17 compilation
// (source 112.50-117.16 s), a bow hull block lowered into the building dock. Replaces the Pixabay cranes-over-water shot.
export const F17_HULL: Supplied = {src: 'p5/sup_hull.mp4', from: 0, rate: 1, caption: 'A ship\'s bow block lowered into a building dock'};

// FC18, P5-024b, L117 "tanks like the ones that brew beer are producing real dairy proteins…": F18's tank hall, cropped clear of
// all printed text (hose print, wall notice, tank marking), slowed 3.1x by interpolation. Replaces the Pixabay brewery-tank still.
export const F18_TANKS: Supplied = {src: 'p5/sup_tanks.mp4', from: 0, rate: 1, caption: 'Stainless fermentation tanks in a brewery'};
