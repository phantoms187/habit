# Habit for Android

Native Kotlin client for the existing Rails API. It does not embed the React UI.

Target device: BOOX Note Air 6 C (Android 16, Kaleido 3 e-paper, about 4,096 colors). The shell uses an opaque high-contrast layout so category and state stay readable in grayscale as well as color.

## Requirements

- Gradle wrapper **9.5.1** (required to run the daemon on Android Studio's bundled JBR 25; still works on JDK 17)
- Ubuntu on WSL, with OpenJDK 17 at `/usr/lib/jvm/java-17-openjdk-amd64`
- On Windows / Android Studio: the Studio-bundled JBR (currently JDK 25) is fine — do not pin Gradle JVM to an older JDK
- Android SDK with platform 36 and build tools 36.0.0
- `minSdk` 24, required by the Clerk Android SDK
- `compileSdk` and `targetSdk` 36 (app bytecode still targets JVM 17)

Local Android builds can run from Android Studio on Windows (Studio JBR) or in WSL with OpenJDK 17. From Windows, `scripts/android-wsl.ps1` starts the WSL path. GitHub Actions still builds on Ubuntu with JDK 17.

## Product flavors

The app has two product flavors in dimension `environment`. Both keep package `com.habit.tracker.dwdavis187`.

| Flavor | Used for | Clerk key | API base |
| --- | --- | --- | --- |
| `development` | Local emulator testing | `CLERK_PUBLISHABLE_KEY_DEVELOPMENT` (`pk_test_…`) | `HABIT_API_BASE_URL_DEVELOPMENT` (default `http://10.0.2.2:3000/api/v1`) |
| `production` | Packaged Play Store upload | `CLERK_PUBLISHABLE_KEY_PRODUCTION` (`pk_live_…`) | `HABIT_API_BASE_URL_PRODUCTION` (default `https://habit-00to.onrender.com/api/v1`) |

Build types stay `debug` and `release`. Local emulator runs use **`developmentDebug`**. The Play upload artifact is the **`productionRelease`** variant (`production` flavor + `release` build type). Android Gradle Plugin does not allow a product flavor named `release`, because that name is already the release build type. Do not upload a development-flavor build.

If a flavor-specific name is unset, the older single-pair names still apply only when they match that flavor: a `pk_test_…` key or `http://…` API is development-only; a `pk_live_…` key or `https://…` API is production-only. That keeps a production key in `local.properties` from being baked into an emulator build.

`CLERK_PUBLISHABLE_KEY_RELEASE` and `HABIT_API_BASE_URL_RELEASE` are accepted aliases for the production flavor.

## Configuration

Copy `local.properties.example` to `local.properties` (gitignored).

- `CLERK_PUBLISHABLE_KEY_DEVELOPMENT` — development Clerk publishable key only. Do not put a Clerk secret key in the app.
- `HABIT_API_BASE_URL_DEVELOPMENT` — local Rails API base, including `/api/v1`. Emulator default: `http://10.0.2.2:3000/api/v1`.
- `CLERK_PUBLISHABLE_KEY_PRODUCTION` — production Clerk publishable key only.
- `HABIT_API_BASE_URL_PRODUCTION` — production Rails API base, including `/api/v1`.
- `HABIT_ONYX_PEN_ENABLED` — optional. Leave `false` unless handwriting is enabled. Screen refresh uses `onyxsdk-device`. Pen raw drawing uses `onyxsdk-pen` only when this flag is true.

The same names can be supplied as environment variables or Gradle properties. CI builds with the placeholder publishable key.

### Custom domain (production)

Habit production web lives at `https://habit.dwdavis187.dev` (Clerk Frontend API host `clerk.habit.dwdavis187.dev`). Match that setup on the **production** flavor:

| Setting | Production value |
| --- | --- |
| `CLERK_PUBLISHABLE_KEY_PRODUCTION` | Production publishable key for `clerk.habit.dwdavis187.dev` (same as web `VITE_CLERK_PUBLISHABLE_KEY`) |
| `HABIT_API_BASE_URL_PRODUCTION` | `https://habit-00to.onrender.com/api/v1` (same as web `VITE_API_BASE`) |

Alternate same API via the portfolio proxy: `https://dwdavis187.dev/api/v1`. Do not point the app at `habit-three-delta.vercel.app` or other retired hosts. Release build types keep `usesCleartextTraffic=false`; HTTPS bases need no cleartext flag. Debug build types still allow cleartext so the development flavor can call local Rails at `http://10.0.2.2:3000/api/v1`.

Package name for Clerk registration: `com.habit.tracker.dwdavis187`.

Release signing reads the gitignored `android/keystore.properties` file (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`) and uses it for the **release build type** of every flavor. Debug signing stays automatic and uses the WSL debug keystore at `~/.android/debug.keystore` when the build runs as the WSL user. The release keystore used by that properties file is `~/habit-signing/habit-release.jks` in the WSL home, outside this repository. Do not commit `keystore.properties`, `*.jks`, or passwords. If `keystore.properties` is absent, the release build type stays unsigned.

## Build, Play upload, and unit tests

Local emulator (development flavor, debug):

```bash
cd android
./gradlew :app:assembleDevelopmentDebug :app:testDevelopmentDebugUnitTest
```

Play Store package (production flavor, release build type). Use this AAB for upload. Signing requires `android/keystore.properties`.

```bash
cd android
./gradlew :app:bundlePlayRelease
# equivalent:
# ./gradlew :app:bundleProductionRelease
```

From WSL, the helper script defaults to the development emulator variant:

```bash
bash scripts/android-wsl.sh
```

From Windows, the same build starts in WSL:

```powershell
powershell -File scripts/android-wsl.ps1
```

The script sets `JAVA_HOME` to the WSL OpenJDK 17 and runs `./gradlew :app:assembleDevelopmentDebug :app:testDevelopmentDebugUnitTest` unless other Gradle tasks are passed through.

Device testing on the tablet stays manual. Emulator or phone runs skip Onyx refresh when the device service is absent.

## Manual setup still needed

These steps belong to the Clerk Dashboard, Google Cloud, and Play Console. Signing fingerprints are not generated by this scaffold.

1. Enable the Native API on the Clerk Dashboard Native applications page.
2. Register the Android package `com.habit.tracker.dwdavis187` and the signing certificate fingerprints for the debug and release keystores you actually use. Read fingerprints from those keystores; do not invent them.
3. Configure Google sign-in for the native app: Clerk Dashboard Google connection, plus Google Cloud Android and Web OAuth clients for this package and the registered signing certificates.
4. Create a Play Store developer account if you want Play distribution. Sideload remains possible without it.

After the first device sign-in, check whether the session token `azp` claim is accepted by `CLERK_AUTHORIZED_PARTIES` on the API.
