package com.habit.tracker.dwdavis187.time

import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/**
 * Calendar dates as YYYY-MM-DD in the device timezone, matching the web client.
 * Weeks start on Sunday.
 */
object LocalDates {
    private val iso: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE
    private val isoPattern = Regex("""^\d{4}-\d{2}-\d{2}$""")

    fun today(zone: ZoneId = ZoneId.systemDefault()): String =
        LocalDate.now(zone).format(iso)

    fun isLocalIsoDate(value: String): Boolean = isoPattern.matches(value)

    fun parse(isoDate: String): LocalDate = LocalDate.parse(isoDate, iso)

    fun format(date: LocalDate): String = date.format(iso)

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
