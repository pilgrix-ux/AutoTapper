# JAMB ACE 2027 Android app

This is a separate Android application module inside the existing AutoTapper repository. It does not replace or modify the Overdrive City `:app` module.

## Offline app

The app loads the standalone JAMB ACE v5 page through AndroidX WebViewAssetLoader. Its HTML, manifest, icon, and service worker are packaged inside the APK; no hosted web page is required. WebView DOM storage is enabled so local study progress and roadmap checkmarks persist on the device.

The original self-contained HTML is stored as nine bzip2/base64 chunks under `source/`. CI reconstructs and validates it into `src/main/assets/index.html` before building.

## Build

```bash
python3 jambace/prepare_assets.py
gradle :jambace:assembleDebug
```

The installable debug APK is produced at `jambace/build/outputs/apk/debug/jambace-debug.apk`.
