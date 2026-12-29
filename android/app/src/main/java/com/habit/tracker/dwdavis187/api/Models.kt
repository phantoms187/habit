package com.habit.tracker.dwdavis187.api

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Todo(
    val id: Long,
    val title: String,
    val completed: Boolean = false,
    val position: Int = 0,
    val category: String? = null,
    @SerialName("category_color") val categoryColor: String? = null,
)

@Serializable
data class ScheduleItem(
    val id: Long,
    val title: String,
    @SerialName("starts_at") val startsAt: String,
    @SerialName("ends_at") val endsAt: String? = null,
    val category: String? = null,
    @SerialName("category_color") val categoryColor: String? = null,
    @SerialName("google_event_id") val googleEventId: String? = null,
    @SerialName("sync_origin") val syncOrigin: String? = null,
    @SerialName("daily_task") val dailyTask: Boolean = false,
)

/** Items shown on weekly and monthly calendars; daily tasks stay on the daily view. */
fun List<ScheduleItem>.calendarEvents(): List<ScheduleItem> = filterNot { it.dailyTask }

@Serializable
data class Note(
    val id: Long,
    val title: String? = null,
    val body: String,
    @SerialName("updated_at") val updatedAt: String? = null,
)

@Serializable
data class FocusItem(
    val id: Long,
    val kind: String,
    val title: String,
    val position: Int = 0,
)

@Serializable
data class DayPayload(
    val id: Long,
    val date: String,
    val todos: List<Todo> = emptyList(),
    @SerialName("schedule_items") val scheduleItems: List<ScheduleItem> = emptyList(),
    val notes: List<Note> = emptyList(),
    val excitements: List<FocusItem> = emptyList(),
    val exercises: List<FocusItem> = emptyList(),
    val priorities: List<FocusItem> = emptyList(),
)

@Serializable
data class ReusableEvent(
    val id: Long,
    val title: String,
    val category: String? = null,
    @SerialName("category_color") val categoryColor: String? = null,
    @SerialName("daily_task") val dailyTask: Boolean = true,
)

@Serializable
data class DaysUntilEntry(
    val id: Long,
    val title: String,
    val date: String,
)

@Serializable
data class DogActivity(
    val id: Long,
    val title: String,
)

@Serializable
data class TimesEntry(
    val id: Long,
    val title: String,
    val count: Int = 0,
    val month: String? = null,
)

@Serializable
data class Recording(
    val id: Long,
    val name: String,
    @SerialName("mime_type") val mimeType: String = "audio/webm",
    val date: String,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("byte_size") val byteSize: Int = 0,
)

@Serializable
data class ApiErrorBody(
    val error: kotlinx.serialization.json.JsonElement? = null,
)
