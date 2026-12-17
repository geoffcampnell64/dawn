# Astra timing audit, V11 (17 Dec)
Tool: tools/qa/astra_sync_audit.py (4,023 Astra sound onsets against 5,866 picture events on the V11 picture), plus frame checks.
1. No Part is shifted. Offsets between each sound and its nearest picture event, in one-frame bins, peak at -21 / +21 ms (within one
   frame) in every Part, 6-10x the background rate. A placement error would peak elsewhere. A smaller bump at +62 ms: some sounds lead
   the picture by ~1.5 frames (anticipation, not lag).
2. Per-sound misses cannot be judged automatically: small dots and line tips barely change a frame at analysis size, so the detector
   misses most real events (median shot: 78% of sounds have no detected event, including shots that are visibly right).
3. Frame checks on three flagged shots (4-16 power lines to the Sun, 2-31 Oak Ridge, 3-01 maths): every sampled sound lands on a visible
   change. 2-31 is real footage, which Astra scored from the old brief; the V11 mix already mutes all designed sound under footage.
Conclusion: no timing errors found that justify regenerating. The remaining check is by ear: note any shot ID where a sound feels off.
