package com.habit.tracker.time

import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * Calendar dates as YYYY-MM-DD in the device timezone, matching the web client.
 * Weeks start on Sunday.
 */
object LocalDates {
    private val iso: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE
    private val isoPattern = Regex("""^\d{4}-\d{2}-\d{2}$""")
    /** User-visible date: abbreviated weekday + month, e.g. "Mon, Dec 14". */
    private val display: DateTimeFormatter =
        DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US)

    fun today(zone: ZoneId = ZoneId.systemDefault()): String =
        LocalDate.now(zone).format(iso)

    fun isLocalIsoDate(value: String): Boolean = isoPattern.matches(value)

    fun parse(isoDate: String): LocalDate = LocalDate.parse(isoDate, iso)

    fun format(date: LocalDate): String = date.format(iso)

    /** Abbreviated display label matching the web app ("Mon, Dec 14"). */
    fun formatDisplay(isoDate: String): String = parse(isoDate).format(display)

    fun shift(isoDate: String, days: Long): String = format(parse(isoDate).plusDays(days))

    /** Sunday of the Sunday–Saturday week containing [isoDate]. */
    fun startOfWeekSunday(isoDate: String): String {
        val date = parse(isoDate)
        // DayOfWeek: Monday=1 … Sunday=7. Distance back to Sunday.
        val back = date.dayOfWeek.value % 7
        return format(date.minusDays(back.toLong()))
    }

    fun daysOfWeekSunday(isoDate: String): List<String> {
        val start = startOfWeekSunday(isoDate)
        return (0 until 7).map { shift(start, it.toLong()) }
    }
}
