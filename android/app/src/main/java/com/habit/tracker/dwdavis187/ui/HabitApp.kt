package com.habit.tracker.dwdavis187.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.runtime.collectAsState
import com.clerk.api.Clerk
import com.clerk.api.session.Session
import com.habit.tracker.dwdavis187.BuildConfig
import com.habit.tracker.dwdavis187.api.DayPayload
import com.habit.tracker.dwdavis187.api.HabitApi
import com.habit.tracker.dwdavis187.api.ScheduleItem
import com.habit.tracker.dwdavis187.auth.ClerkTokens
import com.habit.tracker.dwdavis187.onyx.EpdRefresh
import com.habit.tracker.dwdavis187.time.LocalDates
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.temporal.WeekFields
import java.util.Locale
import kotlin.math.pow

private enum class Section { Dashboard, Schedule }

private enum class Timeframe(val label: String) { Daily("Daily"), Weekly("Weekly"), Monthly("Monthly"), Agenda("Agenda") }

private val pageBrush = Brush.verticalGradient(
    listOf(HabitColors.parchment, HabitColors.cream, HabitColors.sand),
)
private val headerBrush = Brush.linearGradient(listOf(HabitColors.forestDeep, HabitColors.forest))
private val cardShape = RoundedCornerShape(22.dp)
private val rowShape = RoundedCornerShape(14.dp)
private val pill = RoundedCornerShape(999.dp)

private val longDate: DateTimeFormatter = DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy", Locale.US)
private val monthLabel: DateTimeFormatter = DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US)
private val weekDayTitle: DateTimeFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US)
private val agendaTitle: DateTimeFormatter = DateTimeFormatter.ofPattern("EEEE, MMM d", Locale.US)
private val boundary: DateTimeFormatter = DateTimeFormatter.ofPattern("EEE, MMM", Locale.US)

@Composable
fun HabitApp() {
    val session by Clerk.sessionFlow.collectAsState()
    if (session?.status == Session.SessionStatus.ACTIVE) {
        HabitHome()
    } else {
        SignInScreen()
    }
}

@Composable
private fun HabitHome() {
    val view = LocalView.current
    val api = remember { HabitApi(BuildConfig.HABIT_API_BASE_URL, ClerkTokens()) }
    var section by remember { mutableStateOf(Section.Dashboard) }
    var timeframe by remember { mutableStateOf(Timeframe.Daily) }
    var date by remember { mutableStateOf(LocalDates.today()) }
    var weekStart by remember { mutableStateOf(LocalDates.startOfWeekSunday(date)) }
    var monthStart by remember { mutableStateOf(startOfMonth(date)) }
    var day by remember { mutableStateOf<DayPayload?>(null) }
    var range by remember { mutableStateOf<Map<String, DayPayload>>(emptyMap()) }
    var error by remember { mutableStateOf("") }

    LaunchedEffect(section, timeframe, date, weekStart, monthStart) {
        error = ""
        try {
            when {
                timeframe == Timeframe.Daily -> {
                    day = api.fetchDay(date)
                }
                section == Section.Schedule && (timeframe == Timeframe.Weekly || timeframe == Timeframe.Agenda) -> {
                    range = fetchAll(api, LocalDates.daysOfWeekSunday(weekStart))
                }
                section == Section.Schedule && timeframe == Timeframe.Monthly -> {
                    range = fetchAll(api, daysInMonth(monthStart))
                }
            }
            if (needsRange(section, timeframe) && range.isEmpty()) {
                error = "Could not load the schedule"
            }
        } catch (loadError: Exception) {
            error = loadError.message ?: "Could not load the day"
        } finally {
            EpdRefresh.requestFullRefresh(view)
        }
    }

    fun goToday() {
        val today = LocalDates.today()
        date = today
        weekStart = LocalDates.startOfWeekSunday(today)
        monthStart = startOfMonth(today)
    }

    fun shiftPeriod(direction: Long) {
        when (timeframe) {
            Timeframe.Daily -> date = LocalDates.shift(date, direction)
            Timeframe.Weekly, Timeframe.Agenda -> weekStart = LocalDates.shift(weekStart, direction * 7)
            Timeframe.Monthly -> monthStart = shiftMonth(monthStart, direction)
        }
    }

    Column(Modifier.fillMaxSize().background(pageBrush)) {
        MobileHeader(
            timeframe = timeframe,
            date = date,
            weekStart = weekStart,
            monthStart = monthStart,
            onPrevious = { shiftPeriod(-1) },
            onNext = { shiftPeriod(1) },
            onToday = { goToday() },
            onTimeframe = { timeframe = it },
        )
        Column(
            Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(start = 18.dp, end = 18.dp, top = 16.dp, bottom = 20.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp),
        ) {
            if (error.isNotBlank()) {
                Text(error, color = HabitColors.danger, fontFamily = FontFamily.SansSerif, fontSize = 16.sp)
            }
            when {
                section == Section.Dashboard && timeframe == Timeframe.Daily -> DailyDashboard(
                    api = api,
                    date = date,
                    day = day,
                    onReloadDay = { day = api.fetchDay(date) },
                    onError = { error = it },
                )
                section == Section.Dashboard -> ScaffoldNote(timeframe)
                timeframe == Timeframe.Daily -> DailySchedule(day)
                timeframe == Timeframe.Weekly || timeframe == Timeframe.Agenda -> WeekSchedule(
                    dates = LocalDates.daysOfWeekSunday(weekStart),
                    range = range,
                    agenda = timeframe == Timeframe.Agenda,
                )
                else -> MonthSchedule(monthStart = monthStart, today = LocalDates.today(), range = range)
            }
        }
        BottomNav(section) {
            section = it
            EpdRefresh.requestFullRefresh(view)
        }
    }
}

