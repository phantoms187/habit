package com.habit.tracker.dwdavis187.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.sp

/**
 * Same tokens as frontend/src/theme.js so the native shell matches the mobile web UI.
 * Display type is a serif (Fraunces fallback); body type is a sans (Nunito fallback).
 */
object HabitColors {
    val paper = Color(0xFFFCFAF6)
    val white = Color(0xFFFCFAF6)
    val cream = Color(0xFFF4EFE6)
    val parchment = Color(0xFFE8DCC8)
    val sand = Color(0xFFD9C7A5)
    val ink = Color(0xFF1A2421)
    val forest = Color(0xFF1B4332)
    val forestDeep = Color(0xFF081C15)
    val moss = Color(0xFF2D6A4F)
    val sage = Color(0xFF52B788)
    val fern = Color(0xFF95D5B2)
    val muted = Color(0xFF5C6B63)
    val bark = Color(0xFF6F4E37)
    val line = Color(0xFF1A2421)
    val danger = Color(0xFF9B4444)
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
                fontFamily = FontFamily.Serif,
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
