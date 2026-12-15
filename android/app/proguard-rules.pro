# Clerk and Onyx ship consumer rules. Keep model names used by kotlinx.serialization.
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.**
-keepclassmembers class com.habit.tracker.dwdavis187.** {
    *** Companion;
}
-keepclasseswithmembers class com.habit.tracker.dwdavis187.** {
    kotlinx.serialization.KSerializer serializer(...);
}
