import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

val localProperties = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) {
        file.inputStream().use { load(it) }
    }
}

fun configLookup(name: String): String {
    val fromEnv = System.getenv(name)?.trim().orEmpty()
    if (fromEnv.isNotEmpty()) return fromEnv
    val fromLocal = localProperties.getProperty(name)?.trim().orEmpty()
    if (fromLocal.isNotEmpty()) return fromLocal
    val fromGradle = (project.findProperty(name) as String?)?.trim().orEmpty()
    if (fromGradle.isNotEmpty()) return fromGradle
    return ""
}

fun firstConfig(vararg names: String): String {
    for (name in names) {
        val value = configLookup(name)
        if (value.isNotEmpty()) return value
    }
    return ""
}

fun quoted(value: String): String =
    "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\""

val clerkPlaceholder = "pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
val developmentApiDefault = "http://10.0.2.2:3000/api/v1"
val releaseApiDefault = "https://habit-00to.onrender.com/api/v1"

val legacyClerkKey = firstConfig("CLERK_PUBLISHABLE_KEY")
val legacyApiBaseUrl = firstConfig("HABIT_API_BASE_URL")

// Development flavor: development Clerk instance + local emulator API.
// Legacy CLERK_PUBLISHABLE_KEY is used only when it is a pk_test_ key, so a
// production key left in local.properties cannot be baked into emulator builds.
val developmentClerkKey = firstConfig("CLERK_PUBLISHABLE_KEY_DEVELOPMENT").ifEmpty {
    if (legacyClerkKey.startsWith("pk_test_")) legacyClerkKey else clerkPlaceholder
}
val developmentApiBaseUrl = firstConfig("HABIT_API_BASE_URL_DEVELOPMENT").ifEmpty {
    if (legacyApiBaseUrl.startsWith("http://")) legacyApiBaseUrl else developmentApiDefault
}

// Production flavor: production Clerk instance + production API. Used for Play upload.
// AGP rejects a product flavor named "release" because that is already a build type.
val productionClerkKey = firstConfig(
    "CLERK_PUBLISHABLE_KEY_PRODUCTION",
    "CLERK_PUBLISHABLE_KEY_RELEASE",
).ifEmpty {
    if (legacyClerkKey.startsWith("pk_live_")) legacyClerkKey else clerkPlaceholder
}
val productionApiBaseUrl = firstConfig(
    "HABIT_API_BASE_URL_PRODUCTION",
    "HABIT_API_BASE_URL_RELEASE",
).ifEmpty {
    if (legacyApiBaseUrl.startsWith("https://")) legacyApiBaseUrl else releaseApiDefault
}

val onyxPenEnabled = firstConfig("HABIT_ONYX_PEN_ENABLED").ifEmpty { "false" }
    .equals("true", ignoreCase = true)

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties()
val hasReleaseKeystore = keystorePropertiesFile.exists()
if (hasReleaseKeystore) {
    keystorePropertiesFile.inputStream().use { keystoreProperties.load(it) }
}

android {
    namespace = "com.habit.tracker.dwdavis187"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.habit.tracker.dwdavis187"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "0.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField("boolean", "ONYX_PEN_ENABLED", onyxPenEnabled.toString())
        buildConfigField("String", "TARGET_DEVICE", quoted("BOOX Note Air 6 C"))
        buildConfigField("int", "KALEIDO_COLOR_COUNT", "4096")
    }

    flavorDimensions += "environment"
    productFlavors {
        create("development") {
            dimension = "environment"
            buildConfigField("String", "CLERK_PUBLISHABLE_KEY", quoted(developmentClerkKey))
            buildConfigField("String", "HABIT_API_BASE_URL", quoted(developmentApiBaseUrl))
        }
        create("production") {
            dimension = "environment"
            buildConfigField("String", "CLERK_PUBLISHABLE_KEY", quoted(productionClerkKey))
            buildConfigField("String", "HABIT_API_BASE_URL", quoted(productionApiBaseUrl))
        }
    }

    signingConfigs {
        create("release") {
            val storePath = keystoreProperties.getProperty("storeFile")?.trim().orEmpty()
            if (storePath.isNotEmpty()) {
                storeFile = file(storePath)
            }
            storePassword = keystoreProperties.getProperty("storePassword")
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            if (hasReleaseKeystore) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = true
    }

    kotlin {
        compilerOptions {
            jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    testOptions {
        unitTests.isReturnDefaultValues = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
        jniLibs {
            pickFirsts += listOf(
                "**/libc++_shared.so",
                "**/libmmkv.so",
            )
        }
    }
}

// Play upload: production product flavor + release build type.
tasks.register("bundlePlayRelease") {
    group = "build"
    description = "Build the signed (when keystore.properties is present) Play Store AAB for the production flavor."
    dependsOn("bundleProductionRelease")
}
tasks.register("assemblePlayRelease") {
    group = "build"
    description = "Assemble the production-flavor release APK used for Play-style packaging checks."
    dependsOn("assembleProductionRelease")
}
tasks.register("assembleEmulatorDebug") {
    group = "build"
    description = "Assemble the development-flavor debug APK for local emulator testing."
    dependsOn("assembleDevelopmentDebug")
}

dependencies {
    implementation("com.clerk:clerk-android-api:1.5.1")
    implementation("com.onyx.android.sdk:onyxsdk-device:1.3.7")
    // Pen SDK is optional. Hooks compile against it; raw drawing stays off unless HABIT_ONYX_PEN_ENABLED=true.
    implementation("com.onyx.android.sdk:onyxsdk-pen:1.5.9")

    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.9.2")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.9.2")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.9.2")

    implementation(platform("androidx.compose:compose-bom:2026.06.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-core")
    implementation("androidx.compose.foundation:foundation")

    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.11.0")
    implementation("com.squareup.okhttp3:okhttp:5.4.0")
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")

    debugImplementation("androidx.compose.ui:ui-tooling")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")
}
