# P3 virtual cell (L71, Review 5 N35) and its reuse in the trial beat (N36)

**Brief (Geoff):** tissue left, a VIRTUAL cell right. Volumetric, CT/light-sheet/cryo-ET-like, digital, unique in the film. Not a
cartoon cell, not the network motif.

**Design**
- **What it is:** one human heart-muscle cell (cardiomyocyte), the same cell type as the real culture on the left, so the right half
  reads as "that cell, as data". Real proportions (rod ~90 x 20 x 14 µm, two central nuclei, myofibrils with 2 µm sarcomeres in a
  lattice, rows of mitochondria between them, a few lipid droplets, stepped ends like intercalated discs). Illustrative geometry.
- **How it looks:** a segmented volume, not a drawing. Built once in code (`motion/src/p3a/vcell.ts`): a 400 x 120 x 36 voxel label
  grid (0.25 µm in-plane, 0.5 µm z: anisotropic, like a microscope z-stack). Drawn as slice-based volume rendering: 36 translucent
  false-colour slices composited back to front under an orthographic camera (2.5D canvas, CPU-safe, no WebGL).
- **The scan plane:** an opaque grey "tomogram" slice (dense = dark on noisy grey, like cryo-ET) with the segmentation contours drawn
  in each organelle's colour. It sweeps up through the stack as the cell is reconstructed ("with a predictive virtual cell"), then
  keeps probing slowly up and down. Slices above the plane are dimmed so the cross-section reads. A slice counter ticks top-right.
- **False colour (machine = cool):** membrane pale cyan, nuclei violet, mitochondria mint, myofibrils steel blue with bright Z-lines,
  lipid droplets lime. Organelles get direct leader labels (no legend).
- **The drug:** small ring molecules (pink ink) drift in from outside to one patch of membrane; the predicted effect then spreads as
  a sphere through the volume, recolouring mitochondria and myofibrils pink ("its predicted effect, before anyone makes the drug").
- **Distinct from the brain atlas (N38):** the cell is translucent, glowing, grey-tomogram + false colour on near-black, one object;
  the brain is opaque flat-coloured atlas plates in an exploded stack with a laser plane and counters.
- **Reuse (N36):** the same volume, small, is the "virtual cell" test bench in the trial beat: each candidate is run on it; the ones it
  flags turn the cell pink and are set aside before the "first patient dosed" line.
- **Cost:** volume build ~0.5 s once per render tab; per frame 36-72 drawImage calls.
