package com.habit.tracker.dwdavis187.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.temporal.WeekFields
import java.util.Locale
import kotlin.math.pow

private val PRESET_CATEGORIES = listOf("work", "dogs", "music", "health", "growth")
private const val DEFAULT_CUSTOM_COLOR = "#D6D6D6"
private const val DAY_MINUTES = 24 * 60
private const val ALL_DAY_STARTS_AT = "00:01"
private const val ALL_DAY_ENDS_AT = "23:58"
private const val NEAR_ALL_DAY_START_MAX = 5
private const val NEAR_ALL_DAY_END_MIN = (23 * 60) + 55

/** Payload for creating a schedule item — mirrors web DayAgenda onAdd. */
private data class NewScheduleEvent(
    val title: String,
    val startsAt: String,
    val endsAt: String?,
    val category: String?,
    val categoryColor: String?,
)

private enum class Section { Dashboard, Schedule }

private enum class Timeframe(val label: String) { Daily("Daily"), Weekly("Weekly"), Monthly("Monthly"), Agenda("Agenda") }

private val pageBrush = Brush.verticalGradient(
    listOf(HabitColors.parchment, HabitColors.cream, HabitColors.sand),
)
private val headerBrush = Brush.linearGradient(listOf(HabitColors.forestDeep, HabitColors.forest))
private val cardShape = RoundedCornerShape(22.dp)
private val rowShape = RoundedCornerShape(14.dp)
private val pill = RoundedCornerShape(999.dp)

/** Modest corner radius for prev/next date nav (matches web theme.radii.sm). */
private val DateNavShape = RoundedCornerShape(8.dp)

/** Square side for prev/next (matches web HeaderNavButton 2.1rem). */
private val DateNavSide = 44.dp

/** Gap between nav buttons and the date label (matches web Controls gap). */
private val DateNavGap = 4.dp

/**
 * Desktop shell breakpoint — mirrors web SidebarLayout (≥901px) and DailyBoardGrid (≥900px).
 * Phone / narrow emulators keep bottom tabs + single-column board.
 */
private val DesktopShellMinWidth = 900.dp

/** Left rail width ≈ web Sidebar `10.5rem`. */
private val SideRailWidth = 168.dp

/** Matches web DayAgenda Stack opacity (ScheduleList Timeline). */
private const val ScheduleChromeAlpha = 0.69f

/** Daily date cluster — full weekday + abbreviated month/day (year sits under Today). */
private val weekdayLong: DateTimeFormatter = DateTimeFormatter.ofPattern("EEEE", Locale.US)
private val monthDay: DateTimeFormatter = DateTimeFormatter.ofPattern("MMM d", Locale.US)
private val monthLabel: DateTimeFormatter = DateTimeFormatter.ofPattern("MMM yyyy", Locale.US)
private val weekDayTitle: DateTimeFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US)
private val agendaTitle: DateTimeFormatter = DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US)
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

    BoxWithConstraints(Modifier.fillMaxSize().background(pageBrush)) {
        // Web: left rail + multi-column board ≥901px; mobile bottom tabs below that.
        val useDesktopShell = maxWidth >= DesktopShellMinWidth
        Column(Modifier.fillMaxSize()) {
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
            Row(Modifier.weight(1f).fillMaxWidth()) {
                if (useDesktopShell) {
                    SideRail(section) {
                        section = it
                        EpdRefresh.requestFullRefresh(view)
                    }
                }
                Column(
                    Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(
                            start = if (useDesktopShell) 28.dp else 18.dp,
                            end = if (useDesktopShell) 28.dp else 18.dp,
                            top = 16.dp,
                            bottom = if (useDesktopShell) 40.dp else 20.dp,
                        ),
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
                        timeframe == Timeframe.Daily -> DailySchedule(
                            api = api,
                            date = date,
                            day = day,
                            onReloadDay = { day = api.fetchDay(date) },
                            onError = { error = it },
                        )
                        timeframe == Timeframe.Weekly || timeframe == Timeframe.Agenda -> WeekSchedule(
                            api = api,
                            dates = LocalDates.daysOfWeekSunday(weekStart),
                            range = range,
                            agenda = timeframe == Timeframe.Agenda,
                            onReload = { range = fetchAll(api, LocalDates.daysOfWeekSunday(weekStart)) },
                            onError = { error = it },
                        )
                        else -> MonthSchedule(monthStart = monthStart, today = LocalDates.today(), range = range)
                    }
                }
            }
            if (!useDesktopShell) {
                BottomNav(section) {
                    section = it
                    EpdRefresh.requestFullRefresh(view)
                }
            }
        }
    }
}

