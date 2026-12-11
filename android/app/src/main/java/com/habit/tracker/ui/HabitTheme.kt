package com.habit.tracker.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.sp

/** Opaque, high-contrast palette. Color stays a secondary cue on Kaleido 3. */
object HabitColors {
    val paper = Color(0xFFFCFAF6)
    val ink = Color(0xFF1A2421)
    val forest = Color(0xFF1B4332)
    val muted = Color(0xFF3D4A44)
    val line = Color(0xFF1A2421)
    val danger = Color(0xFF3A1018)
}

private val scheme = lightColorScheme(
    primary = HabitColors.forest,
    onPrimary = HabitColors.paper,
    background = HabitColors.paper,
    onBackground = HabitColors.ink,
    surface = HabitColors.paper,
    onSurface = HabitColors.ink,
    error = HabitColors.danger,
    onError = HabitColors.paper,
)

@Composable
fun HabitTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = scheme,
        typography = MaterialTheme.typography.copy(
            bodyLarge = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontSize = 18.sp,
                lineHeight = 24.sp,
                color = HabitColors.ink,
            ),
            bodyMedium = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontSize = 16.sp,
                lineHeight = 22.sp,
                color = HabitColors.ink,
            ),
            titleLarge = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontSize = 28.sp,
                lineHeight = 34.sp,
                color = HabitColors.ink,
            ),
            labelLarge = TextStyle(
                fontFamily = FontFamily.SansSerif,
                fontSize = 16.sp,
                color = HabitColors.ink,
            ),
        ),
        content = content,
    )
}
