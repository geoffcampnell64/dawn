# Local render log (Geoff's PC: Blender 5.3, Cycles CPU, OIDN)

## 10–11 Dec overnight

### 1. COIN-TURN test stills
- `--mode COIN-TURN --test --alpha`: 4 half-size stills, 32 samples, 1 m 39 s in total. No API errors.
- Faces upright at f073 (heads) and f145 (tails). Edge-on at f109, where the low camera shows a sliver of the underside. Fully in frame and in focus. Background transparent (alpha 0 in the corners).

### 2. COIN-TURN frame timing (1920×1080, wall time per frame; the first frame of a run includes ~25–30 s of scene setup)
| Setting | Time per frame | Rule |
|---|---|---|
| 64 samples, 100% | 2 m 41 s for one frame, including setup (about 2 m 10 s rendering) | > 45 s, so drop to 32 |
| 32 samples, 100% | 85 s (frame 2 of a 2-frame run) | > 75 s, so also 75% resolution |
| **32 samples, 75% (1440×810)** | **48 s** (frame 2) | **chosen** |

- **The master renders at 1440×810.** The script is unchanged. A wrapper (`coin_res75.py`, in the session scratchpad, not committed) adds `sc.render.resolution_percentage = 75` just after the sequence's filepath line, then runs the script as it is.
- The encode scales the frames to 1920×1080.
- Estimate for 336 frames: about 4.5 h.
