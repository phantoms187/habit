package com.habit.tracker.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.habit.tracker.BuildConfig
import com.habit.tracker.api.DayPayload
import com.habit.tracker.api.HabitApi
import com.habit.tracker.auth.ClerkTokens
import com.habit.tracker.config.ClerkConfig
import com.habit.tracker.onyx.EpdRefresh
import com.habit.tracker.time.LocalDates
import kotlinx.coroutines.launch

/**
 * Locked health category pastels — keep in sync with web
 * ScheduleList CATEGORY_FILLS / CATEGORY_DEEP_FILLS (`health`).
 */
private object HealthCategoryStyle {
    val fill = Color(0xFFF0E4A8)
    val deepFill = Color(0xFFD4C86A)
    val ink = HabitColors.forest
}

private enum class Section { Dashboard, Schedule }

@Composable
fun HabitApp() {
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    val api = remember { HabitApi(BuildConfig.HABIT_API_BASE_URL, ClerkTokens()) }
    var section by remember { mutableStateOf(Section.Dashboard) }
    var date by remember { mutableStateOf(LocalDates.today()) }
    var day by remember { mutableStateOf<DayPayload?>(null) }
    var status by remember { mutableStateOf("Ready") }
    var loading by remember { mutableStateOf(false) }

    fun loadDay() {
        loading = true
        status = "Loading"
        scope.launch {
            try {
                day = api.fetchDay(date)
                status = "Loaded $date"
            } catch (error: Exception) {
                status = error.message ?: "Could not load the day"
            } finally {
                loading = false
                EpdRefresh.requestFullRefresh(view)
            }
        }
    }

    LaunchedEffect(section) {
        EpdRefresh.requestFullRefresh(view)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(HabitColors.paper)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
    ) {
        Text("Habit", fontSize = 32.sp, color = HabitColors.ink)
        Spacer(Modifier.height(8.dp))
        Text(
            "Native client for ${BuildConfig.TARGET_DEVICE}. Kaleido 3, ${BuildConfig.KALEIDO_COLOR_COUNT} colors. Data comes from the Rails API.",
            fontSize = 16.sp,
            color = HabitColors.muted,
        )
        Spacer(Modifier.height(12.dp))
        Text(ClerkConfig.statusMessage(BuildConfig.CLERK_PUBLISHABLE_KEY), fontSize = 16.sp)
        Text("API ${BuildConfig.HABIT_API_BASE_URL}", fontSize = 14.sp, color = HabitColors.muted)
        Spacer(Modifier.height(16.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
            SectionButton("Dashboard", section == Section.Dashboard, Modifier.weight(1f)) {
                section = Section.Dashboard
            }
            SectionButton("Schedule", section == Section.Schedule, Modifier.weight(1f)) {
                section = Section.Schedule
            }
        }

        Spacer(Modifier.height(16.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
            SectionButton("Previous", false, Modifier.weight(1f)) {
                date = LocalDates.shift(date, -1)
                day = null
                EpdRefresh.requestFullRefresh(view)
            }
            SectionButton("Today", false, Modifier.weight(1f)) {
                date = LocalDates.today()
                day = null
                EpdRefresh.requestFullRefresh(view)
            }
            SectionButton("Next", false, Modifier.weight(1f)) {
                date = LocalDates.shift(date, 1)
                day = null
                EpdRefresh.requestFullRefresh(view)
            }
        }

        Spacer(Modifier.height(12.dp))
        Text(date, fontSize = 22.sp)
        Spacer(Modifier.height(8.dp))
        SectionButton(if (loading) "Loading" else "Load day", false, Modifier.fillMaxWidth()) {
            if (!loading) loadDay()
        }
        Spacer(Modifier.height(8.dp))
        Text(status, fontSize = 16.sp)

        Spacer(Modifier.height(16.dp))
        val payload = day
        if (payload == null) {
            Text("Load the day after sign-in. The screen keeps the last message if a request fails.", fontSize = 16.sp)
        } else if (section == Section.Dashboard) {
            DashboardSection(payload)
        } else {
            ScheduleSection(payload)
        }
    }
}

@Composable
private fun SectionButton(
    label: String,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    Text(
        text = label,
        fontSize = 18.sp,
        color = if (selected) HabitColors.paper else HabitColors.ink,
        modifier = modifier
            .heightIn(min = 48.dp)
            .border(2.dp, HabitColors.line)
            .background(if (selected) HabitColors.forest else HabitColors.paper)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 12.dp),
    )
}

@Composable
private fun DashboardSection(day: DayPayload) {
    Text("Wake ${day.wakeAt ?: "—"}  Bed ${day.bedAt ?: "—"}", fontSize = 16.sp)
    Spacer(Modifier.height(12.dp))
    Text("Todos", fontSize = 20.sp)
    if (day.todos.isEmpty()) Text("No todos", fontSize = 16.sp)
    day.todos.forEach { todo ->
        val mark = if (todo.completed) "[x]" else "[ ]"
        Text("$mark ${todo.title}", fontSize = 18.sp, modifier = Modifier.padding(vertical = 6.dp))
    }
    Spacer(Modifier.height(12.dp))
    Text("Notes", fontSize = 20.sp)
    if (day.notes.isEmpty()) Text("No notes", fontSize = 16.sp)
    day.notes.forEach { note ->
        Text(note.title?.takeIf { it.isNotBlank() } ?: note.body, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp))
    }
    Spacer(Modifier.height(12.dp))
    FocusBlock("Excitements", day.excitements.map { it.title })
    ExerciseFocusBlock(day.exercises.map { it.title })
    FocusBlock("Priorities", day.priorities.map { it.title })
}

