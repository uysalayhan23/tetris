# Android build

This native Android shell loads `app/src/main/assets/index.html` and its
bundled JavaScript/CSS. No Internet permission, network service, advertising,
analytics or login is required.

Use Android Studio with JDK 17 and Android SDK 35. Open the repository root,
sync Gradle, and run `app` on an Android 8.0+ device. Android Gradle Plugin
8.7.3, Kotlin 2.0.21, and Java 17 are specified in the Gradle files.

The command-line build, once a trusted Gradle 8.9 or wrapper is installed:

```sh
gradle :app:assembleDebug
```

Expected output: `app/build/outputs/apk/debug/app-debug.apk`.

There is no checked-in Gradle wrapper JAR. No Android build can be claimed as
passing until it actually runs in a configured Android environment.

The app offers an Android JavaScript bridge:

- `AndroidGame.exportBackup(jsonString)` presents a SAF create-document picker.
- `<input type="file" accept="application/json">` presents a SAF open-document picker.

Before distribution, verify both backup paths, offline cold launch, Android
back handling, low-memory recovery, game rendering and signing on real devices.

## QA-22 acceptance gates (Android, not yet run)

Before treating an Android build as accepted, capture the source SHA/tree, JDK
17 version, Gradle 8.9 version, SDK 35 platform/build tools availability, and
actual device/emulator WebView version. Use trusted SDK/Gradle distributions;
missing tools or network/DNS access are BLOCKED, never a successful build.
Run `gradle --version` and `gradle :app:assembleDebug` in that environment only
when APK building is explicitly authorized. Capture the Gradle exit code and
artifact SHA256; inspect the merged manifest for unexpected network permission.
A successful build is not device acceptance.

On a supported Android device (including API 26 and API 35 coverage when
available), check offline cold launch, rotation/configuration and background/
foreground during Tetris, Word Rain and an active SRS review; verify the first
resumed frame excludes hidden time. Test Android Back from win, loss, reward
save warning and Moon Temple; verify one reward and unchanged independent
learning data. Check real SAF create/open cancellation, backgrounding with
picker open, provider failure/partial output warning, process recreation, local
TTS and TalkBack focus/announcements. Measure fixed primary controls on short
320px and larger displays. Preserve actual logs and screenshots; unavailable
physical checks remain NOT_RUN. Chromium and Android API JVM test doubles are
separate evidence, not substitutes for SDK, emulator or device acceptance.
