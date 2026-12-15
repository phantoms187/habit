package com.habit.tracker.domain

import androidx.compose.ui.graphics.Color
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class HabitCategoriesTest {
    @Test
    fun exposesAgendaPresetSet() {
        assertEquals(listOf("work", "dogs", "music", "health", "growth"), HabitCategories.PRESETS)
        assertTrue(HabitCategories.isPreset("dogs"))
        assertFalse(HabitCategories.isPreset("errands"))
    }

    @Test
    fun usesLockedPastelFills() {
        assertEquals(Color(0xFFEEC4D6), HabitCategories.fill("work", null))
        assertEquals(Color(0xFF6BE0DB), HabitCategories.fill("dogs", null))
        assertEquals(Color(0xFFEBA85F), HabitCategories.deepFill("music", null))
    }

    @Test
    fun prefersCustomHex() {
        assertEquals(Color(0xFF112233), HabitCategories.fill("work", "#112233"))
        assertEquals("#ABCDEF", HabitCategories.entryTintHex("work", "#ABCDEF"))
        assertEquals(HabitCategories.DEFAULT_CUSTOM_HEX, HabitCategories.entryTintHex("errands", null))
        assertNull(HabitCategories.entryTintHex("health", null))
    }
}
