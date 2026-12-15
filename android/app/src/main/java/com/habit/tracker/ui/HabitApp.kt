package com.habit.tracker.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.habit.tracker.BuildConfig
import com.habit.tracker.api.DayPayload
import com.habit.tracker.api.HabitApi
import com.habit.tracker.api.ScheduleItem
import com.habit.tracker.api.Todo
import com.habit.tracker.auth.ClerkTokens
import com.habit.tracker.config.ClerkConfig
import com.habit.tracker.domain.HabitCategories
import com.habit.tracker.onyx.EpdRefresh
import com.habit.tracker.time.LocalDates
import kotlinx.coroutines.launch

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

    fun replaceTodo(updated: Todo) {
        day = day?.let { current ->
            current.copy(todos = current.todos.map { if (it.id == updated.id) updated else it })
        }
    }

    fun setTodoCategory(todo: Todo, category: String?) {
        scope.launch {
            try {
                val updated = api.updateTodoCategory(todo.id, category)
                replaceTodo(updated)
                status = "Updated ${todo.title}"
                EpdRefresh.requestFullRefresh(view)
            } catch (error: Exception) {
                status = error.message ?: "Could not update category"
            }
        }
    }

    fun addTodo(title: String, category: String?) {
        scope.launch {
            try {
                val created = api.createTodo(date, title, category = category)
                day = day?.let { current -> current.copy(todos = current.todos + created) }
                    ?: api.fetchDay(date)
                status = "Added $title"
                EpdRefresh.requestFullRefresh(view)
            } catch (error: Exception) {
                status = error.message ?: "Could not add task"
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
            DashboardSection(
                day = payload,
                onSetTodoCategory = ::setTodoCategory,
                onAddTodo = ::addTodo,
            )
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
private fun DashboardSection(
    day: DayPayload,
    onSetTodoCategory: (Todo, String?) -> Unit,
    onAddTodo: (String, String?) -> Unit,
) {
    Text("Wake ${day.wakeAt ?: "—"}  Bed ${day.bedAt ?: "—"}", fontSize = 16.sp)
    Spacer(Modifier.height(12.dp))
    Text("Tasks", fontSize = 20.sp)
    if (day.todos.isEmpty()) Text("No tasks", fontSize = 16.sp)
    day.todos.forEach { todo ->
        TodoRow(todo = todo, onSelectCategory = { category -> onSetTodoCategory(todo, category) })
    }
    AddTaskForm(onAdd = onAddTodo)
    Spacer(Modifier.height(12.dp))
    Text("Notes", fontSize = 20.sp)
    if (day.notes.isEmpty()) Text("No notes", fontSize = 16.sp)
    day.notes.forEach { note ->
        Text(note.title?.takeIf { it.isNotBlank() } ?: note.body, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp))
    }
    Spacer(Modifier.height(12.dp))
    FocusBlock("Excitements", day.excitements.map { it.title })
    FocusBlock("Exercises", day.exercises.map { it.title })
    FocusBlock("Priorities", day.priorities.map { it.title })
}

@Composable
private fun ScheduleSection(day: DayPayload) {
    Text("Schedule", fontSize = 20.sp)
    if (day.scheduleItems.isEmpty()) Text("No schedule items", fontSize = 16.sp)
    day.scheduleItems.forEach { item ->
        ScheduleRow(item)
    }
}

@Composable
private fun TodoRow(
    todo: Todo,
    onSelectCategory: (String?) -> Unit,
) {
    val mark = if (todo.completed) "[x]" else "[ ]"
    val tintHex = HabitCategories.entryTintHex(todo.category, todo.categoryColor)
    val fill = HabitCategories.fill(todo.category, tintHex)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
            .border(1.dp, HabitColors.line)
            .background(fill.copy(alpha = 0.55f))
            .padding(8.dp),
    ) {
        Text("$mark ${todo.title}", fontSize = 18.sp, color = HabitColors.ink)
        CategoryChip(todo.category, tintHex)
        Spacer(Modifier.height(8.dp))
        CategoryPicker(
            selected = todo.category,
            onSelect = onSelectCategory,
            label = "Task category for ${todo.title}",
        )
    }
}

@Composable
private fun AddTaskForm(onAdd: (String, String?) -> Unit) {
    var title by remember { mutableStateOf("") }
    var category by remember { mutableStateOf<String?>(null) }

    Spacer(Modifier.height(12.dp))
    Text("Add task", fontSize = 18.sp, color = HabitColors.ink)
    Spacer(Modifier.height(6.dp))
    BasicTextField(
        value = title,
        onValueChange = { title = it },
        singleLine = true,
        cursorBrush = SolidColor(HabitColors.ink),
        textStyle = androidx.compose.ui.text.TextStyle(fontSize = 18.sp, color = HabitColors.ink),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, HabitColors.line)
            .padding(horizontal = 12.dp, vertical = 10.dp)
            .semantics { contentDescription = "New task title" },
        decorationBox = { inner ->
            if (title.isEmpty()) {
                Text("Write a letter, stretch, cook", fontSize = 18.sp, color = HabitColors.muted)
            }
            inner()
        },
    )
    Spacer(Modifier.height(8.dp))
    CategoryPicker(
        selected = category,
        onSelect = { category = it },
        label = "New task category",
    )
    Spacer(Modifier.height(8.dp))
    SectionButton("Save task", false, Modifier.fillMaxWidth()) {
        val next = title.trim()
        if (next.isEmpty()) return@SectionButton
        onAdd(next, category)
        title = ""
        category = null
    }
}

