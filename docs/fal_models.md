# fal model evaluation (9 Dec 2026)

The catalogue was read live from fal's API: 1,057 active image and video endpoints. Prices are fal's list prices.

I tested 9 models on one real shot: the P1-003 thinking-changeover plate, a port control room at dawn. There were 5 image models (one prompt each). I then ran 4 image-to-video models from the Flux plate. Outputs are in `gen/test_models/`, with contact sheets `sheet_P1-003.jpg` and `vsheet.jpg`.

Test spend at list price was about $0.70 (logged in `ledger/generations.csv`). Exact billing is in fal's dashboard: the key can't read usage.

## Images (tested)
| Model | List price | Output | Time | Verdict |
|---|---|---|---|---|
| **Flux 3.1** (`blackforestlabs/flux-3.1/text-to-image`) | $0.03 / image | 2736×1536 | 11 s | **Default.** The most photographic, best composition, followed the brief (dark screens, cranes, low sun). |
| **Seedream 5.5** (`bytedance/seedream/v5.5/text-to-image`) | $0.03 | 2560×1440 | 17 s | **Second choice.** Moodier, truer scale (person small in the room), closest to the I-series feel. Good for variety. |
| Kling Image 4 (`kling/v4/text-to-image`) | $0.063 | 2720×1536 | 38 s | Clean but stock-photo; costs twice as much. |
| GPT Image 2.6 Flare (`openai/gpt-image-2.6/flare/...`) | per token | 1088×608 at medium | 7 s | Good layout, low resolution at this quality. Use it for pages and type (paper props), not plates. |
| Qwen Image 3 | $0.01 | 1024×576 | 13 s | Cluttered and low resolution. No. |

**Not tested yet, worth one try each if a shot needs it:**
- Ideogram 4.6, for rendered text such as paper pages.
- MAI-Image 2.7 and MiniMax H3 Image.
- Iris-Z text-to-RGBD ($0.14/MP). It returns a depth map with the image. Our free local depth already covers this.

**Nano Banana 3** (`google/nano-banana-3`, `/edit`, about $0.05 per call from fal's history): available, but I have **not used it**. It waits for your OK.

## Video (tested, image-to-video from the Flux plate, 5 s, no audio)
| Model | List price | Output | Time | Verdict |
|---|---|---|---|---|
| **HappyWan** (`alibaba/happy-wan/image-to-video`) | $0.025/s ($0.13 per 5 s) | 1280×720, 5 s | 3.3 min (queue) | **Default.** Most faithful to the plate, steady push, the operator types. Slow queue. |
| **Seedance 2.5 Flash** | per token (about $0.10) | 1280×718, 5 s | 1.5 min | Faithful too, a little more camera push. A good second take. |
| MiniMax H3 Max Turbo | $0.025/s | 1344×768, 5 s | 10 s | Fastest. Added the mist we asked for, but weak camera motion. Good for drafts. |
| LTX 2.5 Pro | about $0.06 per 6 s | 1280×720, 6 s | 30 s | Biggest camera move, but it invents a new face and room by the end. Not faithful. |

Other video options at a higher price:
- Kling 4 ($0.157/s)
- Flux 3 Max ($0.085/s)
- HappyWan Prime ($0.025/s, the same list price, its top tier; worth one test on the hero clip)

## Finishing tools (cheap, use after generation)
- **RIFE interpolation** (`fal-ai/rife/video`): $0.0013/s. Use this for 2× slow motion.
- **SeedVR video upscale** (`fal-ai/seedvr/upscale/video`): about $0.001/MP. 720p to 1080p or 4K.
- **SeedVR image upscale**: $0.001/MP.
- Depth Anything v2 is on fal too, but we run it locally for free.

## Reference images (your inspo photos)
Every recommended family has an edit or reference endpoint that takes reference images:
- Flux 3.1 `edit-image`
- Seedream 5.5 `edit`
- Kling 4 `image-to-image`
- HappyWan and Seedance `reference-to-video`

`tools/gen/fal_run.py` sends them inline: write `"@file:path/to/photo.jpg"` in the job's input. No upload host is needed.
**Needed from you:** the original inspiration photos are on your PC (Desktop\Inspo). Put the ones you want to use in `refs/originals/` in the repo, or upload them here.

## Plan
- Stills: Flux 3.1, with Seedream 5.5 for a second look. About $0.03 each.
- Moving shots: HappyWan 5 s at 720p, then RIFE 2× and SeedVR upscale. About $0.15 per finished clip.
- Total for Part One's roughly 10 generated plates and 2 clips: about $0.60.