private fun needsRange(section: Section, timeframe: Timeframe): Boolean =
    section == Section.Schedule && timeframe != Timeframe.Daily

@Composable
private fun MobileHeader(
    timeframe: Timeframe,
    date: String,
    weekStart: String,
    monthStart: String,
    onPrevious: () -> Unit,
    onNext: () -> Unit,
    onToday: () -> Unit,
    onTimeframe: (Timeframe) -> Unit,
) {
    Column(
        Modifier
            .fillMaxWidth()
            .background(headerBrush)
            // Keep the whole top nav (logo, title, controls) clear of the status bar.
            .padding(start = 18.dp, end = 18.dp, top = 42.dp, bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(HabitColors.moss),
                contentAlignment = Alignment.Center,
            ) {
                Text("H", color = HabitColors.white, fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold, fontSize = 20.sp)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text("Habit", color = HabitColors.white, fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold, fontSize = 27.sp, lineHeight = 30.sp)
                Text("Let's get going!", color = HabitColors.sage, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
            }
            HeaderPill("Today", onToday)
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            HeaderIconButton("Previous", "‹", onPrevious)
            PeriodLabel(timeframe, date, weekStart, monthStart, Modifier.weight(1f))
            HeaderIconButton("Next", "›", onNext)
        }
        FlowRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
            verticalArrangement = Arrangement.spacedBy(7.dp),
        ) {
            Timeframe.entries.forEach { item ->
                HeaderPill(item.label, { onTimeframe(item) }, selected = item == timeframe)
            }
        }
    }
}

