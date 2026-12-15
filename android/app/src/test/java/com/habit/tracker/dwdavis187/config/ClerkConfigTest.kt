package com.habit.tracker.dwdavis187.config

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ClerkConfigTest {
    @Test
    fun acceptsPublishableKeys() {
        assertTrue(ClerkConfig.isPublishableKey("pk_test_abc123"))
        assertTrue(ClerkConfig.isPublishableKey("pk_live_abc123"))
    }

    @Test
    fun rejectsSecretKeysAndPlaceholders() {
        assertTrue(ClerkConfig.isSecretKey("sk_test_not_for_apps"))
        assertFalse(ClerkConfig.isPublishableKey("sk_test_not_for_apps"))
        assertFalse(ClerkConfig.isPublishableKey("pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"))
        assertTrue(ClerkConfig.isPlaceholder("pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"))
        assertEquals(
            "Clerk secret keys cannot be placed in the Android app.",
            ClerkConfig.statusMessage("sk_live_secret"),
        )
    }
}
