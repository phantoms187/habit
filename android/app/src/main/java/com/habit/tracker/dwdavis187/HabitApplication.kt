package com.habit.tracker.dwdavis187

import android.app.Application
import com.clerk.api.Clerk
import com.habit.tracker.dwdavis187.config.ClerkConfig

class HabitApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val key = BuildConfig.CLERK_PUBLISHABLE_KEY
        if (ClerkConfig.isPublishableKey(key) && !ClerkConfig.isSecretKey(key)) {
            Clerk.initialize(this, publishableKey = key)
        }
    }
}
