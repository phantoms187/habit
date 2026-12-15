package com.habit.tracker.dwdavis187.onyx

import android.os.Build
import android.view.View
import com.onyx.android.sdk.api.device.EpdDeviceManager
import com.onyx.android.sdk.api.device.epd.EpdController
import com.onyx.android.sdk.api.device.epd.UpdateMode

/**
 * Screen refresh hooks for BOOX e-paper, including Note Air 6 C Kaleido 3.
 * Calls are no-ops when the Onyx classes are present but the device service is missing
 * (emulator, phone). Device behavior still needs a manual check on the tablet.
 */
object EpdRefresh {
    fun isOnyxDevice(): Boolean {
        val manufacturer = Build.MANUFACTURER.orEmpty()
        val brand = Build.BRAND.orEmpty()
        return manufacturer.contains("onyx", ignoreCase = true) ||
            brand.contains("onyx", ignoreCase = true) ||
            manufacturer.contains("boox", ignoreCase = true) ||
            brand.contains("boox", ignoreCase = true)
    }

    /** Full refresh after navigation or edit-mode changes, to clear ghosting. */
    fun requestFullRefresh(view: View?) {
        if (view == null) return
        runCatching {
            EpdDeviceManager.applyGCUpdate(view)
            EpdController.invalidate(view, UpdateMode.GC)
        }
    }

    /** Partial refresh for a small change such as a checkbox. */
    fun requestPartialRefresh(view: View?) {
        if (view == null) return
        runCatching {
            EpdController.invalidate(view, UpdateMode.GU)
        }
    }

    fun requestRegionRefresh(view: View?, left: Int, top: Int, right: Int, bottom: Int) {
        if (view == null) return
        runCatching {
            EpdController.invalidate(view, left, top, right, bottom, UpdateMode.DU)
        }
    }
}
