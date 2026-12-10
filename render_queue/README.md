# Render queue (one render at a time)
- Builders never render full sequences themselves. They write a job script `render_queue/jobs/NN_<name>.sh` (NN = order) and exit.
- A job runs from the repo root with bash and must be self-contained: the remotion render (use `--concurrency 4`), then the ffmpeg audio mux, writing to renders/.
- Browser flag: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --log=error` (+ `--gl=swangle` for three.js).
- Status: `render_queue/queue.log`; logs in `render_queue/logs/`. Stop the runner with `touch render_queue/STOP`.
- Single still frames for checking are fine outside the queue (one at a time, `--scale=0.5`).
- Builders: run render_queue/cpu_gate.sh before every still/ffmpeg (waits for load < 6).
- Long renders: use tools/render_chunked.sh (resumable chunks; container reboots every ~30-40 min).
