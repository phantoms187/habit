package com.habit.tracker.dwdavis187.time

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class EventDurationTest {
    @Test
    fun parsesCommonDurationPhrases() {
        assertEquals(30, EventDuration.parseDuration("30"))
        assertEquals(45, EventDuration.parseDuration("45 min"))
        assertEquals(20, EventDuration.parseDuration("20 minutes"))
        assertEquals(60, EventDuration.parseDuration("1 hr"))
        assertEquals(120, EventDuration.parseDuration("2 hours"))
        assertEquals(90, EventDuration.parseDuration("1.5h"))
        assertEquals(75, EventDuration.parseDuration("1 hr 15 min"))
        assertEquals(90, EventDuration.parseDuration("1h30"))
        assertEquals(65, EventDuration.parseDuration("1 hour and 5 minutes"))
    }

    @Test
    fun rejectsInvalidDurations() {
        listOf("", "0", "abc", "24 hr", "-5", "1:30").forEach { text ->
            assertNull(EventDuration.parseDuration(text))
        }
    }

    @Test
    fun formatsDurations() {
        assertEquals("30 min", EventDuration.formatDuration(30))
        assertEquals("1 hr", EventDuration.formatDuration(60))
        assertEquals("1 hr 35 min", EventDuration.formatDuration(95))
    }

    @Test
    fun computesEndTimesAndWrapsPastMidnight() {
        assertEquals("10:15", EventDuration.endTimeFromDuration("09:15", "1 hr"))
        assertEquals("00:15", EventDuration.endTimeFromDuration("23:30", "45"))
        assertNull(EventDuration.endTimeFromDuration("", "30"))
    }

    @Test
    fun fallsBackToTheManualEndWithoutAValidDuration() {
        assertEquals("09:20", EventDuration.effectiveEndTime("09:00", "09:20", ""))
        assertEquals("09:30", EventDuration.effectiveEndTime("09:00", "09:20", "30"))
        assertFalse(EventDuration.isInvalidDuration(""))
        assertTrue(EventDuration.isInvalidDuration("soon"))
    }
}
