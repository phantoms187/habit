package com.habit.tracker.dwdavis187.time

import org.junit.Assert.assertEquals
import org.junit.Test

class DaysUntilMathTest {
    @Test
    fun formatsEveryEntryAsTitleDashDaysUntil() {
        assertEquals("Birthday — 12 days until", DaysUntilMath.formatDaysUntilLine("Birthday", 12))
        assertEquals("Birthday — 0 days until", DaysUntilMath.formatDaysUntilLine("Birthday", 0))
        assertEquals("Birthday — -1 days until", DaysUntilMath.formatDaysUntilLine("Birthday", -1))
    }

    @Test
    fun returnsSignedCalendarDayCountsWithoutClampingPastDates() {
        assertEquals(12L, DaysUntilMath.calendarDaysUntil("2026-12-09", "2026-12-21"))
        assertEquals(0L, DaysUntilMath.calendarDaysUntil("2026-12-09", "2026-12-09"))
        assertEquals(-1L, DaysUntilMath.calendarDaysUntil("2026-12-09", "2026-12-08"))
        assertEquals(-8L, DaysUntilMath.calendarDaysUntil("2026-12-09", "2026-12-01"))
    }
}
