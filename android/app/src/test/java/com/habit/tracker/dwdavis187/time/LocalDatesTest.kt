package com.habit.tracker.dwdavis187.time

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LocalDatesTest {
    @Test
    fun validatesIsoDates() {
        assertTrue(LocalDates.isLocalIsoDate("2026-12-10"))
        assertFalse(LocalDates.isLocalIsoDate("2026/12/10"))
    }

    @Test
    fun weeksStartOnSunday() {
        // 2026-12-10 is a Thursday.
        assertEquals("2026-12-06", LocalDates.startOfWeekSunday("2026-12-10"))
        assertEquals(
            listOf(
                "2026-12-06",
                "2026-12-07",
                "2026-12-08",
                "2026-12-09",
                "2026-12-10",
                "2026-12-11",
                "2026-12-12",
            ),
            LocalDates.daysOfWeekSunday("2026-12-10"),
        )
        assertEquals("2026-12-06", LocalDates.startOfWeekSunday("2026-12-06"))
    }

    @Test
    fun shiftsLocalCalendarDates() {
        assertEquals("2026-12-11", LocalDates.shift("2026-12-10", 1))
        assertEquals("2026-12-09", LocalDates.shift("2026-12-10", -1))
    }
}
