package com.habit.tracker.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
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

/** Modest corner radius for prev/next date nav (not pills). */
private val DateNavShape = RoundedCornerShape(8.dp)

/** Preferred square side; when the outer column is narrower, width shrinks (vertical rect). */
private val DateNavSide = 44.dp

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
                status = "Loaded ${LocalDates.formatDisplay(date)}"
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
                day = day?.let { current ->
                    current.copy(todos = listOf(created) + current.todos)
                } ?: api.fetchDay(date)
                status = "Added $title"
                EpdRefresh.requestFullRefresh(view)
            } catch (error: Exception) {
                status = error.message ?: "Could not add task"
            }
        }
    }

    fun runMutation(label: String, action: suspend () -> Unit) {
        loading = true
        status = label
        scope.launch {
            try {
                action()
                day = api.fetchDay(date)
                status = "Loaded ${LocalDates.formatDisplay(date)}"
            } catch (error: Exception) {
                status = error.message ?: "Could not save"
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
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            "Native client for ${BuildConfig.TARGET_DEVICE}. Kaleido 3, ${BuildConfig.KALEIDO_COLOR_COUNT} colors. Data comes from the Rails API.",
            fontSize = 16.sp,
            color = HabitColors.muted,
        )
        Spacer(modifier = Modifier.height(12.dp))
        Text(ClerkConfig.statusMessage(BuildConfig.CLERK_PUBLISHABLE_KEY), fontSize = 16.sp)
        Text("API ${BuildConfig.HABIT_API_BASE_URL}", fontSize = 14.sp, color = HabitColors.muted)
        Spacer(modifier = Modifier.height(16.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
            SectionButton("Dashboard", section == Section.Dashboard, Modifier.weight(1f)) {
                section = Section.Dashboard
            }
            SectionButton("Schedule", section == Section.Schedule, Modifier.weight(1f)) {
                section = Section.Schedule
            }
        }

        Spacer(Modifier.height(16.dp))
        // Prev (17.5%) | date (65%, wraps vertically) | Next (17.5%) — matches web date switcher.
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth(),
        ) {
            DateNavButton("Previous", Modifier.weight(0.175f)) {
                date = LocalDates.shift(date, -1)
                day = null
                EpdRefresh.requestFullRefresh(view)
            }
            Text(
                text = LocalDates.formatDisplay(date),
                fontSize = 22.sp,
                color = HabitColors.ink,
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .weight(0.65f)
                    .padding(horizontal = 4.dp),
            )
            DateNavButton("Next", Modifier.weight(0.175f)) {
                date = LocalDates.shift(date, 1)
                day = null
                EpdRefresh.requestFullRefresh(view)
            }
        }
        Spacer(Modifier.height(8.dp))
        SectionButton("Today", false, Modifier.fillMaxWidth()) {
            date = LocalDates.today()
            day = null
            EpdRefresh.requestFullRefresh(view)
        }
        Spacer(Modifier.height(8.dp))
        SectionButton(if (loading) "Loading" else "Load day", false, Modifier.fillMaxWidth()) {
            if (!loading) loadDay()
        }
        Spacer(modifier = Modifier.height(8.dp))
        Text(status, fontSize = 16.sp)

        Spacer(modifier = Modifier.height(16.dp))
        val payload = day
        if (payload == null) {
            Text("Load the day after sign-in. The screen keeps the last message if a request fails.", fontSize = 16.sp)
        } else if (section == Section.Dashboard) {
            DashboardSection(
                day = payload,
                busy = loading,
                onSetTodoCategory = ::setTodoCategory,
                onAddTodo = ::addTodo,
                onAddFocus = { kind, title ->
                    runMutation("Adding $kind") { api.createFocusItem(date, title, kind) }
                },
            )
        } else {
            ScheduleSection(payload)
        }
    }
}

