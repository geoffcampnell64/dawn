# Prompt for the local Claude session (Geoff's PC, Blender 5.3.1)

Paste everything below the line into the Claude Code session on the PC, opened in the `dawn` repo folder.

---

Build and check the film's coin in Blender. Everything is in the repo; don't change the design.

1. Run `git pull`. The inputs are `tools/coin/blender_coin.py`, plus `assets/coin/height_heads.png`, `height_tails.png`, `polish_heads.png`, and the approved designs `face_heads_v2.png` and `face_tails_v2.png`.
2. Find Blender 5.3 (usually `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`). Run the check render, quoting the paths:
   `"<blender.exe>" -b -P "<repo>\tools\coin\blender_coin.py" -- --mode check`
   It writes `assets/coin/checks/check_heads.png` and `check_tails.png`. Building the mesh takes a minute or two.
3. If Blender reports an API error, fix only that line in `tools/coin/blender_coin.py` (Blender 5 renamed something). Keep every size, material and setting as it is, and say what you changed.
4. Compare each check render with its design (`face_*_v2.png`). Report:
   - **Both faces upright** in the check renders (tails is mounted upside-down on purpose: "coin alignment").
   - **Relief:** does it match the design's shapes? Is it too shallow or too deep (`RELIEF` = 0.9 mm)?
   - **Rim and edge:** clean, with no gaps between the rim and the relief field.
   - **The sphere:** mirror-polished and the brightest point.
5. Then render the hero still:
   `"<blender.exe>" -b -P "<repo>\tools\coin\blender_coin.py" -- --mode hero`
   It writes `assets/coin/checks/hero.png`.
6. Commit `assets/coin/checks/*.png` (and any one-line API fix) and push to main. Pull with `--rebase` first, because the cloud session also pushes.
7. Don't render the flip animation yet. Wait until Geoff approves the stills.
