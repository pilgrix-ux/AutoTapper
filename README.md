# Overdrive City — Android app

This repository packages the supplied Overdrive City game as an Android application.

## Project layout

- `app/src/main/java/com/pilgrix/overdrivecity/MainActivity.java` — Android WebView launcher.
- `app/src/main/assets/game/index.html` — Game UI shell.
- `app/src/main/assets/game/css/game.css` — Extracted styles.
- `app/src/main/assets/game/js/game.js` — Original game engine with its two embedded GLB payloads moved to external asset URLs.
- `app/src/main/assets/game/models/` — Required 3D model files.

## Build

The GitHub Actions workflow builds a debug APK on pushes to `main` and on manual dispatch.

The two original GLB model files must be present at `app/src/main/assets/game/models/runner.glb` and `app/src/main/assets/game/models/peugeot.glb` before the game is playable. Their source metadata and CC BY 4.0 credits are in [ASSET_CREDITS.md](ASSET_CREDITS.md).
