package com.habit.tracker.dwdavis187.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Checkbox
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
import androidx.compose.ui.draw.alpha
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.habit.tracker.dwdavis187.api.HabitApi
import com.habit.tracker.dwdavis187.api.ReusableEvent
import com.habit.tracker.dwdavis187.time.EventDuration
import kotlinx.coroutines.launch

private const val ScheduleChromeAlpha = 0.69f
private val rowShape = RoundedCornerShape(14.dp)

@Composable
internal fun ReusableEventsPanel(
    api: HabitApi,
    dayLabel: String,
    phoneLayout: Boolean,
    onSchedule: (NewScheduleEvent) -> Unit,
    onError: (String) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val confirm = rememberConfirmDelete()
    var events by remember { mutableStateOf<List<ReusableEvent>>(emptyList()) }
    var status by remember { mutableStateOf("Loading reusable events...") }
    var error by remember { mutableStateOf("") }
    var formOpen by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<ReusableEvent?>(null) }
    var scheduling by remember { mutableStateOf<ReusableEvent?>(null) }

    suspend fun reload() {
        status = "Loading reusable events..."
        error = ""
        try {
            events = api.fetchReusableEvents()
            status = ""
        } catch (loadError: Exception) {
            events = emptyList()
            status = ""
            error = loadError.message ?: "Could not load reusable events"
        }
    }

    LaunchedEffect(Unit) { reload() }

    fun closeForm() {
        formOpen = false
        editing = null
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(
            Modifier.fillMaxWidth().padding(bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                "Reusable Events",
                Modifier.weight(1f),
                color = HabitColors.forest,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                fontSize = 22.sp,
            )
            Text(
                if (formOpen) "close" else "Add Reusable",
                color = HabitColors.forest,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                modifier = Modifier.clickable(role = Role.Button) {
                    if (formOpen) closeForm() else {
                        formOpen = true
                        editing = null
                        scheduling = null
                    }
                },
            )
        }
        if (status.isNotBlank()) {
            Text(status, color = HabitColors.muted, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
        }
        if (error.isNotBlank()) {
            Text(error, color = HabitColors.danger, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
        }
        if (events.isEmpty() && status.isBlank() && error.isBlank() && !formOpen) {
            Text(
                "No reusable events yet. Save one here to add it to any day.",
                color = HabitColors.muted,
                fontFamily = FontFamily.SansSerif,
                fontSize = 15.sp,
            )
        }
        Column(Modifier.alpha(ScheduleChromeAlpha), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            events.forEach { event ->
                ReusableEventCard(
                    event = event,
                    dayLabel = dayLabel,
                    phoneLayout = phoneLayout,
                    scheduling = scheduling?.id == event.id,
                    onToggle = {
                        scheduling = if (scheduling?.id == event.id) null else event
                        closeForm()
                    },
                    onEdit = {
                        editing = event
                        formOpen = true
                        scheduling = null
                    },
                    onDelete = {
                        confirm.request(event.title) {
                            scope.launch {
                                try {
                                    api.deleteReusableEvent(event.id)
                                    reload()
                                } catch (saveError: Exception) {
                                    onError(saveError.message ?: "Could not delete reusable event")
                                }
                            }
                        }
                    },
                    onAddToSchedule = { payload ->
                        onSchedule(payload)
                        scheduling = null
                    },
                )
            }
        }
        if (formOpen) {
            ReusableEventForm(
                initial = editing,
                onCancel = { closeForm() },
                onSubmit = { title, category, color, dailyTask ->
                    scope.launch {
                        try {
                            val current = editing
                            if (current == null) {
                                api.createReusableEvent(title, category, color, dailyTask)
                            } else {
                                api.updateReusableEvent(current.id, title, category, color, dailyTask)
                            }
                            closeForm()
                            reload()
                        } catch (saveError: Exception) {
                            onError(saveError.message ?: "Could not save reusable event")
                        }
                    }
                },
            )
        }
        ConfirmDeleteDialog(confirm)
    }
}

@Composable
private fun ReusableEventCard(
    event: ReusableEvent,
    dayLabel: String,
    phoneLayout: Boolean,
    scheduling: Boolean,
    onToggle: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onAddToSchedule: (NewScheduleEvent) -> Unit,
) {
    val fill = namedColor(event.category, event.categoryColor, deep = false)
    val deep = namedColor(event.category, event.categoryColor, deep = true)
    val ink = inkFor(fill)
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            Modifier
                .fillMaxWidth()
                .clip(rowShape)
                .background(Brush.verticalGradient(listOf(fill, deep)))
                .border(1.dp, deep.copy(alpha = 0.55f), rowShape)
                .clickable(role = Role.Button, onClick = onToggle)
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(event.title, color = ink, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                event.category?.takeIf { it.isNotBlank() }?.let { label ->
                    Text(label, color = ink, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
            if (!phoneLayout) {
                Text("Edit", color = ink, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onEdit))
                Text("Delete", color = ink, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onDelete))
            }
        }
        if (scheduling) {
            ReusableTimeForm(
                event = event,
                dayLabel = dayLabel,
                phoneLayout = phoneLayout,
                onCancel = onToggle,
                onEdit = onEdit,
                onDelete = onDelete,
                onSubmit = onAddToSchedule,
            )
        }
    }
}

