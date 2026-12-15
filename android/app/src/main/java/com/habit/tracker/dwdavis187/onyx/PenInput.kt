package com.habit.tracker.dwdavis187.onyx

import android.view.View
import com.habit.tracker.dwdavis187.BuildConfig
import com.onyx.android.sdk.pen.RawInputCallback
import com.onyx.android.sdk.pen.TouchHelper

/**
 * Optional stylus raw-drawing hook. Handwriting is not required for the first client.
 * Finger and stylus taps use the normal view hierarchy. Raw drawing starts only when
 * [BuildConfig.ONYX_PEN_ENABLED] is true and the pen SDK can attach to the view.
 */
object PenInput {
    fun isEnabled(): Boolean = BuildConfig.ONYX_PEN_ENABLED

    fun attach(view: View, callback: RawInputCallback): TouchHelper? {
        if (!isEnabled()) return null
        return runCatching {
            TouchHelper.create(view, callback).also { helper ->
                helper.openRawDrawing()
                helper.setRawDrawingEnabled(false)
            }
        }.getOrNull()
    }

    fun setDrawingEnabled(helper: TouchHelper?, enabled: Boolean) {
        if (helper == null || !isEnabled()) return
        runCatching { helper.setRawDrawingEnabled(enabled) }
    }

    fun detach(helper: TouchHelper?) {
        if (helper == null) return
        runCatching { helper.closeRawDrawing() }
    }
}
