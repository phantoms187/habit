package com.habit.tracker.api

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
)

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
    @SerialName("wake_at") val wakeAt: String? = null,
    @SerialName("bed_at") val bedAt: String? = null,
    val todos: List<Todo> = emptyList(),
    @SerialName("schedule_items") val scheduleItems: List<ScheduleItem> = emptyList(),
    val notes: List<Note> = emptyList(),
    val excitements: List<FocusItem> = emptyList(),
    val exercises: List<FocusItem> = emptyList(),
    val priorities: List<FocusItem> = emptyList(),
)

@Serializable
data class ApiErrorBody(
    val error: kotlinx.serialization.json.JsonElement? = null,
)
