# FormCheck — בדיקת טכניקה באימון

Personal project (Ronen as a coach) — GitHub `ronosvaro-tech/form-check` (PUBLIC, needed for free GitHub Pages). Never the work org.

- Single file `index.html`: MediaPipe Pose Landmarker (tasks-vision 0.10.14 from jsdelivr, models from storage.googleapis.com), all in the browser.
- Modes: live camera (getUserMedia, needs HTTPS) and uploaded video (≤60 s).
- Exercise rubrics live in the `EX` object (checks + point costs); rep detection = hysteresis on the main joint angle in `analyze()`.
- Live: https://ronosvaro-tech.github.io/form-check/ — goes live by `git push` to `main` (GitHub Pages builds automatically, ~1 min).
- Push with the personal account: `GH_TOKEN=$(gh auth token --user ronosvaro-tech)`; don't switch the global gh account.
