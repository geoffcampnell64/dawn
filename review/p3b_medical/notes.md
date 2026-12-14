# P3B medical imaging: HeartStroke (L81) and Body (L87), 14 Dec

Geoff's note: the angiogram, head CT and dot body were "false renderings". Both shots now use real or anatomically exact imaging. The labels, numbers, beats and cuts are unchanged.

## 1. HeartStroke, L81: "Heart disease and stroke are the biggest killers ... high blood pressure"
Timing is unchanged (live 159.65–169.11 s, frames 3831–4058). "Stroke" still lands on its word, the counts on "biggest", "16 million a year together" on "sixteen", the blood-pressure line on "high", and the cut to Meds at L81_CUT.

| Panel | Image | Licence | What it shows |
|---|---|---|---|
| Heart | "Coronary angiography of a STEMI patient, showing partial occlusion of left circumflex coronary artery". Todt, Maret, Alfredsson, Janzon, Engvall, Swahn 2012, *BMC Cardiovascular Disorders* 12:9. https://commons.wikimedia.org/wiki/File:Coronary_angiography_of_a_STEMI_patient,_showing_partial_occlusion_of_left_circumflex_coronary_artery.jpg | CC BY 2.0 (checked on the file page) | A real angiogram taken during a heart attack. The left circumflex artery is cut off. |
| Stroke | "CT Brain MCA Infarct", Lucien Monfils (the version edited for the Anatomist app). https://commons.wikimedia.org/wiki/File:CT_Brain_MCA_Infarct.jpg | CC BY-SA 4.0 (checked) | A real axial head CT with a large right MCA infarct (dark territory) and midline shift. |

Treatment:
- **Heart:** the journal's red arrow and asterisk are painted out with an inpaint. The image is cropped to the 4:3 panel and graded grey with a breath of cool, a soft vignette and crushed blacks.
- **Stroke:** the whole head sits on the CT's own black, set right of centre so the label sits in the black beside the infarct. The source's grey frame line is trimmed.
- **Motion:** a slow push, 6% over the shot, anchored on each lesion.
- **Marks:** a thin ember ring finds the occlusion ("a blocked heart artery", as before). On "stroke" a thin ember ellipse outlines the infarct, with a leader to "brain starved of blood". No dotted lines or hatching.
- **Source line:** "Real patient images, credits in the description". Names and licences are in docs/description_credits.md, not on screen.
- **Layout:** the counts and total sit at the y set by main's 14 Dec QA (782 / 818), so nothing important is below about 880.

Caveats:
- The angiogram source is only 470 × 446 px and is shown about 1.7× up. It reads as soft, which is normal for fluoroscopy, but it is not crisp.
- The stroke CT file is 2000 px, but it looks like an upscale of a smaller scan (the noise is blotchy).

Both are acceptable at 1080p. Better originals would need a non-Commons source.

## 2. Body, L87: "... starting with eye disease, and whole-body rejuvenation trials follow in the mid-2030s"
The beats are the same:
- the real NEI fundus photo and the "first human trial, 2026" labels;
- on "eye", the photo now shrinks and flies into the body's eye, a hand-over between the two;
- the eye lights with "eye: first";
- on "whole-body", the reset runs out from that eye;
- "whole body: cells reset younger" appears;
- the rail is unchanged: measured solid, 2026 eye trial, dashed forecast, whole-body trials in the mid-2030s, SIMULATION tag.

The wave is a geodesic distance from one eye through the body's silhouette, so it runs down the neck, arms and legs instead of jumping gaps. As it passes, the image changes:
- **aged:** dim, warm-grey, thinner bone, flatter contrast;
- **young:** clean, cool-white, dense bone;
- **front:** a thin cool glow rides the tissue.

It brightens rather than darkens, so it reads as renewal, not as disease spreading.

