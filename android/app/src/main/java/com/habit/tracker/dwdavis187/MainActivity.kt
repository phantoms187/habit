package com.habit.tracker.dwdavis187

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.platform.LocalView
import com.habit.tracker.dwdavis187.onyx.EpdRefresh
import com.habit.tracker.dwdavis187.ui.HabitApp
import com.habit.tracker.dwdavis187.ui.HabitTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        overridePendingTransition(0, 0)
        setContent {
            HabitTheme {
                val view = LocalView.current
                DisposableEffect(view) {
                    view.post { EpdRefresh.requestFullRefresh(view) }
                    onDispose { }
                }
                HabitApp()
            }
        }
    }

    override fun finish() {
        super.finish()
        overridePendingTransition(0, 0)
    }
}
