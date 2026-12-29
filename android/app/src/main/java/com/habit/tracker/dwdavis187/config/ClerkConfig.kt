package com.habit.tracker.dwdavis187.config

/**
 * Clerk keys that may ship in the app. Publishable keys only.
 * Secret keys (`sk_`) must stay on the server.
 */
object ClerkConfig {
    private const val PLACEHOLDER_SUFFIX = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

    fun isPublishableKey(value: String): Boolean {
        val key = value.trim()
        return (key.startsWith("pk_test_") || key.startsWith("pk_live_")) &&
            !key.endsWith(PLACEHOLDER_SUFFIX) &&
            key.length > "pk_test_".length
    }

    fun isSecretKey(value: String): Boolean = value.trim().startsWith("sk_")

    fun isPlaceholder(value: String): Boolean = value.trim().endsWith(PLACEHOLDER_SUFFIX)

    fun statusMessage(value: String): String {
        val key = value.trim()
        return when {
            key.isEmpty() -> "Clerk publishable key is missing. Set CLERK_PUBLISHABLE_KEY_DEVELOPMENT or CLERK_PUBLISHABLE_KEY_PRODUCTION."
            isSecretKey(key) -> "Clerk secret keys cannot be placed in the Android app."
            isPlaceholder(key) -> "Clerk publishable key is still the placeholder. Set CLERK_PUBLISHABLE_KEY_DEVELOPMENT or CLERK_PUBLISHABLE_KEY_PRODUCTION."
            !isPublishableKey(key) -> "Clerk publishable key must start with pk_test_ or pk_live_."
            else -> "Clerk publishable key is configured."
        }
    }
}
