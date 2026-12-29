package com.habit.tracker.dwdavis187.time

import java.time.temporal.ChronoUnit

/** Days-until display math, matching frontend DaysUntilCard. */
object DaysUntilMath {
    /** Signed calendar-day distance from [fromIso] to [toIso] (past dates go negative). */
    fun calendarDaysUntil(fromIso: String, toIso: String): Long {
        val from = LocalDates.parse(fromIso)
        val to = LocalDates.parse(toIso)
        return ChronoUnit.DAYS.between(from, to)
    }

    /** Display line: "Title — N days until" (N may be negative). */
    fun formatDaysUntilLine(title: String, days: Long): String = "$title — $days days until"
}
