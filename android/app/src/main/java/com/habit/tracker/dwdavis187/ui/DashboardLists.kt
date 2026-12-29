package com.habit.tracker.dwdavis187.ui

import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.DatePicker
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.ui.window.Dialog
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.habit.tracker.dwdavis187.api.DayPayload
import com.habit.tracker.dwdavis187.api.DaysUntilEntry
import com.habit.tracker.dwdavis187.api.DogActivity
import com.habit.tracker.dwdavis187.api.HabitApi
import com.habit.tracker.dwdavis187.api.Recording
import com.habit.tracker.dwdavis187.api.TimesEntry
import com.habit.tracker.dwdavis187.api.Todo
import com.habit.tracker.dwdavis187.time.DaysUntilMath
import com.habit.tracker.dwdavis187.time.LocalDates
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

private val cardShape = RoundedCornerShape(22.dp)
private val rowShape = RoundedCornerShape(14.dp)

/** Matches web DailyBoardGrid ≥900px three-column layout. */
private val DailyBoardWideMin = 900.dp

/** Locked health category pastels — exercise rows reuse this surface (web EntryList). */
private object HealthCategoryStyle {
    val fill = Color(0xFFF0E4A8)
    val deepFill = Color(0xFFD4C86A)
    val ink = HabitColors.forest
}

/** Shared with web `categories.js` / schedule bubbles — task rows use the same fills. */
private object CategoryPastels {
    val defaultFill = Color(0xFFDECDB8)
    val defaultDeep = Color(0xFFC4B090)

    fun fill(category: String?, custom: String?): Color =
        parseHexColor(custom) ?: when (category?.lowercase(java.util.Locale.US)) {
            "work" -> Color(0xFFEEC4D6)
            "dogs" -> Color(0xFF6BE0DB)
            "music" -> Color(0xFFF0C080)
            "health" -> Color(0xFFF0E4A8)
            "growth" -> Color(0xFFB8DCB0)
            // Uncategorized matches schedule parchment gradient; unnamed custom → #D6D6D6.
            else -> if (category.isNullOrBlank()) Color(0xFFE8DCC8) else Color(0xFFD6D6D6)
        }

    fun deep(category: String?, custom: String?): Color =
        parseHexColor(custom) ?: when (category?.lowercase(java.util.Locale.US)) {
            "work" -> Color(0xFFD992B0)
            "dogs" -> Color(0xFF6BE0DB)
            "music" -> Color(0xFFEBA85F)
            "health" -> Color(0xFFD4C86A)
            "growth" -> Color(0xFF8FC48A)
            else -> if (category.isNullOrBlank()) defaultFill else Color(0xFFD6D6D6)
        }

    private fun parseHexColor(value: String?): Color? {
        val hex = value?.trim()?.removePrefix("#") ?: return null
        if (!Regex("""^[0-9a-fA-F]{6}$""").matches(hex)) return null
        return Color(0xFF000000 or hex.toLong(16))
    }

    fun ink(fill: Color): Color {
        val luminance = (0.299f * fill.red + 0.587f * fill.green + 0.114f * fill.blue)
        return if (luminance > 0.45f) HabitColors.forest else HabitColors.white
    }
}

