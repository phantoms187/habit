package com.habit.tracker.dwdavis187.time

/**
 * Duration parsing for event forms, matching frontend/src/utils/eventDuration.js.
 * The API still stores only starts_at and ends_at.
 */
object EventDuration {
    const val DAY_MINUTES = 24 * 60
    const val ERROR = "Enter a duration under 24 hours, like 30 min or 1 hr."
    val PRESETS = listOf(15, 30, 45, 60, 90, 120, 180, 240)

    private val timeFormat = Regex("""^([01]\d|2[0-3]):([0-5]\d)$""")
    private const val HOURS = """(?:h|hr|hrs|hour|hours)"""
    private const val MINUTES = """(?:m|min|mins|minute|minutes)"""
    private val hoursAndMinutes = Regex(
        """^(\d+(?:\.\d+)?|\.\d+)\s*$HOURS\.?(?:\s*(?:and\s*)?(\d+)\s*(?:$MINUTES\.?)?)?$""",
    )
    private val onlyMinutes = Regex("""^(\d+)\s*(?:$MINUTES\.?)?$""")

    fun hasDuration(value: String?): Boolean = !value.isNullOrBlank()

    /** Parse "45", "45 min", "1 hr", "1.5h" or "1h 30m" into minutes; null when invalid. */
    fun parseDuration(value: String?): Int? {
        val text = value.orEmpty().trim().lowercase()
        if (text.isEmpty()) return null

        var minutes: Int? = null
        val hoursMatch = hoursAndMinutes.matchEntire(text)
        val minutesMatch = onlyMinutes.matchEntire(text)
        if (hoursMatch != null) {
            val hours = hoursMatch.groupValues[1].toDouble()
            val extra = hoursMatch.groupValues[2].ifBlank { "0" }.toInt()
            minutes = kotlin.math.round(hours * 60).toInt() + extra
        } else if (minutesMatch != null) {
            minutes = minutesMatch.groupValues[1].toInt()
        }

        return minutes?.takeIf { it > 0 && it < DAY_MINUTES }
    }

    fun formatDuration(minutes: Int): String {
        val hours = minutes / 60
        val rest = minutes % 60
        return listOfNotNull(
            hours.takeIf { it > 0 }?.let { "$it hr" },
            rest.takeIf { it > 0 }?.let { "$it min" },
        ).joinToString(" ")
    }

    /** End clock for a start clock plus a duration, wrapping past midnight. */
    fun endTimeFromDuration(start: String?, duration: String?): String? {
        val match = timeFormat.matchEntire(start.orEmpty()) ?: return null
        val minutes = parseDuration(duration) ?: return null
        val total = (match.groupValues[1].toInt() * 60 + match.groupValues[2].toInt() + minutes) % DAY_MINUTES
        return "%02d:%02d".format(total / 60, total % 60)
    }

    /** The end time an event form will save: duration wins over the manual end. */
    fun effectiveEndTime(start: String?, end: String?, duration: String?): String? =
        endTimeFromDuration(start, duration) ?: end

    fun isInvalidDuration(value: String?): Boolean = hasDuration(value) && parseDuration(value) == null
}