@Composable
private fun ReusableTimeForm(
    event: ReusableEvent,
    dayLabel: String,
    phoneLayout: Boolean,
    onCancel: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onSubmit: (NewScheduleEvent) -> Unit,
) {
    var start by remember(event.id) { mutableStateOf("") }
    var end by remember(event.id) { mutableStateOf("") }
    var duration by remember(event.id) { mutableStateOf("") }
    var allDay by remember(event.id) { mutableStateOf(false) }
    var formError by remember(event.id) { mutableStateOf("") }

    Column(
        Modifier
            .fillMaxWidth()
            .clip(rowShape)
            .background(HabitColors.cream)
            .border(1.dp, HabitColors.parchment, rowShape)
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            "Add ${event.title} to $dayLabel",
            color = HabitColors.forest,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.SemiBold,
            fontSize = 16.sp,
        )
        if (formError.isNotBlank()) {
            Text(formError, color = HabitColors.danger, fontFamily = FontFamily.SansSerif, fontSize = 14.sp)
        }
        EventTimeFields(
            start = start,
            end = end,
            duration = duration,
            allDay = allDay,
            onStart = { start = it },
            onEnd = { end = it },
            onDuration = { duration = it },
            onAllDay = { allDay = it },
            startLabel = "Start HH:MM",
            endLabel = "End HH:MM",
        )
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(
                "Add to schedule",
                color = HabitColors.forest,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                modifier = Modifier.clickable(role = Role.Button) {
                    formError = ""
                    if (!allDay && start.isBlank()) {
                        formError = "Pick or type a start time."
                        return@clickable
                    }
                    if (!allDay && !validTime(start)) {
                        formError = "Start time must be HH:MM."
                        return@clickable
                    }
                    if (!allDay && EventDuration.isInvalidDuration(duration)) {
                        formError = EventDuration.ERROR
                        return@clickable
                    }
                    val endValue = EventDuration.effectiveEndTime(start, end.trim().ifBlank { null }, duration)
                    if (!allDay && endValue != null && !validTime(endValue)) {
                        formError = "End time must be HH:MM."
                        return@clickable
                    }
                    onSubmit(
                        NewScheduleEvent(
                            title = event.title,
                            startsAt = if (allDay) ALL_DAY_STARTS_AT else start,
                            endsAt = if (allDay) ALL_DAY_ENDS_AT else endValue,
                            category = event.category,
                            categoryColor = event.categoryColor,
                            dailyTask = event.dailyTask,
                        ),
                    )
                },
            )
            Text("Cancel", color = HabitColors.muted, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onCancel))
            if (phoneLayout) {
                Text("Edit", color = HabitColors.forest, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onEdit))
                Text("Delete", color = HabitColors.forest, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onDelete))
            }
        }
    }
}

@Composable
private fun ReusableEventForm(
    initial: ReusableEvent?,
    onCancel: () -> Unit,
    onSubmit: (title: String, category: String?, color: String?, dailyTask: Boolean) -> Unit,
) {
    val initialPreset = initial?.category != null && PRESET_CATEGORIES.contains(initial.category)
    var title by remember(initial?.id) { mutableStateOf(initial?.title.orEmpty()) }
    var dailyTask by remember(initial?.id) { mutableStateOf(initial?.dailyTask ?: true) }
    var category by remember(initial?.id) { mutableStateOf(if (initialPreset) initial?.category.orEmpty() else "") }
    var customCategory by remember(initial?.id) {
        mutableStateOf(if (initial?.category != null && !initialPreset) initial.category.orEmpty() else "")
    }
    var customColor by remember(initial?.id) { mutableStateOf(initial?.categoryColor ?: DEFAULT_CUSTOM_COLOR) }
    var customOpen by remember(initial?.id) { mutableStateOf(initial?.category != null && !initialPreset) }
    var formError by remember(initial?.id) { mutableStateOf("") }
    val selectedCategory = if (customOpen) customCategory.trim() else category

    Column(
        Modifier
            .fillMaxWidth()
            .clip(rowShape)
            .background(HabitColors.cream)
            .border(1.dp, HabitColors.parchment, rowShape)
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (formError.isNotBlank()) {
            Text(formError, color = HabitColors.danger, fontFamily = FontFamily.SansSerif, fontSize = 14.sp)
        }
        Text("Reusable event title", color = HabitColors.bark, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ScheduleField(value = title, onValue = { title = it }, label = "Walk, cook, rest", modifier = Modifier.weight(1f))
            Text(
                if (initial != null) "Save" else "Add reusable",
                color = HabitColors.forest,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                modifier = Modifier.clickable(role = Role.Button) {
                    if (title.trim().isEmpty()) {
                        formError = "Add an event title."
                        return@clickable
                    }
                    val isCustom = customOpen && selectedCategory.isNotEmpty()
                    onSubmit(
                        title.trim(),
                        selectedCategory.ifBlank { null },
                        if (isCustom) normalizeHex(customColor.ifBlank { DEFAULT_CUSTOM_COLOR }) else null,
                        dailyTask,
                    )
                },
            )
            Text("Cancel", color = HabitColors.muted, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.clickable(role = Role.Button, onClick = onCancel))
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Checkbox(checked = dailyTask, onCheckedChange = { dailyTask = it })
            Text("daily task", color = HabitColors.bark, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        }
        Text("Category", color = HabitColors.bark, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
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
                ScheduleField(value = customCategory, onValue = { customCategory = it.take(40) }, label = "Type a category", modifier = Modifier.weight(1f))
                ScheduleField(value = customColor, onValue = { customColor = it }, label = "#RRGGBB", modifier = Modifier.width(110.dp), keyboard = KeyboardType.Ascii)
            }
        }
    }
}
