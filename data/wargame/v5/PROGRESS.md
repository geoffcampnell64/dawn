DATA READY (10 Dec): film data = v5 Pact run 4316 via code/film_export.py -> data/wargame_medoid_quarterly.csv (to 2045Q4), wargame_labour_by_year.csv, wargame_bands_quarterly.csv (new: s10/s50/s90 of 1,782 Pact went-well runs); `node motion/scripts/build-data.mjs` -> wg4.json (to 2040.75, same keys), labour.json, p6/p7 climate.json sim, p3b averted.json. v4 kept as *_v4.csv/json.

# v5 progress notes (resume from here after a reboot)

Plan: code/ = v4 code copied and changed; outputs in data/ (per-arm parts, resumable); docs/wargame_review/V5_RESULTS.md at the end.
Do not touch v4 (must still verify: `cd ../v4/code && python verify.py`).

## Log
- [x] read v4 code + reviews; copied v4/code -> v5/code (original_results dropped)
- [x] extracted v4 medoid (run 34) series -> reference/v4_medoid_run34_series.csv (build-out target + robot calibration)
- [ ] model.py v5 changes
- Coordinator (Geoff): headline misuse option = B (>=1M deaths or $10T bad; 10k-1M fell short; <10k not counted); A,C,D as sensitivity rows.
  Labour = option B. V5_RESULTS.md needs a "What changed v4 -> v5 and why" section and a COMPLETE film-line table (old wording, new wording, reason).
- [x] params.py v5 blocks added (JUDGE_END, BUILD_RECENTRE, CARD_WAR_CONSEQUENCES, DIVIDEND_IN_TEST4, MORATORIUM_SAFETY, misuse magnitudes, SAI, LABOUR, SOLAR_FRAC, PACT_DIVIDEND_START)
- Coordinator: suggested wording must follow film writing guide: sentences <=35 words; <=2 numbers/sentence; each number once; numbers as spoken words; no aphorisms; no "not X but Y"; end each line on a fact; minimal changes (only words the new number forces).
- [x] model.py v5 edits done (hash per-run streams, horizon 2045, card wars, misuse sizes+war link, moratorium safety, SAI, dividend once)
- [ ] calibrate_build.py running (scale for median Pact tau 2040Q4 = 2037.745)
- [x] build scale calibrated on ACT: 1.0468 (median ACT tau 2040Q4 = 2037.745); alt "spine on calendar" scale 1.3551 (sensitivity)
- [x] classes.py, labour.py (v4 medoid check reproduces 123 cubes v4conv, 18.3M/757M robots), outcomes.py, export.py (chunked, resumable)
- [x] .gitignore: added /data/wargame/v5/data/**/*.gz etc.
- [x] FULL EXPORT (done 10k x 12 arms, ~3 min): `cd code && nice -n 10 python export.py` (skips finished chunks; writes data/outcomes.csv.gz at end)
- [x] results_v5.py -> data/classes.csv, film_numbers.csv, medoids.csv, labour_summary.csv, aggregates.json
- [x] sensitivity_v5.py -> data/sensitivity.csv, stability.csv (seed 777, n 2000)
- [x] verify.py, README.md, docs/wargame_review/V5_RESULTS.md
- [x] verify.py: ALL IDENTICAL (12 arms + single-run medoid reproduction, ~1 min); v4 verify still IDENTICAL
- [x] tables.py -> reference/*.csv (tests.csv text updated for v5); stale v4 scripts removed from v5/code
- Build decomposition (went-well medians, 2040): v4-rules ACT 15.2 TW/2,177x -> +recentring ACT 16.1/2,913x -> Pact 17.3/4,469x
- [x] README.md, docs/wargame_review/V5_RESULTS.md (final verify ALL IDENTICAL)
- [x] tables drafted at /tmp/claude-0/s/986688174226/scratchpad/tables.md (regenerable from data/*.csv)
- DONE. Not committed (parent commits). Open: build-out calibration arm (ACT vs Pact), judging window for film odds, test-7 dividend-weight knife-edge.