@Composable
fun DailyDashboard(
    api: HabitApi,
    date: String,
    day: DayPayload?,
    onReloadDay: suspend () -> Unit,
    onError: (String) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val month = LocalDates.today().take(7)
    var daysUntil by remember { mutableStateOf<List<DaysUntilEntry>>(emptyList()) }
    var dogs by remember { mutableStateOf<List<DogActivity>>(emptyList()) }
    var times by remember { mutableStateOf<List<TimesEntry>>(emptyList()) }
    var recordings by remember { mutableStateOf<List<Recording>>(emptyList()) }

    suspend fun reloadLists() {
        daysUntil = api.fetchDaysUntil()
        dogs = api.fetchDogs()
        times = api.fetchTimes(month)
        recordings = api.fetchRecordings(date)
    }

    LaunchedEffect(date) {
        try {
            reloadLists()
        } catch (loadError: Exception) {
            onError(loadError.message ?: "Could not load the dashboard")
        }
    }

    fun save(block: suspend () -> Unit) {
        scope.launch {
            try {
                block()
                onReloadDay()
                reloadLists()
            } catch (saveError: Exception) {
                onError(saveError.message ?: "Could not save")
            }
        }
    }

    val excitementCard: @Composable () -> Unit = {
        TitleListCard(
            title = "I'm Excited about:",
            subtitle = null,
            addLabel = "Add Excitement +",
            empty = "No excitement yet.",
            fieldLabel = "Excitement today",
            items = day?.excitements?.map { it.id to it.title }.orEmpty(),
            onAdd = { title -> save { api.createFocusItem(date, title, "excitement") } },
            onRemove = { id -> save { api.deleteFocusItem(id) } },
        )
    }
    val tasksCard: @Composable () -> Unit = {
        TaskEditorCard(
            todos = day?.todos.orEmpty(),
            onAdd = { title, category, color -> save { api.createTodo(date, title, category, color) } },
            onToggle = { todo -> save { api.updateTodo(todo.id, completed = !todo.completed) } },
            onRemove = { id -> save { api.deleteTodo(id) } },
        )
    }
    val notesCard: @Composable () -> Unit = {
        NoteEditorCard(
            notes = day?.notes?.map { note ->
                NoteRow(note.id, note.title.orEmpty(), note.body)
            }.orEmpty(),
            onAdd = { title, body -> save { api.createNote(date, title.ifBlank { null }, body) } },
            onRemove = { id -> save { api.deleteNote(id) } },
        )
    }
    val prioritiesCard: @Composable () -> Unit = {
        TitleListCard(
            title = "Priorities",
            subtitle = "What are we getting done today?",
            addLabel = "Add Priority +",
            empty = "No priorities yet.",
            fieldLabel = "New priority",
            items = day?.priorities?.map { it.id to it.title }.orEmpty(),
            onAdd = { title -> save { api.createFocusItem(date, title, "priority") } },
            onRemove = { id -> save { api.deleteFocusItem(id) } },
        )
    }
    val exerciseCard: @Composable () -> Unit = {
        ExerciseListCard(
            items = day?.exercises?.map { it.id to it.title }.orEmpty(),
            onAdd = { title -> save { api.createFocusItem(date, title, "exercise") } },
            onRemove = { id -> save { api.deleteFocusItem(id) } },
        )
    }
    val recordingsCard: @Composable () -> Unit = {
        RecordingsCard(
            date = date,
            recordings = recordings,
            onAdd = { name, mime, audio -> save { api.createRecording(date, name, mime, audio) } },
            onRemove = { id -> save { api.deleteRecording(id) } },
        )
    }
    val daysUntilCard: @Composable () -> Unit = {
        DaysUntilEditor(
            fromDate = date,
            entries = daysUntil,
            onAdd = { title, target -> save { api.createDaysUntil(title, target) } },
            onEdit = { id, title, target -> save { api.updateDaysUntil(id, title, target) } },
            onRemove = { id -> save { api.deleteDaysUntil(id) } },
        )
    }
    val dogsCard: @Composable () -> Unit = {
        DogsEditor(
            dogs = dogs,
            onAdd = { title -> save { api.createDog(title) } },
            onEdit = { id, title -> save { api.updateDog(id, title) } },
            onRemove = { id -> save { api.deleteDog(id) } },
        )
    }
    val timesCard: @Composable () -> Unit = {
        TimesEditor(
            entries = times,
            onAdd = { title -> save { api.createTime(title, month) } },
            onCount = { entry, count ->
                if (count != entry.count) {
                    save {
                        val saved = api.updateTime(entry.id, month, count = count)
                        times = times.map { if (it.id == saved.id) saved else it }
                    }
                }
            },
            onRemove = { id -> save { api.deleteTime(id) } },
        )
    }

    // Web DailyBoard: Excited/Tasks/Notes | Priorities/Exercise/Recordings | Days until/Dogs/Times
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        if (maxWidth >= DailyBoardWideMin) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(24.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Column(
                    Modifier.weight(1.15f),
                    verticalArrangement = Arrangement.spacedBy(24.dp),
                ) {
                    excitementCard()
                    tasksCard()
                    notesCard()
                }
                Column(
                    Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(24.dp),
                ) {
                    prioritiesCard()
                    exerciseCard()
                    recordingsCard()
                }
                Column(
                    Modifier.weight(0.95f),
                    verticalArrangement = Arrangement.spacedBy(24.dp),
                ) {
                    daysUntilCard()
                    dogsCard()
                    timesCard()
                }
            }
        } else {
            Column(
                Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(24.dp),
            ) {
                excitementCard()
                tasksCard()
                notesCard()
                prioritiesCard()
                exerciseCard()
                recordingsCard()
                daysUntilCard()
                dogsCard()
                timesCard()
            }
        }
    }
}