@Composable
private fun DateNavButton(
    label: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    // Outer weight column sizes both buttons equally; prefer a square, else vertical rect.
    BoxWithConstraints(
        contentAlignment = Alignment.Center,
        modifier = modifier,
    ) {
        val width = min(maxWidth, DateNavSide)
        Text(
            text = label,
            fontSize = 14.sp,
            color = HabitColors.ink,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
                .size(width = width, height = DateNavSide)
                .clip(DateNavShape)
                .border(2.dp, HabitColors.line, DateNavShape)
                .background(HabitColors.paper)
                .clickable(role = Role.Button, onClick = onClick)
                .padding(horizontal = 4.dp, vertical = 8.dp),
        )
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
    busy: Boolean,
    onSetTodoCategory: (Todo, String?) -> Unit,
    onAddTodo: (String, String?) -> Unit,
    onAddFocus: (String, String) -> Unit,
) {
    Text("Wake ${day.wakeAt ?: "—"}  Bed ${day.bedAt ?: "—"}", fontSize = 16.sp)
    Spacer(Modifier.height(12.dp))
    Text("Tasks", fontSize = 20.sp)
    AddTaskForm(onAdd = onAddTodo)
    if (day.todos.isEmpty()) Text("No tasks", fontSize = 16.sp)
    day.todos.forEach { todo ->
        TodoRow(todo = todo, onSelectCategory = { category -> onSetTodoCategory(todo, category) })
    }
    Spacer(modifier.height(12.dp))
    Text("Notes", fontSize = 20.sp)
    if (day.notes.isEmpty()) Text("No notes", fontSize = 16.sp)
    day.notes.forEach { note ->
        Text(note.title?.takeIf { it.isNotBlank() } ?: note.body, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp))
    }

    Spacer(modifier = Modifier.height(12.dp))
    FocusBlock("Excitements", "excitement", "New excitement", day.excitements.map { it.title }, busy, onAddFocus)
    ExerciseFocusBlock(day.exercises.map { it.title }, busy, onAddFocus)
    FocusBlock("Priorities", "priority", "New priority", day.priorities.map { it.title }, busy, onAddFocus)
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
private fun FocusBlock(
    title: String,
    kind: String,
    placeholder: String,
    items: List<String>,
    busy: Boolean,
    onAddFocus: (String, String) -> Unit,
) {
    Text(title, fontSize = 20.sp)
    AddTaskRow(
        placeholder = placeholder,
        enabled = !busy,
        onAdd = { value -> onAddFocus(kind, value) },
    )
    if (items.isEmpty()) Text("None", fontSize = 16.sp)
    items.forEach { Text(it, fontSize = 16.sp, modifier = Modifier.padding(vertical = 4.dp)) }
    Spacer(modifier = Modifier.height(12.dp))
}

@Composable
private fun AddTaskRow(
    placeholder: String,
    enabled: Boolean,
    onAdd: (String) -> Unit,
) {
    var draft by remember { mutableStateOf("") }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        BasicTextField(
            value = draft,
            onValueChange = { draft = it },
            enabled = enabled,
            singleLine = true,
            textStyle = TextStyle(fontSize = 16.sp, color = HabitColors.ink),
            modifier = Modifier
                .weight(1f)
                .heightIn(min = 48.dp)
                .border(1.dp, HabitColors.line)
                .background(HabitColors.paper)
                .padding(horizontal = 12.dp, vertical = 12.dp),
            decorationBox = { inner ->
                Box {
                    if (draft.isEmpty()) {
                        Text(placeholder, fontSize = 16.sp, color = HabitColors.muted)
                    }
                    inner()
                }
            },
        )
        Text(
            text = "Add",
            fontSize = 16.sp,
            color = if (enabled) HabitColors.paper else HabitColors.muted,
            modifier = Modifier
                .heightIn(min = 48.dp)
                .border(2.dp, HabitColors.line)
                .background(if (enabled) HabitColors.forest else HabitColors.paper)
                .clickable(enabled = enabled, role = Role.Button) {
                    val next = draft.trim()
                    if (next.isEmpty()) return@clickable
                    onAdd(next)
                    draft = ""
                }
                .padding(horizontal = 16.dp, vertical = 12.dp),
        )
    }
}

/** Exercise entries match health category schedule bubbles (fill, chip, bold title). */
@Composable
private fun ExerciseFocusBlock(
    items: List<String>,
    busy: Boolean,
    onAddFocus: (String, String) -> Unit,
) {
    Text("Exercises", fontSize = 20.sp, color = HabitColors.ink)
    AddTaskRow(
        placeholder = "New exercise",
        enabled = !busy,
        onAdd = { value -> onAddFocus("exercise", value) },
    )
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
