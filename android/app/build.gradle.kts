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

fun configValue(name: String, fallback: String): String {
    val fromEnv = System.getenv(name)?.trim().orEmpty()
    if (fromEnv.isNotEmpty()) return fromEnv
    val fromLocal = localProperties.getProperty(name)?.trim().orEmpty()
    if (fromLocal.isNotEmpty()) return fromLocal
    val fromGradle = (project.findProperty(name) as String?)?.trim().orEmpty()
    if (fromGradle.isNotEmpty()) return fromGradle
    return fallback
}

fun quoted(value: String): String =
    "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\""

val clerkPublishableKey = configValue(
    "CLERK_PUBLISHABLE_KEY",
    "pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
)
// Fallback for CI / unset local.properties. Prefer production HTTPS when testing
// the custom-domain cutover: https://habit-00to.onrender.com/api/v1 (web VITE_API_BASE)
// or https://dwdavis187.dev/api/v1 (portfolio proxy). Do not use habit-three-delta.
val habitApiBaseUrl = configValue(
    "HABIT_API_BASE_URL",
    "http://10.0.2.2:3000/api/v1",
)
val onyxPenEnabled = configValue("HABIT_ONYX_PEN_ENABLED", "false").equals("true", ignoreCase = true)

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

        buildConfigField("String", "CLERK_PUBLISHABLE_KEY", quoted(clerkPublishableKey))
        buildConfigField("String", "HABIT_API_BASE_URL", quoted(habitApiBaseUrl))
        buildConfigField("boolean", "ONYX_PEN_ENABLED", onyxPenEnabled.toString())
        buildConfigField("String", "TARGET_DEVICE", quoted("BOOX Note Air 6 C"))
        buildConfigField("int", "KALEIDO_COLOR_COUNT", "4096")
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
