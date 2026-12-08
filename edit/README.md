# Edit

- `dawn_v01.kdenlive`: the first edit, an animatic of the whole film. Open it in Kdenlive (File → Open). V1 holds all 262 shots in order at their planned lengths (48.5 min); 24 show their latest render, the rest are slates (shot ID, line, description, length). Guides mark each Part. V2 is empty for overlays; A1/A2 are empty for the voiceover and music.
- `slates/`: one image per shot, named by shot ID. To swap in a real shot later, replace the clip on V1 (or rebuild).
- Rebuild from the shot list: `python3 -I tools/edit/build_kdenlive.py .` (needs Pillow). It copies the structure of `template.kdenlive`, which was saved by Kdenlive 26.08.
- Proxies are switched on in the project settings; the slates are stills, so nothing needs proxying yet.
