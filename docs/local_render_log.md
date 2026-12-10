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

### 5. Upscale and interpolation tools (Q6 steps 1–2; downloaded early, during the coin render, because they use the network and the Intel GPU, not the CPU)
- From the official GitHub releases into `C:\tools\`:
  - `rife-ncnn-vulkan-20221029-windows` (nihui/rife-ncnn-vulkan 20221029)
  - `realesrgan-ncnn-vulkan` (xinntao/Real-ESRGAN v0.2.5.0, build 20220424; v0.3.0 has no Windows build)
  - The zips are in `C:\tools\_dl`.
- Test clip: `assets/broll/O3_commons_flamecut_seg296.webm` (1920×1080, 25 fps). Frames were extracted with Blender (there is no ffmpeg). Both tools run on the Intel UHD 620 through Vulkan.
- The Real-ESRGAN test ran while the coin was rendering on the CPU.

| Tool | Test | Time |
|---|---|---|
| RIFE v4.6 (2× frames) | 6 frames at 1080p become 12 | 19.8 s in total, **about 1.7 s per output frame** (including model load) |
| Real-ESRGAN realesrgan-x4plus (photo model) | 4 frames, 720p to 4× | 980 s, **about 245 s per frame**. Too slow for batches on this GPU. |
| Real-ESRGAN realesr-animevideov3 (video model) | 1 frame, 720p to 2× | **10.4 s per frame**. Trained on animation, so check the look on real footage before use. |

- **Verdict:** RIFE is practical locally, about 40 min for a 1,000-frame clip. Real-ESRGAN x4plus is not. For upscaling, use animevideov3 at 2× after a look test, or keep fal SeedVR for the few clips that matter.

## Step 3 result
COIN-TURN master: 336/336 frames, 32 samples, 75% res (1440x810, scaled to 1920x1080 on encode), ~50 s/frame. COIN-TURN_v01.mp4 3.9 MB, COIN-TURN_v01_alpha.webm 6.0 MB.
Step 4 full-size cube stills + S2 benchmark: NOT done (usage limit reached). Small 960x540 tests only.
