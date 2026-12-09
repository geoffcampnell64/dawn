# Prompt for the local Claude session: the intro's two coin shots

Paste everything below the line into the Claude Code session on the PC, opened in the `dawn` repo folder.

---

Render the cold open's two coin shots in Blender 5.3. Everything is set up in `tools/coin/blender_coin.py`, in the `SHOTS` table. **Don't change the timing, angles, lenses or curves:** they're cut to the narration. Fix only Blender API errors, and say what you changed.

| Shot | Frames (24 fps) | What it is |
|---|---|---|
| `P1-004` "The flick" | 175 (7.3 s, 0.5 s handles) | low angle, 100 mm, f/2.8; the coin rises into frame spinning end over end in slow motion; heads squares up to the lens at frame 137 |
| `P1-004a` "The hang, into the sphere" | 92 (3.8 s) | a new angle, level, three-quarter from the left, 150 mm, f/2.0; the coin hangs and slows; heads faces us at frame 56, then the camera swings round to face the coin straight on, ending with the full coin face centred, upright and about 600 px across (frame 84 on); that last frame is the first circle of the burst |

1. `git pull --rebase`.
2. **Test stills first** (half size, 32 samples, three frames each):
   `"<blender.exe>" -b -P "<repo>\tools\coin\blender_coin.py" -- --mode P1-004 --test`
   `"<blender.exe>" -b -P "<repo>\tools\coin\blender_coin.py" -- --mode P1-004a --test`
   They write `assets/coin/checks/P1-004_test_f001/137/175.png` and `P1-004a_test_f001/056/092.png`. Also re-run `--mode check` (its lights were overexposed and are now fixed).
3. Check them against this list:
   - Both faces are **upright** whenever they face the lens.
   - The coin is well framed. In P1-004 it rises from the bottom toward the centre and is never cut off. In P1-004a it fills about 40% of the frame height.
   - Focus is on the coin.
   - The sunrise reflection shows on the faces.
   - Black background.
4. Commit and push the test stills, then **stop and wait** for Geoff's OK on them.
5. Once approved, time one full frame first:
   `... -- --mode P1-004 --frames 1-1`
   Then render both sequences (`--mode P1-004`, then `--mode P1-004a`) at 64 samples. Use `--samples 48` if a frame takes over about 2.5 min, and report the time per frame. Run them overnight if needed. Frames go to `renders/coin/<shot>/####.png`, which stays local.
6. Encode each to H.264 and commit the video files, not the PNG frames:
   `ffmpeg -framerate 24 -i "renders/coin/P1-004/%04d.png" -c:v libx264 -crf 14 -pix_fmt yuv420p "assets/coin/shots/P1-004_v01.mp4"`
   Do the same for P1-004a. Push to main.