/** Desktop left rail — Dashboard / Schedule (web SidebarLayout). */
@Composable
private fun SideRail(section: Section, onSelect: (Section) -> Unit) {
    Column(
        Modifier
            .width(SideRailWidth)
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(HabitColors.forestDeep, HabitColors.forest)))
            .padding(horizontal = 12.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        SideRailButton("Dashboard", section == Section.Dashboard) { onSelect(Section.Dashboard) }
        SideRailButton("Schedule", section == Section.Schedule) { onSelect(Section.Schedule) }
    }
}

@Composable
private fun SideRailButton(label: String, selected: Boolean, onClick: () -> Unit) {
    Text(
        label,
        color = HabitColors.white,
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        modifier = Modifier
            .fillMaxWidth()
            .clip(pill)
            .border(1.dp, HabitColors.sage, pill)
            .background(if (selected) HabitColors.moss else Color.Transparent)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 8.dp),
    )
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
            // Year under Today — mirrors web HeaderTodayStack (not in the date cluster).
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                HeaderPill("Today", onToday)
                Text(
                    headerYear(timeframe, date, weekStart, monthStart).toString(),
                    color = HabitColors.sage,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(top = 4.dp),
                )
            }
        }
        // Prev + date + next as one centered cluster — matches web DayPicker Controls (no side columns).
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth(),
        ) {
            HeaderIconButton(label = "Previous", glyph = "‹", onClick = onPrevious)
            PeriodLabel(
                timeframe = timeframe,
                date = date,
                weekStart = weekStart,
                monthStart = monthStart,
                modifier = Modifier
                    .weight(1f, fill = false)
                    .padding(horizontal = DateNavGap),
            )
            HeaderIconButton(label = "Next", glyph = "›", onClick = onNext)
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

/** Year under Today — daily day / weekly Saturday / monthly month start. */
private fun headerYear(timeframe: Timeframe, date: String, weekStart: String, monthStart: String): Int =
    when (timeframe) {
        Timeframe.Daily -> LocalDates.parse(date).year
        Timeframe.Monthly -> LocalDates.parse(monthStart).year
        else -> LocalDates.parse(weekStart).plusDays(6).year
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
        Timeframe.Daily -> {
            val day = LocalDates.parse(date)
            Column(
                modifier,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    day.format(weekdayLong),
                    color = HabitColors.white,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 22.sp,
                    lineHeight = 26.sp,
                    textAlign = TextAlign.Center,
                    softWrap = true,
                )
                Text(
                    day.format(monthDay),
                    color = HabitColors.white,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    lineHeight = 18.sp,
                    textAlign = TextAlign.Center,
                    softWrap = true,
                )
            }
        }
        Timeframe.Monthly -> Text(
            LocalDates.parse(monthStart).format(monthLabel),
            modifier = modifier,
            color = HabitColors.white,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            fontSize = 22.sp,
            textAlign = TextAlign.Center,
            softWrap = true,
        )
        else -> {
            val start = LocalDates.parse(weekStart)
            val end = start.plusDays(6)
            val week = start.plusDays(1).get(WeekFields.ISO.weekOfWeekBasedYear())
            Column(
                modifier,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("Week $week", color = HabitColors.white, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 22.sp)
                Text(
                    "${boundaryLabel(start)} – ${boundaryLabel(end)}, ${end.year}",
                    color = HabitColors.white,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    softWrap = true,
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
private fun HeaderIconButton(
    label: String,
    glyph: String,
    onClick: () -> Unit,
) {
    // Square button flanking the date label (matches web HeaderNavButton).
    Box(
        Modifier
            .size(DateNavSide)
            .clip(DateNavShape)
            .border(1.dp, HabitColors.sage, DateNavShape)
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
private fun DailySchedule(
    api: HabitApi,
    date: String,
    day: DayPayload?,
    onReloadDay: suspend () -> Unit,
    onError: (String) -> Unit,
) {
    val scope = rememberCoroutineScope()
    // Daily only: optional onAdd matches web DayAgenda (weekly cards stay read-only).
    DayScheduleCard(
        iso = date,
        payload = day,
        titleFormatter = weekDayTitle,
        onAdd = { event ->
            scope.launch {
                try {
                    api.createScheduleItem(
                        date = date,
                        title = event.title,
                        startsAt = event.startsAt,
                        endsAt = event.endsAt,
                        category = event.category,
                        categoryColor = event.categoryColor,
                    )
                    onReloadDay()
                } catch (saveError: Exception) {
                    onError(saveError.message ?: "Could not add event")
                }
            }
        },
        onUpdate = { id, event ->
            scope.launch {
                try {
                    api.updateScheduleItem(
                        id,
                        buildJsonObject {
                            put("title", event.title)
                            put("starts_at", event.startsAt)
                            if (event.endsAt != null) put("ends_at", event.endsAt)
                            if (event.category != null) put("category", event.category)
                            if (event.categoryColor != null) put("category_color", event.categoryColor)
                        },
                    )
                    onReloadDay()
                } catch (saveError: Exception) {
                    onError(saveError.message ?: "Could not update event")
                }
            }
        },
        onDelete = { item ->
            scope.launch {
                try {
                    api.deleteScheduleItem(item.id)
                    onReloadDay()
                } catch (saveError: Exception) {
                    onError(saveError.message ?: "Could not delete event")
                }
            }
        },
    )
}

@Composable
private fun WeekSchedule(
    api: HabitApi,
    dates: List<String>,
    range: Map<String, DayPayload>,
    agenda: Boolean,
    onReload: suspend () -> Unit,
    onError: (String) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val formatter = if (agenda) agendaTitle else weekDayTitle
    Column(verticalArrangement = Arrangement.spacedBy(24.dp)) {
        dates.forEach { iso ->
            // No onAdd — weekly/agenda stay without create, matching web DayAgenda without onAdd.
            DayScheduleCard(
                iso = iso,
                payload = range[iso],
                titleFormatter = formatter,
                onUpdate = { id, event ->
                    scope.launch {
                        try {
                            api.updateScheduleItem(
                                id,
                                buildJsonObject {
                                    put("title", event.title)
                                    put("starts_at", event.startsAt)
                                    if (event.endsAt != null) put("ends_at", event.endsAt)
                                    if (event.category != null) put("category", event.category)
                                    if (event.categoryColor != null) put("category_color", event.categoryColor)
                                },
                            )
                            onReload()
                        } catch (saveError: Exception) {
                            onError(saveError.message ?: "Could not update event")
                        }
                    }
                },
                onDelete = { item ->
                    scope.launch {
                        try {
                            api.deleteScheduleItem(item.id)
                            onReload()
                        } catch (saveError: Exception) {
                            onError(saveError.message ?: "Could not delete event")
                        }
                    }
                },
            )
        }
    }
}

/** One day as shown in the weekly schedule — reused by Daily. */
@Composable
private fun DayScheduleCard(
    iso: String,
    payload: DayPayload?,
    titleFormatter: DateTimeFormatter,
    onAdd: ((NewScheduleEvent) -> Unit)? = null,
    onUpdate: ((Long, NewScheduleEvent) -> Unit)? = null,
    onDelete: ((ScheduleItem) -> Unit)? = null,
) {
    val canAdd = onAdd != null
    var formOpen by remember(iso) { mutableStateOf(false) }
    var formError by remember(iso) { mutableStateOf("") }
    var editingItem by remember(iso) { mutableStateOf<ScheduleItem?>(null) }
    val wakeAt = payload?.wakeAt.orEmpty()
    val bedAt = payload?.bedAt.orEmpty()

    fun closeForm() {
        formOpen = false
        formError = ""
        editingItem = null
    }

    Column {
        Row(
            // 20dp between date title and wake-up (matches web DayAgenda WakeMarker).
            Modifier.fillMaxWidth().padding(bottom = 20.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                LocalDates.parse(iso).format(titleFormatter),
                Modifier.weight(1f),
                color = HabitColors.forest,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                fontSize = 22.sp,
            )
            if (canAdd) {
                Text(
                    if (formOpen) "close" else "Add Event",
                    color = HabitColors.forest,
                    fontFamily = FontFamily.SansSerif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    modifier = Modifier.clickable(role = Role.Button) {
                        if (formOpen) closeForm() else {
                            formOpen = true
                            formError = ""
                        }
                    },
                )
            }
        }
        // Match web DayAgenda: 15dp only below wake / above bed; 0.75rem between events; 69% chrome opacity.
        Column(Modifier.alpha(ScheduleChromeAlpha)) {
            val items = payload?.scheduleItems.orEmpty()
            if (validTime(wakeAt)) {
                Marker(
                    "${formatClock(wakeAt)} - Wake Up",
                    modifier = Modifier.padding(bottom = 15.dp),
                )
            }
            if (items.isEmpty()) {
                Text(
                    "Nothing scheduled.",
                    color = HabitColors.muted,
                    fontFamily = FontFamily.SansSerif,
                    fontSize = 15.sp,
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    items.sortedBy { it.startsAt }.forEach { item ->
                        ScheduleBubble(
                            item = item,
                            onEdit = if (onUpdate != null) {
                                {
                                    editingItem = item
                                    formOpen = true
                                    formError = ""
                                }
                            } else {
                                null
                            },
                            onDelete = onDelete,
                        )
                    }
                }
            }
            if (validTime(bedAt)) {
                Marker(
                    "${formatClock(bedAt)} - Bed Time",
                    modifier = Modifier.padding(top = 15.dp),
                )
            }
            val addHandler = onAdd
            val updateHandler = onUpdate
            val editing = editingItem
            if (formOpen && (addHandler != null || editing != null)) {
                AddEventForm(
                    wakeAt = wakeAt,
                    bedAt = bedAt,
                    formError = formError,
                    initial = editing,
                    onFormError = { formError = it },
                    onCancel = { closeForm() },
                    onSubmit = { event ->
                        if (editing != null && updateHandler != null) {
                            updateHandler(editing.id, event)
                        } else {
                            addHandler?.invoke(event)
                        }
                        closeForm()
                    },
                )
            }
        }
    }
}

@Composable
private fun AddEventForm(
    wakeAt: String,
    bedAt: String,
    formError: String,
    initial: ScheduleItem? = null,
    onFormError: (String) -> Unit,
    onCancel: () -> Unit,
    onSubmit: (NewScheduleEvent) -> Unit,
) {
    val initialAllDay = initial != null && isAllDayEvent(initial.startsAt, initial.endsAt)
    val initialPreset = initial?.category != null && PRESET_CATEGORIES.contains(initial.category)
    var eventTitle by remember(initial?.id) { mutableStateOf(initial?.title.orEmpty()) }
    var eventStart by remember(initial?.id) { mutableStateOf(if (initialAllDay) "" else initial?.startsAt.orEmpty()) }
    var eventEnd by remember(initial?.id) { mutableStateOf(if (initialAllDay) "" else initial?.endsAt.orEmpty()) }
    var eventDescription by remember(initial?.id) { mutableStateOf("") }
    var category by remember(initial?.id) { mutableStateOf(if (initialPreset) initial?.category.orEmpty() else "") }
    var customCategory by remember(initial?.id) {
        mutableStateOf(if (initial?.category != null && !initialPreset) initial.category.orEmpty() else "")
    }
    var customColor by remember(initial?.id) {
        mutableStateOf(initial?.categoryColor ?: DEFAULT_CUSTOM_COLOR)
    }
    var customOpen by remember(initial?.id) { mutableStateOf(initial?.category != null && !initialPreset) }
    var allDay by remember(initial?.id) { mutableStateOf(initialAllDay) }
    val wakeBedReady = boundsReady(wakeAt, bedAt)
    val selectedCategory = if (customOpen) customCategory.trim() else category

    Column(
        Modifier
            .fillMaxWidth()
            .padding(top = 8.dp)
            .clip(rowShape)
            .background(HabitColors.cream)
            .border(1.dp, HabitColors.parchment, rowShape)
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (!wakeBedReady) {
            Text(
                "Set wake-up and bedtime before adding events.",
                color = HabitColors.danger,
                fontFamily = FontFamily.SansSerif,
                fontSize = 14.sp,
            )
        }
        if (formError.isNotBlank()) {
            Text(
                formError,
                color = HabitColors.danger,
                fontFamily = FontFamily.SansSerif,
                fontSize = 14.sp,
            )
        }
        Text(
            "Event title",
            color = HabitColors.bark,
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Bold,
            fontSize = 13.sp,
        )
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ScheduleField(
                value = eventTitle,
                onValue = { eventTitle = it },
                label = "Walk, cook, rest",
                modifier = Modifier.weight(1f),
                enabled = wakeBedReady,
            )
            Text(
                if (initial != null) "Save" else "Add event",
                color = if (wakeBedReady) HabitColors.forest else HabitColors.muted,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                modifier = Modifier.clickable(enabled = wakeBedReady, role = Role.Button) {
                    onFormError("")
                    if (!wakeBedReady) {
                        onFormError("Set wake-up and bedtime before adding events.")
                        return@clickable
                    }
                    if (eventTitle.trim().isEmpty()) {
                        onFormError("Add an event title.")
                        return@clickable
                    }
                    if (!allDay && eventStart.isBlank()) {
                        onFormError("Pick or type a start time.")
                        return@clickable
                    }
                    if (!allDay && !validTime(eventStart)) {
                        onFormError("Start time must be HH:MM.")
                        return@clickable
                    }
                    val endValue = eventEnd.trim().ifBlank { null }
                    if (!allDay && endValue != null && !validTime(endValue)) {
                        onFormError("End time must be HH:MM.")
                        return@clickable
                    }
                    if (!allDay && !eventWithinBounds(eventStart, endValue, wakeAt, bedAt)) {
                        onFormError("Event must fall between wake-up and bedtime.")
                        return@clickable
                    }
                    val isCustom = customOpen && selectedCategory.isNotEmpty()
                    onSubmit(
                        NewScheduleEvent(
                            title = eventTitle.trim(),
                            startsAt = if (allDay) ALL_DAY_STARTS_AT else eventStart,
                            endsAt = if (allDay) ALL_DAY_ENDS_AT else endValue,
                            category = selectedCategory.ifBlank { null },
                            categoryColor = if (isCustom) {
                                normalizeHex(customColor.ifBlank { DEFAULT_CUSTOM_COLOR })
                            } else {
                                null
                            },
                        ),
                    )
                },
            )
            Text(
                "Cancel",
                color = HabitColors.muted,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                modifier = Modifier.clickable(role = Role.Button, onClick = onCancel),
            )
        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ScheduleField(
                value = eventStart,
                onValue = { eventStart = it },
                label = "Start HH:MM",
                modifier = Modifier.weight(1f),
                enabled = wakeBedReady && !allDay,
                keyboard = KeyboardType.Ascii,
            )
            ScheduleField(
                value = eventEnd,
                onValue = { eventEnd = it },
                label = "End HH:MM",
                modifier = Modifier.weight(1f),
                enabled = wakeBedReady && !allDay,
                keyboard = KeyboardType.Ascii,
            )
            Checkbox(
                checked = allDay,
                onCheckedChange = { allDay = it },
                enabled = wakeBedReady,
            )
            Text(
                "all day",
                color = HabitColors.bark,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
            )
        }
        Text(
            "Category",
            color = HabitColors.bark,
            fontFamily = FontFamily.SansSerif,
            fontWeight = FontWeight.Bold,
            fontSize = 13.sp,
        )
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(7.dp),
            verticalArrangement = Arrangement.spacedBy(7.dp),
        ) {
            PRESET_CATEGORIES.forEach { name ->
                val active = !customOpen && category == name
                CategoryChip(name, active) {
                    category = name
                    customOpen = false
                    customCategory = ""
                    customColor = DEFAULT_CUSTOM_COLOR
                }
            }
            CategoryChip("+", customOpen, label = "Add custom category") {
                category = ""
                customOpen = true
                if (customColor.isBlank()) customColor = DEFAULT_CUSTOM_COLOR
            }
        }
        if (customOpen) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ScheduleField(
                    value = customCategory,
                    onValue = { customCategory = it.take(40) },
                    label = "Type a category",
                    modifier = Modifier.weight(1f),
                )
                ScheduleField(
                    value = customColor,
                    onValue = { customColor = it },
                    label = "#RRGGBB",
                    modifier = Modifier.width(110.dp),
                    keyboard = KeyboardType.Ascii,
                )
            }
        }
        ScheduleField(
            value = eventDescription,
            onValue = { eventDescription = it },
            label = "Optional details",
            singleLine = false,
            modifier = Modifier.fillMaxWidth().heightIn(min = 88.dp),
        )
    }
}

@Composable
private fun CategoryChip(text: String, active: Boolean, label: String = text, onClick: () -> Unit) {
    Text(
        text,
        color = if (active) HabitColors.white else HabitColors.forest,
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        modifier = Modifier
            .clip(pill)
            .border(1.dp, if (active) HabitColors.forest else HabitColors.parchment, pill)
            .background(if (active) HabitColors.moss else HabitColors.white)
            .clickable(role = Role.Button, onClickLabel = label, onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}

@Composable
private fun ScheduleField(
    value: String,
    onValue: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    singleLine: Boolean = true,
    keyboard: KeyboardType = KeyboardType.Text,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValue,
        modifier = modifier,
        enabled = enabled,
        label = { Text(label) },
        singleLine = singleLine,
        keyboardOptions = KeyboardOptions(keyboardType = keyboard),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = HabitColors.moss,
            unfocusedBorderColor = HabitColors.parchment,
            focusedTextColor = HabitColors.ink,
            unfocusedTextColor = HabitColors.ink,
            cursorColor = HabitColors.forest,
            disabledBorderColor = HabitColors.parchment,
            disabledTextColor = HabitColors.muted,
        ),
    )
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
private fun Marker(label: String, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(Modifier.size(8.dp).background(HabitColors.forest))
        Text(label, color = HabitColors.bark, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 14.sp)
    }
}

@Composable
private fun ScheduleBubble(
    item: ScheduleItem,
    modifier: Modifier = Modifier,
    onEdit: (() -> Unit)? = null,
    onDelete: ((ScheduleItem) -> Unit)? = null,
) {
    val fill = categoryFill(item)
    val deep = categoryDeep(item)
    val allDay = isAllDayEvent(item.startsAt, item.endsAt)
    var open by remember(item.id) { mutableStateOf(false) }
    val timeLabel = if (allDay) {
        "all day"
    } else {
        formatClock(item.startsAt) + (item.endsAt?.let { " – ${formatClock(it)}" }.orEmpty())
    }
    Column(
        modifier
            .fillMaxWidth()
            .clip(rowShape)
            .background(Brush.verticalGradient(listOf(fill, deep)))
            .border(1.dp, deep.copy(alpha = 0.55f), rowShape)
            .clickable(role = Role.Button) { open = !open }
            .padding(horizontal = 8.dp, vertical = 6.dp),
    ) {
        Text(item.title, color = inkFor(fill), fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
        if (allDay) {
            Text(
                "all day",
                color = inkFor(fill),
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
            )
        }
        if (open) {
            Text(
                timeLabel,
                color = inkFor(fill),
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 12.sp,
                modifier = Modifier.padding(top = 4.dp),
            )
            item.category?.takeIf { it.isNotBlank() }?.let { label ->
                Text(
                    label,
                    color = inkFor(fill),
                    fontFamily = FontFamily.SansSerif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 12.sp,
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(top = 4.dp)) {
                if (onEdit != null) {
                    Text(
                        "Edit",
                        color = inkFor(fill),
                        fontFamily = FontFamily.SansSerif,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        modifier = Modifier.clickable(role = Role.Button, onClick = onEdit),
                    )
                }
                if (onDelete != null) {
                    Text(
                        "Delete",
                        color = inkFor(fill),
                        fontFamily = FontFamily.SansSerif,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        modifier = Modifier.clickable(role = Role.Button) { onDelete(item) },
                    )
                }
            }
        }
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

private fun normalizeHex(value: String): String {
    val trimmed = value.trim()
    val withHash = if (trimmed.startsWith("#")) trimmed else "#$trimmed"
    return withHash.uppercase(Locale.US)
}

private fun validTime(value: String): Boolean = Regex("""^([01]\d|2[0-3]):[0-5]\d$""").matches(value)

private fun isAllDayEvent(startsAt: String?, endsAt: String?): Boolean {
    if (startsAt.isNullOrBlank() && endsAt.isNullOrBlank()) return true
    val start = startsAt?.let { parseMinutes(it) } ?: return false
    val end = endsAt?.let { parseMinutes(it) } ?: return false
    return start <= NEAR_ALL_DAY_START_MAX && end >= NEAR_ALL_DAY_END_MIN
}

private fun parseMinutes(value: String): Int? {
    if (!validTime(value)) return null
    val parts = value.split(":")
    return parts[0].toInt() * 60 + parts[1].toInt()
}

/** Matches web ScheduleList.boundsReady — both wake and bed must be HH:MM. */
private fun boundsReady(wakeAt: String, bedAt: String): Boolean =
    validTime(wakeAt) && validTime(bedAt)

/** Continuum minutes from wake (handles overnight), matching web timelineMinutes. */
private fun timelineMinutes(hhmm: String, wakeAt: String): Int? {
    val wake = parseMinutes(wakeAt) ?: return null
    val t = parseMinutes(hhmm) ?: return null
    return if (t < wake) t + DAY_MINUTES else t
}

/** Event start (and optional end) must sit strictly inside wake→bed — web eventWithinBounds. */
private fun eventWithinBounds(startsAt: String, endsAt: String?, wakeAt: String, bedAt: String): Boolean {
    if (!boundsReady(wakeAt, bedAt)) return false
    val wake = parseMinutes(wakeAt) ?: return false
    val bed = parseMinutes(bedAt) ?: return false
    val endBound = if (bed <= wake) bed + DAY_MINUTES else bed
    val start = timelineMinutes(startsAt, wakeAt) ?: return false
    if (start <= wake || start >= endBound) return false
    if (endsAt.isNullOrBlank()) return true
    var end = timelineMinutes(endsAt, wakeAt) ?: return false
    if (end < start) end += DAY_MINUTES
    return end >= start && end <= endBound
}

private fun formatClock(value: String): String {
    val minutes = parseMinutes(value) ?: return value
    val hour24 = minutes / 60
    val suffix = if (hour24 >= 12) "pm" else "am"
    val hour = hour24 % 12
    return "${if (hour == 0) 12 else hour}:${(minutes % 60).toString().padStart(2, '0')}$suffix"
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