| Option | Source | Verdict |
|---|---|---|
| (a) real whole-body image | Lodox whole-body radiograph of a trauma patient (Evangelopoulos et al. 2009, *J Trauma Manag Outcomes*, CC BY 2.0, Commons "Whole body radiograph in trauma.jpg") | Real, but it is a trauma scan. Both femurs are fractured, and there are ECG leads, metal on the hip and cut-off hands. Wrong message for "rejuvenation". |
| **(b) Blender: BodyParts3D anatomy as a projection radiograph** | BodyParts3D (DBCLS, CC BY-SA 2.1 JP), the whole adult male anatomy segmented from real imaging, via the simplified meshes of the "human-body" atlas (A. Parrón, CC BY-SA 4.0). Rendered in Blender (Cycles, CPU, under 1 min): thickness passes per tissue, composited as a radiograph with soft tissue, air in the lungs, bone and cartilage. | **Winner.** Anatomically exact head to toe, clean, on true black. It reads at once as medical imaging. The aged-to-young change is bone density and contrast, which is the measurable sign of ageing on a scan (DXA bone density falls with age). |
| (c) my idea: a coronal MRI-like section of the same anatomy | The same meshes cut by coronal planes (through the eyes for the head, mid-trunk, the calves). T1 grey levels: fat bright, muscle dark, cortex black with bright marrow, lungs black. MRI texture, coil bias and Rician noise. Aged = thinner muscle (sarcopenia), more noise. | Striking and very "scanner", but the flat fills look synthetic up close, and it is busier and harder to read at this size. |

Why (b): it is the most accurate human form, has the cleanest silhouette, and the reset is motivated by something real (denser bone, crisper image). It also sits best in the look: true black, restrained, one cool accent. (b) is the default in P3B.

## Code
- `motion/src/p3b/Medical.tsx`, new:
  - `HeartStrokeReal`;
  - `BodyReal` (options a/b/c);
  - `WaveBody`, a canvas renderer for aged/young plus the wave map;
  - `MedFlags` context.
- `motion/src/p3b/P3B.tsx`: two new props, `heart` ('real' | 'old', default 'real') and `body` ('b' | 'a' | 'c' | 'old', default 'b'). The old shots are still reachable, e.g. `--props='{"heart":"old","body":"old"}'`.
- `tools/edit/p3b_body_blender.py`: thickness passes and coronal cuts from the BodyParts3D GLBs. Run niced, under 1 minute.
- `tools/edit/p3b_medical_media.py ROOT [heart stroke body_a body_b body_c]` writes the media to `motion/public/p3b/med/`, positions included, in meta.json.
- **Originals:**
  - the images: `assets/stills/medical/`;
  - the decoded meshes, with licence and provenance: `assets/stills/medical/bodyparts3d/`;
  - the Blender outputs: `assets/stills/medical/body_bp3d/`.
- **The diff:** `p3b_medical.diff` passes `git apply --check` against main's current P3B.tsx, which already has the 14 Dec L88 / ForecastTag changes. With main's tree plus the patch, `tsc --noEmit` is clean.
- **Credits:** added to `docs/description_credits.md` (angiogram, CT, NEI fundus, BodyParts3D). Option (a)'s credit is not added because it is not used.

## Needs Geoff's call
1. **Body (b) is a rendered radiograph of real anatomy, not one patient's scan.** It is labelled on screen as "rendered from BodyParts3D anatomy (DBCLS)". Is that OK under "measured or real things stay real"? The only real whole-body image we could get was a trauma radiograph, option (a).
2. **Aged = warm-grey, young = cool-white.** The film's axis has warm for human and cool for machine. This keeps the old shot's choice (young = the cool forecast colour of the rail). We can flip it or neutralise it.
3. **The heart image is small** (470 px). Other candidates were checked and downloaded to `assets/stills/medical/`: "High degree stenosis in proximal LAD" (CC BY-SA 3.0, 512 px, clean but harder to read) and "Angiography coronary stenosis 01" (CC BY 2.0, 716 px, has burned-in arrows, sternal wires and a valve). A real cine of the same STEMI exists, the paper's video S1 (CC BY 2.0, 512 px, 4.8 s). We could not fetch it because of the rate limit, but it could replace the still: contrast flowing and stopping at the occlusion.
4. **Wikimedia throttled us hard**, with 429 errors on upload.wikimedia.org for over an hour. Flickr was also rate-limited. Better stroke candidates were not fetched: StrokeMCA.png by James Heilman (CC BY-SA 3.0) and the Hellerhoff "Dense media sign" CT (CC BY-SA 3.0, 1752 px). Worth a retry later if the CT's softness bothers him.

## Files
- **Heart/stroke:** `heartstroke_BEFORE_AFTER.mp4` (v09 left, new right, VO from v09), `heartstroke_still_heart_angiogram.png`, `heartstroke_still_stroke_ct.png` (1920 × 1080)
- **Body options:** `body_options/body_option_{a,b,c}_*.mp4` (one preview per approach, with VO) and `body_options/body_options_sheet.jpg` (the old shot plus a/b/c at 4 beats)
- **Body final:** `body_BEFORE_AFTER.mp4` (v09 dots vs option b, with VO) and `body_still_option_b_end.png`
- **Code:** `p3b_medical.diff`
