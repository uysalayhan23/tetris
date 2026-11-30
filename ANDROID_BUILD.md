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
