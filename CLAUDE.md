# FormCheck — בדיקת טכניקה באימון

Personal project (Ronen as a coach) — GitHub `ronosvaro-tech/form-check` (PUBLIC, needed for free GitHub Pages). Never the work org.

- `index.html` = **voice coach** (Ronen's main ask, 14.12.2026): one start button, no options, no text. Auto-detects the exercise (`detectEx`), speaks Hebrew corrections live (`LIVE` table, directional via facing direction), counts reps aloud, set summary after 6.5 s rest. Double-tap switches camera. Uses the "full" pose model.
- `analyze.html` = detailed analysis (live or uploaded video ≤60 s): scores, report, graded video download.
- `core.js` = shared: landmark map, `EX` rubrics (checks with `say` = short spoken cue, `cue` = written), `analyze()` rep detection (hysteresis on main joint angle).
- MediaPipe Pose Landmarker (tasks-vision 0.10.14 from jsdelivr, models from storage.googleapis.com), all in the browser. Camera needs HTTPS; core.js import needs http(s), not file://.
- Voice = browser speechSynthesis he-IL (fallback: on-screen caption if no Hebrew voice). Later idea: Ronen's own recorded voice.
- Live: https://ronosvaro-tech.github.io/form-check/ — goes live by `git push` to `main` (GitHub Pages builds automatically, ~1 min).
- Push with the personal account: `GH_TOKEN=$(gh auth token --user ronosvaro-tech)`; don't switch the global gh account.