@Composable
private fun PeriodLabel(
    timeframe: Timeframe,
    date: String,
    weekStart: String,
    monthStart: String,
    modifier: Modifier = Modifier,
) {
    when (timeframe) {
        Timeframe.Daily -> Text(
            LocalDates.parse(date).format(longDate),
            modifier = modifier,
            color = HabitColors.white,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            fontSize = 20.sp,
            lineHeight = 24.sp,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
        Timeframe.Monthly -> Text(
            LocalDates.parse(monthStart).format(monthLabel),
            modifier = modifier,
            color = HabitColors.white,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            fontSize = 22.sp,
            textAlign = TextAlign.Center,
        )
        else -> {
            val start = LocalDates.parse(weekStart)
            val end = start.plusDays(6)
            val week = start.plusDays(1).get(WeekFields.ISO.weekOfWeekBasedYear())
            Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Week $week", color = HabitColors.white, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 22.sp)
                Text(
                    "${boundaryLabel(start)} – ${boundaryLabel(end)}, ${end.year}",
                    color = HabitColors.white,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}

@Composable
private fun HeaderPill(label: String, onClick: () -> Unit, selected: Boolean = false) {
    Text(
        label,
        color = HabitColors.white,
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        modifier = Modifier
            .clip(pill)
            .border(1.dp, if (selected) HabitColors.fern else HabitColors.sage, pill)
            .background(if (selected) HabitColors.moss else Color.Transparent)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 6.dp),
    )
}

@Composable
private fun HeaderIconButton(label: String, glyph: String, onClick: () -> Unit) {
    Box(
        Modifier
            .size(34.dp)
            .clip(pill)
            .border(1.dp, HabitColors.sage, pill)
            .clickable(role = Role.Button, onClickLabel = label, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(glyph, color = HabitColors.white, fontSize = 20.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun BottomNav(section: Section, onSelect: (Section) -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .background(Brush.verticalGradient(listOf(HabitColors.forest, HabitColors.forestDeep)))
            .border(width = 1.dp, color = HabitColors.sage)
            .padding(horizontal = 10.dp, vertical = 7.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        BottomTab("⌂", "Dashboard", section == Section.Dashboard, Modifier.weight(1f)) { onSelect(Section.Dashboard) }
        BottomTab("▦", "Schedule", section == Section.Schedule, Modifier.weight(1f)) { onSelect(Section.Schedule) }
    }
}

@Composable
private fun BottomTab(icon: String, label: String, selected: Boolean, modifier: Modifier, onClick: () -> Unit) {
    Column(
        modifier
            .heightIn(min = 48.dp)
            .clip(rowShape)
            .border(1.dp, if (selected) HabitColors.fern else Color.Transparent, rowShape)
            .background(if (selected) HabitColors.moss else Color.Transparent)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(icon, color = HabitColors.white, fontSize = 18.sp)
        Text(label, color = HabitColors.white, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 12.sp)
    }
}

@Composable
private fun ScaffoldNote(timeframe: Timeframe) {
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            "Dashboard",
            color = HabitColors.forestDeep,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.SemiBold,
            fontSize = 32.sp,
            textAlign = TextAlign.Center,
        )
        Text(
            "${timeframe.label} main page — scaffold for trip. to build out.",
            color = HabitColors.muted,
            fontFamily = FontFamily.SansSerif,
            fontSize = 16.sp,
            lineHeight = 23.sp,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 6.dp),
        )
    }
}

@Composable
private fun DailySchedule(day: DayPayload?) {
    val wake = day?.wakeAt.orEmpty()
    val bed = day?.bedAt.orEmpty()
    val items = day?.scheduleItems.orEmpty().sortedBy { it.startsAt }
    Column(Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (validTime(wake)) Marker("${formatClock(wake)} - Wake Up")
        if (validTime(wake) && validTime(bed)) {
            DayGrid(wake, bed, items)
        } else if (items.isEmpty()) {
            Text("Nothing scheduled.", color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
        } else {
            items.forEach { ScheduleBubble(it) }
        }
        if (validTime(bed)) Marker("${formatClock(bed)} - Bed Time")
    }
}

@Composable
private fun DayGrid(wake: String, bed: String, items: List<ScheduleItem>) {
    val slots = halfHourSlots(wake, bed)
    if (slots.isEmpty()) return
    val slotH = 44.dp
    val wakeMin = parseMinutes(wake) ?: return
    Row(Modifier.fillMaxWidth().height(slotH * slots.size)) {
        Column(Modifier.width(44.dp)) {
            slots.forEach { slot ->
                Box(Modifier.height(slotH), contentAlignment = Alignment.TopEnd) {
                    if (parseMinutes(slot)?.rem(60) == 0) {
                        Text(
                            formatHour(slot),
                            color = HabitColors.bark,
                            fontFamily = FontFamily.SansSerif,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier.offset(y = (-6).dp).padding(end = 4.dp),
                        )
                    }
                }
            }
        }
        Box(
            Modifier
                .weight(1f)
                .fillMaxSize()
                .border(width = 1.dp, color = HabitColors.bark.copy(alpha = 0.28f)),
        ) {
            Column(Modifier.fillMaxSize()) {
                slots.forEach { slot ->
                    val hour = parseMinutes(slot)?.rem(60) == 0
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .height(slotH)
                            .border(width = 1.dp, color = HabitColors.bark.copy(alpha = if (hour) 0.32f else 0.12f)),
                    )
                }
            }
            val origin = timelineMinutes(slots.first(), wakeMin) ?: return
            items.forEach { item ->
                val start = timelineMinutes(item.startsAt, wakeMin) ?: return@forEach
                val endRaw = item.endsAt?.let { timelineMinutes(it, wakeMin) } ?: (start + 30)
                val topSlots = ((start - origin) / 30f).coerceAtLeast(0f)
                val heightSlots = ((endRaw - start) / 30f).coerceAtLeast(1f)
                ScheduleBubble(
                    item,
                    Modifier
                        .padding(horizontal = 4.dp)
                        .offset(y = slotH * topSlots)
                        .height(slotH * heightSlots),
                )
            }
        }
    }
}

@Composable
private fun WeekSchedule(dates: List<String>, range: Map<String, DayPayload>, agenda: Boolean) {
    val formatter = if (agenda) agendaTitle else weekDayTitle
    dates.forEach { iso ->
        val payload = range[iso]
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
                LocalDates.parse(iso).format(formatter),
                color = HabitColors.forest,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                fontSize = 22.sp,
            )
            val items = payload?.scheduleItems.orEmpty()
            if (validTime(payload?.wakeAt.orEmpty())) Marker("${formatClock(payload?.wakeAt.orEmpty())} - Wake Up")
            if (items.isEmpty()) {
                Text("Nothing scheduled.", color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
            } else {
                items.sortedBy { it.startsAt }.forEach { ScheduleBubble(it) }
            }
            if (validTime(payload?.bedAt.orEmpty())) Marker("${formatClock(payload?.bedAt.orEmpty())} - Bed Time")
        }
    }
}

@Composable
private fun MonthSchedule(monthStart: String, today: String, range: Map<String, DayPayload>) {
    val month = LocalDates.parse(monthStart).monthValue
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(Modifier.fillMaxWidth()) {
            listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat").forEach { label ->
                Text(
                    label.uppercase(Locale.US),
                    Modifier.weight(1f),
                    color = HabitColors.muted,
                    fontFamily = FontFamily.SansSerif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp,
                    textAlign = TextAlign.Center,
                )
            }
        }
        monthGrid(monthStart).chunked(7).forEach { week ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                week.forEach { iso ->
                    val date = LocalDates.parse(iso)
                    val outside = date.monthValue != month
                    Column(
                        Modifier
                            .weight(1f)
                            .heightIn(min = 72.dp)
                            .clip(rowShape)
                            .background(if (outside) Color.Transparent else HabitColors.white)
                            .border(1.dp, HabitColors.parchment, rowShape)
                            .padding(4.dp),
                    ) {
                        Text(
                            date.dayOfMonth.toString(),
                            color = if (iso == today) HabitColors.forest else HabitColors.bark,
                            fontWeight = if (iso == today) FontWeight.ExtraBold else FontWeight.Bold,
                            fontSize = 12.sp,
                        )
                        range[iso]?.scheduleItems.orEmpty().take(2).forEach { item ->
                            Text(
                                item.title,
                                color = inkFor(categoryFill(item)),
                                fontSize = 9.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(top = 2.dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(categoryFill(item))
                                    .padding(horizontal = 2.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Marker(label: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(Modifier.size(8.dp).background(HabitColors.forest))
        Text(label, color = HabitColors.bark, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 14.sp)
    }
}

@Composable
private fun ScheduleBubble(item: ScheduleItem, modifier: Modifier = Modifier) {
    val fill = categoryFill(item)
    val deep = categoryDeep(item)
    Column(
        modifier
            .fillMaxWidth()
            .clip(rowShape)
            .background(Brush.verticalGradient(listOf(fill, deep)))
            .border(1.dp, deep.copy(alpha = 0.55f), rowShape)
            .padding(horizontal = 8.dp, vertical = 6.dp),
    ) {
        Text(item.title, color = inkFor(fill), fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
        Text(
            formatClock(item.startsAt) + (item.endsAt?.let { " – ${formatClock(it)}" }.orEmpty()),
            color = inkFor(fill),
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Bold,
            fontSize = 12.sp,
        )
    }
}

private suspend fun fetchAll(api: HabitApi, dates: List<String>): Map<String, DayPayload> = coroutineScope {
    dates.chunked(4).flatMap { chunk ->
        chunk.map { day ->
            async {
                val payload = runCatching { api.fetchDay(day) }.getOrNull()
                if (payload == null) null else day to payload
            }
        }.awaitAll()
    }.filterNotNull().toMap()
}

private fun startOfMonth(iso: String): String {
    val date = LocalDates.parse(iso).withDayOfMonth(1)
    return LocalDates.format(date)
}

private fun shiftMonth(iso: String, months: Long): String =
    LocalDates.format(LocalDates.parse(startOfMonth(iso)).plusMonths(months))

private fun daysInMonth(monthStart: String): List<String> {
    val start = LocalDates.parse(monthStart).withDayOfMonth(1)
    return (0 until start.lengthOfMonth()).map { LocalDates.format(start.plusDays(it.toLong())) }
}

private fun monthGrid(monthStart: String): List<String> {
    val start = LocalDates.parse(monthStart).withDayOfMonth(1)
    var cursor = LocalDates.parse(LocalDates.startOfWeekSunday(LocalDates.format(start)))
    val end = start.withDayOfMonth(start.lengthOfMonth())
    val saturdayOffset = (6 - (end.dayOfWeek.value % 7)).toLong()
    val gridEnd = end.plusDays(saturdayOffset)
    val days = mutableListOf<String>()
    while (!cursor.isAfter(gridEnd)) {
        days.add(LocalDates.format(cursor))
        cursor = cursor.plusDays(1)
    }
    return days
}

private fun boundaryLabel(date: LocalDate): String {
    val day = date.dayOfMonth
    return "${date.format(boundary)} $day${ordinal(day)}"
}

private fun ordinal(day: Int): String {
    val mod100 = day % 100
    if (mod100 in 11..13) return "th"
    return when (day % 10) {
        1 -> "st"
        2 -> "nd"
        3 -> "rd"
        else -> "th"
    }
}

private fun validTime(value: String): Boolean = Regex("""^([01]\d|2[0-3]):[0-5]\d$""").matches(value)

private fun parseMinutes(value: String): Int? {
    if (!validTime(value)) return null
    val parts = value.split(":")
    return parts[0].toInt() * 60 + parts[1].toInt()
}

private fun formatClock(value: String): String {
    val minutes = parseMinutes(value) ?: return value
    val hour24 = minutes / 60
    val suffix = if (hour24 >= 12) "pm" else "am"
    val hour = hour24 % 12
    return "${if (hour == 0) 12 else hour}:${(minutes % 60).toString().padStart(2, '0')}$suffix"
}

private fun formatHour(value: String): String {
    val minutes = parseMinutes(value) ?: return value
    val hour24 = minutes / 60
    val suffix = if (hour24 >= 12) "pm" else "am"
    val hour = hour24 % 12
    return "${if (hour == 0) 12 else hour}$suffix"
}

private fun halfHourSlots(wake: String, bed: String): List<String> {
    val wakeMin = parseMinutes(wake) ?: return emptyList()
    val bedMin = parseMinutes(bed) ?: return emptyList()
    val end = if (bedMin <= wakeMin) bedMin + 24 * 60 else bedMin
    var t = wakeMin
    val rem = t % 30
    if (rem != 0) t += 30 - rem
    val slots = mutableListOf<String>()
    while (t < end) {
        val wrapped = t % (24 * 60)
        slots.add("%02d:%02d".format(wrapped / 60, wrapped % 60))
        t += 30
    }
    return slots
}

private fun timelineMinutes(value: String, wakeMin: Int): Int? {
    val minutes = parseMinutes(value) ?: return null
    return if (minutes < wakeMin) minutes + 24 * 60 else minutes
}

private fun categoryFill(item: ScheduleItem): Color = namedColor(item.category, item.categoryColor, deep = false)

private fun categoryDeep(item: ScheduleItem): Color = namedColor(item.category, item.categoryColor, deep = true)

private fun namedColor(category: String?, custom: String?, deep: Boolean): Color {
    parseHex(custom)?.let { return it }
    val name = category?.lowercase(Locale.US)
    return when (name) {
        "work" -> if (deep) Color(0xFFD992B0) else Color(0xFFEEC4D6)
        "dogs" -> Color(0xFF6BE0DB)
        "music" -> if (deep) Color(0xFFEBA85F) else Color(0xFFF0C080)
        "health" -> if (deep) Color(0xFFD4C86A) else Color(0xFFF0E4A8)
        "growth" -> if (deep) Color(0xFF8FC48A) else Color(0xFFB8DCB0)
        else -> if (deep) Color(0xFFC4B090) else Color(0xFFDECDB8)
    }
}

private fun parseHex(value: String?): Color? {
    val hex = value?.trim()?.removePrefix("#") ?: return null
    if (!Regex("""^[0-9a-fA-F]{6}$""").matches(hex)) return null
    return Color(0xFF000000 or hex.toLong(16))
}

private fun inkFor(fill: Color): Color {
    val ratio = contrast(fill, HabitColors.forest)
    return if (ratio >= 3f) HabitColors.forest else HabitColors.white
}

private fun contrast(a: Color, b: Color): Float {
    val light = maxOf(luminance(a), luminance(b))
    val dark = minOf(luminance(a), luminance(b))
    return (light + 0.05f) / (dark + 0.05f)
}

private fun luminance(color: Color): Float {
    fun channel(value: Float): Float =
        if (value <= 0.03928f) value / 12.92f else ((value + 0.055f) / 1.055f).pow(2.4f)
    return 0.2126f * channel(color.red) + 0.7152f * channel(color.green) + 0.0722f * channel(color.blue)
}