private data class NoteRow(val id: Long, val title: String, val body: String)

@Composable
private fun TitleListCard(
    title: String,
    subtitle: String?,
    addLabel: String,
    empty: String,
    fieldLabel: String,
    items: List<Pair<Long, String>>,
    onAdd: (String) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    BoardCard(title, subtitle, if (open) "close" else addLabel, { open = !open; draft = "" }) {
        if (items.isEmpty() && !open) EmptyLine(empty)
        items.forEach { (id, label) ->
            ItemRow(label, onRemove = { confirm.request(label) { onRemove(id) } })
        }
        if (open) {
            DraftField(draft, fieldLabel, { draft = it }) {
                val next = draft.trim()
                if (next.isNotEmpty()) {
                    onAdd(next)
                    draft = ""
                    open = false
                }
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

/** Exercise entries match health category schedule bubbles (fill, chip, bold title). */
@Composable
private fun ExerciseListCard(
    items: List<Pair<Long, String>>,
    onAdd: (String) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    BoardCard(
        title = "Exercise",
        subtitle = "ripped yet?",
        action = if (open) "close" else "Add Exercise +",
        onAction = { open = !open; draft = "" },
    ) {
        if (items.isEmpty() && !open) EmptyLine("No exercise chosen yet.")
        items.forEach { (id, label) ->
            ExerciseHealthEntry(title = label, onRemove = { confirm.request(label) { onRemove(id) } })
        }
        if (open) {
            DraftField(draft, "Exercise for the day", { draft = it }) {
                val next = draft.trim()
                if (next.isNotEmpty()) {
                    onAdd(next)
                    draft = ""
                    open = false
                }
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

@Composable
private fun ExerciseHealthEntry(title: String, onRemove: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(rowShape)
            .border(1.dp, HealthCategoryStyle.deepFill.copy(alpha = 0.55f), rowShape)
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(HealthCategoryStyle.fill, HealthCategoryStyle.deepFill),
                ),
            )
            .padding(horizontal = 10.dp, vertical = 8.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                text = title,
                modifier = Modifier.weight(1f),
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.SansSerif,
                color = HealthCategoryStyle.ink,
            )
            RemoveButton(onRemove)
        }
        Spacer(Modifier.height(6.dp))
        Text(
            text = "exercise",
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.SansSerif,
            color = HealthCategoryStyle.ink,
            modifier = Modifier
                .align(Alignment.Start)
                .border(1.dp, HealthCategoryStyle.ink, RoundedCornerShape(8.dp))
                .background(HealthCategoryStyle.fill, RoundedCornerShape(8.dp))
                .padding(horizontal = 8.dp, vertical = 3.dp),
        )
    }
}

@Composable
private fun TaskEditorCard(
    todos: List<Todo>,
    onAdd: (String, String?, String?) -> Unit,
    onToggle: (Todo) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("") }
    var customCategory by remember { mutableStateOf("") }
    var customColor by remember { mutableStateOf(DEFAULT_CUSTOM_COLOR) }
    var customOpen by remember { mutableStateOf(false) }
    val confirm = rememberConfirmDelete()
    BoardCard("Tasks", "Keep the list short enough to finish", if (open) "close" else "Add Task +", {
        open = !open
        draft = ""
        category = ""
        customCategory = ""
        customColor = DEFAULT_CUSTOM_COLOR
        customOpen = false
    }) {
        if (todos.isEmpty() && !open) EmptyLine("No todos yet. Add one small thing.")
        todos.forEach { todo ->
            TaskCategoryEntry(todo = todo, onToggle = { onToggle(todo) }, onRemove = { confirm.request(todo.title) { onRemove(todo.id) } })
        }
        if (open) {
            DraftField(draft, "New todo", { draft = it }) {
                val next = draft.trim()
                if (next.isNotEmpty()) {
                    val selected = if (customOpen) customCategory.trim() else category
                    val isCustom = customOpen && selected.isNotEmpty()
                    onAdd(
                        next,
                        selected.ifBlank { null },
                        if (isCustom) normalizeHex(customColor.ifBlank { DEFAULT_CUSTOM_COLOR }) else null,
                    )
                    draft = ""
                    category = ""
                    customCategory = ""
                    customOpen = false
                    open = false
                }
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                PRESET_CATEGORIES.forEach { name ->
                    CategoryChip(name, !customOpen && category == name) {
                        category = name
                        customOpen = false
                        customCategory = ""
                        customColor = DEFAULT_CUSTOM_COLOR
                    }
                }
                CategoryChip("+", customOpen, label = "Add custom category") {
                    category = ""
                    customOpen = true
                }
            }
            if (customOpen) {
                DraftField(customCategory, "Type a category", { customCategory = it.take(40) }) {}
                DraftField(customColor, "#RRGGBB", { customColor = it }, keyboard = KeyboardType.Ascii) {}
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

/** Task rows match schedule bubbles: full category gradient surface + outline chip. */
@Composable
private fun TaskCategoryEntry(todo: Todo, onToggle: () -> Unit, onRemove: () -> Unit) {
    val fill = CategoryPastels.fill(todo.category, todo.categoryColor)
    val deep = CategoryPastels.deep(todo.category, todo.categoryColor)
    val ink = CategoryPastels.ink(fill)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(rowShape)
            .border(1.dp, deep.copy(alpha = 0.55f), rowShape)
            .background(brush = Brush.verticalGradient(colors = listOf(fill, deep)))
            .padding(horizontal = 10.dp, vertical = 8.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                Modifier
                    .weight(1f)
                    .clickable(onClick = onToggle),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                BoxCheck(todo.completed)
                Text(
                    text = todo.title,
                    color = if (todo.completed) HabitColors.muted else ink,
                    fontFamily = FontFamily.SansSerif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    textDecoration = if (todo.completed) TextDecoration.LineThrough else TextDecoration.None,
                )
            }
            RemoveButton(onRemove)
        }
        if (!todo.category.isNullOrBlank()) {
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = todo.category,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.SansSerif,
                color = ink,
                modifier = Modifier
                    .align(Alignment.Start)
                    .border(1.dp, ink, RoundedCornerShape(8.dp))
                    .background(fill, RoundedCornerShape(8.dp))
                    .padding(horizontal = 8.dp, vertical = 3.dp),
            )
        }
    }
}

@Composable
private fun NoteEditorCard(
    notes: List<NoteRow>,
    onAdd: (String, String) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    BoardCard("Notes", "Leave a trail for tomorrow", if (open) "close" else "Add Note +", {
        open = !open
        title = ""
        body = ""
    }) {
        if (notes.isEmpty() && !open) EmptyLine("No notes yet.")
        notes.forEach { note ->
            ItemRow(note.title.ifBlank { note.body }, detail = if (note.title.isBlank()) null else note.body, onRemove = { confirm.request(note.title.ifBlank { note.body }) { onRemove(note.id) } })
        }
        if (open) {
            DraftField(title, "Title", { title = it }) {}
            DraftField(body, "Note", { body = it }) {
                val nextBody = body.trim()
                if (nextBody.isNotEmpty()) {
                    onAdd(title.trim(), nextBody)
                    title = ""
                    body = ""
                    open = false
                }
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

@Composable
private fun RecordingsCard(
    date: String,
    recordings: List<Recording>,
    onAdd: (String, String, String?) -> Unit,
    onRemove: (Long) -> Unit,
) {
    val context = LocalContext.current
    val confirm = rememberConfirmDelete()
    var open by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: return@rememberLauncherForActivityResult
        val mime = context.contentResolver.getType(uri) ?: "audio/webm"
        val label = name.trim().ifBlank { "Recording" }
        onAdd(label, mime, Base64.encodeToString(bytes, Base64.NO_WRAP))
        name = ""
        open = false
    }
    BoardCard("Recordings", "Capture a voice note for the day", if (open) "close" else "Add recording +", {
        open = !open
        name = ""
    }) {
        if (recordings.isEmpty() && !open) EmptyLine("No recordings yet.")
        recordings.forEach { recording ->
            val detail = if (recording.byteSize > 0) "${recording.byteSize} bytes" else "Saved for $date"
            ItemRow(recording.name, detail = detail, onRemove = { confirm.request(recording.name) { onRemove(recording.id) } })
        }
        if (open) {
            DraftField(name, "Recording name", { name = it }) {
                val next = name.trim()
                if (next.isNotEmpty()) {
                    onAdd(next, "audio/webm", null)
                    name = ""
                    open = false
                }
            }
            Text(
                "Upload audio",
                color = HabitColors.forest,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                modifier = Modifier.clickable { picker.launch("audio/*") },
            )
        }
    }
    ConfirmDeleteDialog(confirm)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DaysUntilEditor(
    fromDate: String,
    entries: List<DaysUntilEntry>,
    onAdd: (String, String) -> Unit,
    onEdit: (Long, String, String) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var dialogOpen by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<Long?>(null) }
    var title by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    val editingEntry = entries.firstOrNull { it.id == editing }
    BoardCard("Days until", null, if (dialogOpen) "close" else "Add countdown +", {
        dialogOpen = !dialogOpen
        editing = null
        title = ""
    }) {
        if (entries.isEmpty() && !dialogOpen) EmptyLine("Nothing on the horizon.")
        entries.forEach { entry ->
            val days = DaysUntilMath.calendarDaysUntil(fromDate, entry.date)
            ItemRow(
                DaysUntilMath.formatDaysUntilLine(entry.title, days),
                onEdit = {
                    editing = entry.id
                    title = entry.title
                    dialogOpen = true
                },
                onRemove = { confirm.request(entry.title) { onRemove(entry.id) } },
            )
        }
    }
    if (dialogOpen) {
        CountdownDialog(
            title = title,
            onTitle = { title = it },
            initialDate = editingEntry?.date,
            onDismiss = {
                dialogOpen = false
                editing = null
                title = ""
            },
            onSave = { iso ->
                val nextTitle = title.trim()
                if (nextTitle.isEmpty()) return@CountdownDialog
                val id = editing
                if (id == null) onAdd(nextTitle, iso) else onEdit(id, nextTitle, iso)
                dialogOpen = false
                editing = null
                title = ""
            },
        )
    }
    ConfirmDeleteDialog(confirm)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CountdownDialog(
    title: String,
    onTitle: (String) -> Unit,
    initialDate: String?,
    onDismiss: () -> Unit,
    onSave: (String) -> Unit,
) {
    val pickerState = rememberDatePickerState(initialSelectedDateMillis = initialDate?.let(::isoToUtcMillis))
    val selected = pickerState.selectedDateMillis
    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = HabitColors.paper,
            modifier = Modifier.padding(12.dp),
        ) {
            Column(
                Modifier
                    .heightIn(max = 640.dp)
                    .verticalScroll(rememberScrollState())
                    .padding(bottom = 8.dp),
            ) {
                OutlinedTextField(
                    value = title,
                    onValueChange = onTitle,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp, vertical = 12.dp),
                    label = { Text("What's the date for?") },
                    singleLine = true,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = HabitColors.moss,
                        unfocusedBorderColor = HabitColors.parchment,
                        focusedTextColor = HabitColors.ink,
                        unfocusedTextColor = HabitColors.ink,
                        cursorColor = HabitColors.forest,
                    ),
                )
                DatePicker(state = pickerState, showModeToggle = true)
                Row(
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp),
                    horizontalArrangement = Arrangement.End,
                ) {
                    TextButton(onClick = onDismiss) { Text("Cancel") }
                    TextButton(
                        onClick = {
                            val millis = pickerState.selectedDateMillis ?: return@TextButton
                            onSave(utcMillisToIso(millis))
                        },
                        enabled = title.trim().isNotEmpty() && selected != null,
                    ) {
                        Text("Save")
                    }
                }
            }
        }
    }
}

private fun utcMillisToIso(millis: Long): String =
    Instant.ofEpochMilli(millis).atZone(ZoneOffset.UTC).toLocalDate().toString()

private fun isoToUtcMillis(iso: String): Long? =
    runCatching { LocalDate.parse(iso).atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli() }.getOrNull()

@Composable
private fun CountButton(label: String, description: String, onClick: () -> Unit) {
    Box(
        Modifier
            .size(48.dp)
            .clip(RoundedCornerShape(12.dp))
            .semantics { contentDescription = description }
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = HabitColors.forest, fontSize = 22.sp)
    }
}

@Composable
private fun DogsEditor(
    dogs: List<DogActivity>,
    onAdd: (String) -> Unit,
    onEdit: (Long, String) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<Long?>(null) }
    var title by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    BoardCard("Dogs", null, if (open) "close" else "Add activity +", {
        open = !open
        editing = null
        title = ""
    }) {
        if (dogs.isEmpty() && !open) EmptyLine("No dog activities yet.")
        dogs.forEach { dog ->
            ItemRow(dog.title, onEdit = {
                editing = dog.id
                title = dog.title
                open = true
            }, onRemove = { confirm.request(dog.title) { onRemove(dog.id) } })
        }
        if (open) {
            DraftField(title, "Activity", { title = it }) {
                val next = title.trim()
                if (next.isNotEmpty()) {
                    val id = editing
                    if (id == null) onAdd(next) else onEdit(id, next)
                    open = false
                    editing = null
                    title = ""
                }
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

@Composable
private fun TimesEditor(
    entries: List<TimesEntry>,
    onAdd: (String) -> Unit,
    onCount: (TimesEntry, Int) -> Unit,
    onRemove: (Long) -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    var title by remember { mutableStateOf("") }
    val confirm = rememberConfirmDelete()
    BoardCard("Times this month", null, if (open) "close" else "Add tracker +", {
        open = !open
        title = ""
    }) {
        if (entries.isEmpty() && !open) EmptyLine("No trackers yet.")
        entries.forEach { entry ->
            Row(
                Modifier.fillMaxWidth().clip(rowShape).background(HabitColors.cream).border(1.dp, HabitColors.parchment, rowShape).padding(14.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(entry.title, Modifier.weight(1f), color = HabitColors.forest, fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
                CountButton("−", "Decrease ${entry.title}") {
                    onCount(entry, (entry.count - 1).coerceAtLeast(0))
                }
                Text(
                    entry.count.toString(),
                    Modifier.widthIn(min = 24.dp),
                    color = HabitColors.ink,
                    fontFamily = FontFamily.SansSerif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp,
                )
                CountButton("+", "Increase ${entry.title}") {
                    onCount(entry, entry.count + 1)
                }
                RemoveButton { confirm.request(entry.title) { onRemove(entry.id) } }
            }
        }
        if (open) {
            DraftField(title, "Tracker", { title = it }) {
                val next = title.trim()
                if (next.isNotEmpty()) {
                    onAdd(next)
                    title = ""
                    open = false
                }
            }
        }
    }
    ConfirmDeleteDialog(confirm)
}

@Composable
private fun BoardCard(
    title: String,
    subtitle: String?,
    action: String,
    onAction: () -> Unit,
    content: @Composable () -> Unit,
) {
    Column(
        Modifier
            .fillMaxWidth()
            .shadow(10.dp, cardShape, ambientColor = Color(0x1F1B4332), spotColor = Color(0x1F1B4332))
            .clip(cardShape)
            .background(HabitColors.white)
            .border(1.dp, HabitColors.parchment, cardShape)
            .padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.Top) {
            Text(title, Modifier.weight(1f), color = HabitColors.forest, fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold, fontSize = 25.sp, lineHeight = 30.sp)
            Text(action, color = HabitColors.forest, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(onClick = onAction))
        }
        if (!subtitle.isNullOrBlank()) {
            Text(subtitle, color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 16.sp)
        }
        content()
    }
}

@Composable
private fun ItemRow(label: String, detail: String? = null, onEdit: (() -> Unit)? = null, onRemove: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(rowShape).background(HabitColors.cream).border(1.dp, HabitColors.parchment, rowShape).padding(14.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(label, color = HabitColors.forest, fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
            if (!detail.isNullOrBlank()) {
                Text(detail, color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 14.sp)
            }
        }
        if (onEdit != null) {
            EditButton(onEdit)
        }
        RemoveButton(onRemove)
    }
}

@Composable
private fun EditButton(onEdit: () -> Unit) {
    Icon(
        imageVector = Icons.Filled.Edit,
        contentDescription = "Edit",
        tint = HabitColors.moss,
        // Pencil fills its box more than × at 22.sp — shrink to match delete glyph.
        modifier = Modifier
            .size(18.dp)
            .clickable(role = Role.Button, onClick = onEdit),
    )
}

@Composable
private fun RemoveButton(onRemove: () -> Unit) {
    // Brand dark green — matches web remove chrome / forest titles (not danger red).
    Text(
        "×",
        color = HabitColors.forest,
        fontSize = 22.sp,
        modifier = Modifier.clickable(role = Role.Button, onClick = onRemove),
    )
}

@Composable
private fun BoxCheck(checked: Boolean) {
    androidx.compose.foundation.layout.Box(
        Modifier.size(18.dp).border(2.dp, HabitColors.forest, RoundedCornerShape(3.dp)).background(if (checked) HabitColors.forest else Color.Transparent),
        contentAlignment = Alignment.Center,
    ) {
        if (checked) Text("✓", color = HabitColors.white, fontSize = 12.sp)
    }
}

@Composable
private fun EmptyLine(text: String) {
    Text(text, color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
}

@Composable
private fun DraftField(
    value: String,
    label: String,
    onValue: (String) -> Unit,
    keyboard: KeyboardType = KeyboardType.Text,
    onSave: () -> Unit,
) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
            value = value,
            onValueChange = onValue,
            modifier = Modifier.weight(1f),
            label = { Text(label) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = keyboard),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = HabitColors.moss,
                unfocusedBorderColor = HabitColors.parchment,
                focusedTextColor = HabitColors.ink,
                unfocusedTextColor = HabitColors.ink,
                cursorColor = HabitColors.forest,
            ),
        )
        Text("✓", color = HabitColors.forest, fontSize = 22.sp, modifier = Modifier.clickable(onClick = onSave))
    }
}
