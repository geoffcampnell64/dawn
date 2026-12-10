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
