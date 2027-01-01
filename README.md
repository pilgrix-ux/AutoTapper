# JAMB ACE v5 — Android application

This branch packages the JAMB ACE v5 offline-friendly study and CBT app as an installable Android APK.

## Included app
- 180 original syllabus-aligned practice questions across Use of English, Mathematics, Chemistry and Physics.
- 20-question quick mock and 180-question / 120-minute full mock.
- Study notes, hints, worked explanations, mistake bank and device-local progress.
- 2027 JAMB roadmap and WAEC school-candidate registration reminders.
- Historical research status and downloadable classification worksheet.

All bundled practice questions are labelled as original practice, not verified past JAMB questions. Historical question-frequency research remains incomplete and is described in the app.

## Android implementation
- Native Android WebView shell with local bundled assets.
- Main app is portrait-oriented and works offline for bundled content.
- Study data remains in the app's local WebView storage on this device.
- Worksheet and progress exports are handled by Android and saved to Downloads / JAMB ACE.
- External syllabus and archive links open in the browser.
- The previous Overdrive City project assets remain in the repository under the existing game asset directory; they are not used as the JAMB ACE launch screen.

## Build
GitHub Actions builds a debug APK on pushes to `jamb-ace-android` and on manual dispatch.
The APK is uploaded as the `JAMB-ACE-v5-debug-apk` workflow artifact.

Debug APKs are installable by sideloading on Android. They are for testing/distribution outside Play Store signing, not a Play Store release.