@Composable
private fun ScheduleRow(item: ScheduleItem) {
    val end = item.endsAt?.let { " – $it" }.orEmpty()
    val tintHex = HabitCategories.entryTintHex(item.category, item.categoryColor)
    val fill = HabitCategories.fill(item.category, tintHex)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
            .border(1.dp, HabitColors.line)
            .background(fill.copy(alpha = 0.55f))
            .padding(8.dp),
    ) {
        Text(
            "${item.startsAt}$end  ${item.title}",
            fontSize = 18.sp,
            color = HabitColors.ink,
        )
        CategoryChip(item.category, tintHex)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun CategoryPicker(
    selected: String?,
    onSelect: (String?) -> Unit,
    label: String,
) {
    Text("Category", fontSize = 14.sp, color = HabitColors.muted)
    Spacer(Modifier.height(4.dp))
    FlowRow(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.semantics { contentDescription = label },
    ) {
        HabitCategories.PRESETS.forEach { preset ->
            val active = selected == preset
            val fill = HabitCategories.fill(preset, null)
            val ink = contrastInk(fill)
            Text(
                text = preset,
                fontSize = 14.sp,
                color = ink,
                modifier = Modifier
                    .border(if (active) 3.dp else 1.dp, ink)
                    .background(fill)
                    .semantics {
                        role = Role.Button
                        this.selected = active
                        contentDescription = preset
                    }
                    .clickable(role = Role.Button) {
                        onSelect(if (active) null else preset)
                    }
                    .padding(horizontal = 10.dp, vertical = 6.dp),
            )
        }
    }
}

@Composable
private fun CategoryChip(category: String?, tintHex: String?) {
    val label = category?.takeIf { it.isNotBlank() } ?: return
    val fill = HabitCategories.fill(label, tintHex)
    Text(
        text = label,
        fontSize = 14.sp,
        color = contrastInk(fill),
        modifier = Modifier
            .padding(top = 6.dp)
            .border(1.dp, contrastInk(fill))
            .background(fill)
            .padding(horizontal = 8.dp, vertical = 4.dp),
    )
}

private fun contrastInk(fill: Color): Color {
    val luminance = (0.2126f * fill.red) + (0.7152f * fill.green) + (0.0722f * fill.blue)
    return if (luminance > 0.55f) HabitColors.forest else HabitColors.paper
}

@Composable
private fun FocusBlock(title: String, items: List<String>) {
    Text(title, fontSize = 20.sp)
    if (items.isEmpty()) Text("None", fontSize = 16.sp)
    items.forEach { Text(it, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp)) }
    Spacer(Modifier.height(12.dp))
}
