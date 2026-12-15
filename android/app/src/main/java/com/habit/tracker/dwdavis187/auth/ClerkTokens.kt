package com.habit.tracker.dwdavis187.auth

import com.clerk.api.Clerk
import com.clerk.api.network.serialization.ClerkResult
import com.habit.tracker.dwdavis187.BuildConfig
import com.habit.tracker.dwdavis187.api.TokenProvider
import com.habit.tracker.dwdavis187.config.ClerkConfig

/** Reads the current Clerk session JWT. Tokens are not logged. */
class ClerkTokens : TokenProvider {
    override suspend fun token(): String? {
        if (!ClerkConfig.isPublishableKey(BuildConfig.CLERK_PUBLISHABLE_KEY)) return null
        return when (val result = Clerk.auth.getToken()) {
            is ClerkResult.Success -> result.value
            else -> null
        }
    }

    suspend fun signOut() {
        if (!ClerkConfig.isPublishableKey(BuildConfig.CLERK_PUBLISHABLE_KEY)) return
        Clerk.auth.signOut()
    }
}