@Composable
private fun ScheduleSection(day: DayPayload) {
    Text("Schedule", fontSize = 20.sp)
    if (day.scheduleItems.isEmpty()) Text("No schedule items", fontSize = 16.sp)
    day.scheduleItems.forEach { item ->
        val category = item.category?.takeIf { it.isNotBlank() } ?: "uncategorized"
        val end = item.endsAt?.let { " – $it" }.orEmpty()
        Text(
            "${item.startsAt}$end  ${item.title}  ($category)",
            fontSize = 18.sp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 6.dp)
                .border(1.dp, HabitColors.line)
                .padding(8.dp),
        )
    }
}

@Composable
private fun FocusBlock(title: String, items: List<String>) {
    Text(title, fontSize = 20.sp)
    if (items.isEmpty()) Text("None", fontSize = 16.sp)
    items.forEach { Text(it, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp)) }
    Spacer(Modifier.height(12.dp))
}

/** Exercise entries match health category schedule bubbles (fill, chip, bold title). */
@Composable
private fun ExerciseFocusBlock(items: List<String>) {
    Text("Exercises", fontSize = 20.sp, color = HabitColors.ink)
    if (items.isEmpty()) {
        Text("None", fontSize = 16.sp, color = HabitColors.muted)
    }
    items.forEach { title ->
        ExerciseHealthEntry(title)
    }
    Spacer(Modifier.height(12.dp))
}

@Composable
private fun ExerciseHealthEntry(title: String) {
    val shape = RoundedCornerShape(14.dp)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
            .border(1.dp, HealthCategoryStyle.deepFill.copy(alpha = 0.55f), shape)
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(HealthCategoryStyle.fill, HealthCategoryStyle.deepFill),
                ),
                shape = shape,
            )
            .padding(horizontal = 10.dp, vertical = 8.dp),
    ) {
        Text(
            text = title,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold,
            color = HealthCategoryStyle.ink,
            modifier = Modifier.fillMaxWidth(),
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = "exercise",
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = HealthCategoryStyle.ink,
            modifier = Modifier
                .align(Alignment.Start)
                .border(1.dp, HealthCategoryStyle.ink, RoundedCornerShape(8.dp))
                .background(HealthCategoryStyle.fill, RoundedCornerShape(8.dp))
                .padding(horizontal = 8.dp, vertical = 3.dp),
        )
    }
}
