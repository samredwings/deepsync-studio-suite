# DeepSync Studio — Android

Native Android WebView wrapper that hosts the DeepSync Studio web UI from `app/src/main/assets/`.

## Build

```bash
cd DeepSyncStudio
./gradlew assembleDebug
```

APK output: `app/build/outputs/apk/debug/app-debug.apk`

## Structure

- `app/src/main/java/com/deepsync/studio/` — `MainActivity`, `JSInterface` (JS↔Java bridge), `NativeUtils`
- `app/src/main/assets/` — web UI (`index.html`, `css/`, `js/`)
- `app/src/main/res/` — Android resources (layout, theme, strings, icon)

Note: a placeholder `icon.png` is NOT included; drop your own at
`app/src/main/res/drawable/icon.png` before building.