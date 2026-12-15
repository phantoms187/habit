package com.habit.tracker.domain

import androidx.compose.ui.graphics.Color

/**
 * Shared Habit category presets + pastel fills used by agenda items and tasks.
 * Keep frontend/src/utils/categories.js in sync with these values.
 */
object HabitCategories {
    val PRESETS = listOf("work", "dogs", "music", "health", "growth")

    const val DEFAULT_CUSTOM_HEX = "#D6D6D6"

    private val FILLS = mapOf(
        "work" to Color(0xFFEEC4D6),
        "dogs" to Color(0xFF6BE0DB),
        "music" to Color(0xFFF0C080),
        "health" to Color(0xFFF0E4A8),
        "growth" to Color(0xFFB8DCB0),
    )

    private val DEEP_FILLS = mapOf(
        "work" to Color(0xFFD992B0),
        "dogs" to Color(0xFF6BE0DB),
        "music" to Color(0xFFEBA85F),
        "health" to Color(0xFFD4C86A),
        "growth" to Color(0xFF8FC48A),
    )

    private val FALLBACK_FILL = Color(0xFFDECDB8)
    private val FALLBACK_DEEP = Color(0xFFC4B090)
    private val DEFAULT_CUSTOM = Color(0xFFD6D6D6)

    fun isPreset(name: String?): Boolean = name != null && PRESETS.contains(name)

    fun parseHex(hex: String?): Color? {
        val value = hex?.trim().orEmpty()
        if (!value.matches(Regex("^#[0-9A-Fa-f]{6}$"))) return null
        val rgb = value.substring(1).toLong(16)
        return Color(0xFF000000 or rgb)
    }

    /** Chip / tag fill — custom hex wins, else preset pastel, else sand fallback. */
    fun fill(name: String?, customColor: String?): Color {
        parseHex(customColor)?.let { return it }
        if (name.isNullOrBlank()) return FALLBACK_FILL
        return FILLS[name] ?: if (isPreset(name)) FALLBACK_FILL else DEFAULT_CUSTOM
    }

    fun deepFill(name: String?, customColor: String?): Color {
        parseHex(customColor)?.let { return it }
        if (name.isNullOrBlank()) return FALLBACK_DEEP
        return DEEP_FILLS[name] ?: if (isPreset(name)) FALLBACK_DEEP else DEFAULT_CUSTOM
    }

    /**
     * Prefer explicit hex (custom tags + Google classic palette); else custom default
     * for non-presets; empty string means use the preset pastel map.
     */
    fun entryTintHex(category: String?, categoryColor: String?): String? {
        if (!categoryColor.isNullOrBlank()) return categoryColor
        if (category.isNullOrBlank()) return null
        if (!isPreset(category)) return DEFAULT_CUSTOM_HEX
        return null
    }
}
