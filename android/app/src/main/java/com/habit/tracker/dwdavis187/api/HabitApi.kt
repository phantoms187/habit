package com.habit.tracker.dwdavis187.api

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.serializer
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit

fun interface TokenProvider {
    suspend fun token(): String?
}

class HabitApiException(
    val status: Int,
    override val message: String,
) : Exception(message)

/**
 * JSON client for the existing Rails API. Attaches the Clerk session JWT as
 * `Authorization: Bearer`, matching frontend/src/api/client.js.
 */
class HabitApi(
    private val baseUrl: String,
    private val tokens: TokenProvider,
    private val client: OkHttpClient = defaultClient(),
) {
    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
    }

    suspend fun fetchDay(date: String): DayPayload =
        json.decodeFromString(DayPayload.serializer(), request("GET", "/days/$date"))

    suspend fun createTodo(
        date: String,
        title: String,
        category: String? = null,
        categoryColor: String? = null,
    ): Todo {
        val body = buildJsonObject {
            put("date", date)
            put(
                "todo",
                buildJsonObject {
                    put("title", title)
                    if (category != null) put("category", category)
                    if (categoryColor != null) put("category_color", categoryColor)
                },
            )
        }
        return json.decodeFromString(Todo.serializer(), request("POST", "/todos", body))
    }

    suspend fun updateTodo(
        id: Long,
        title: String? = null,
        completed: Boolean? = null,
        position: Int? = null,
        category: String? = null,
        categoryColor: String? = null,
        clearCategory: Boolean = false,
    ): Todo {
        val body = buildJsonObject {
            put(
                "todo",
                buildJsonObject {
                    if (title != null) put("title", title)
                    if (completed != null) put("completed", completed)
                    if (position != null) put("position", position)
                    if (clearCategory) {
                        put("category", kotlinx.serialization.json.JsonNull)
                        put("category_color", kotlinx.serialization.json.JsonNull)
                    } else {
                        if (category != null) put("category", category)
                        if (categoryColor != null) put("category_color", categoryColor)
                    }
                },
            )
        }
        return json.decodeFromString(Todo.serializer(), request("PATCH", "/todos/$id", body))
    }

    suspend fun deleteTodo(id: Long) {
        request("DELETE", "/todos/$id")
    }

    suspend fun createScheduleItem(
        date: String,
        title: String,
        startsAt: String,
        endsAt: String? = null,
        category: String? = null,
        categoryColor: String? = null,
        dailyTask: Boolean = false,
    ): ScheduleItem {
        val body = buildJsonObject {
            put("date", date)
            put(
                "schedule_item",
                buildJsonObject {
                    put("title", title)
                    put("starts_at", startsAt)
                    if (endsAt != null) put("ends_at", endsAt)
                    if (category != null) put("category", category)
                    if (categoryColor != null) put("category_color", categoryColor)
                    put("daily_task", dailyTask)
                },
            )
        }
        return json.decodeFromString(ScheduleItem.serializer(), request("POST", "/schedule_items", body))
    }

    suspend fun updateScheduleItem(id: Long, fields: JsonObject): ScheduleItem {
        val body = buildJsonObject { put("schedule_item", fields) }
        return json.decodeFromString(ScheduleItem.serializer(), request("PATCH", "/schedule_items/$id", body))
    }

    suspend fun deleteScheduleItem(id: Long) {
        request("DELETE", "/schedule_items/$id")
    }

    suspend fun fetchReusableEvents(): List<ReusableEvent> =
        decodeList(request("GET", "/reusable_events"))

    suspend fun createReusableEvent(
        title: String,
        category: String? = null,
        categoryColor: String? = null,
        dailyTask: Boolean = true,
    ): ReusableEvent {
        val body = buildJsonObject {
            put(
                "reusable_event",
                buildJsonObject {
                    put("title", title)
                    if (category != null) put("category", category)
                    if (categoryColor != null) put("category_color", categoryColor)
                    put("daily_task", dailyTask)
                },
            )
        }
        return json.decodeFromString(ReusableEvent.serializer(), request("POST", "/reusable_events", body))
    }

    suspend fun updateReusableEvent(
        id: Long,
        title: String,
        category: String? = null,
        categoryColor: String? = null,
        dailyTask: Boolean = true,
    ): ReusableEvent {
        val body = buildJsonObject {
            put(
                "reusable_event",
                buildJsonObject {
                    put("title", title)
                    if (category != null) put("category", category) else put("category", kotlinx.serialization.json.JsonNull)
                    if (categoryColor != null) put("category_color", categoryColor) else put("category_color", kotlinx.serialization.json.JsonNull)
                    put("daily_task", dailyTask)
                },
            )
        }
        return json.decodeFromString(ReusableEvent.serializer(), request("PATCH", "/reusable_events/$id", body))
    }

    suspend fun deleteReusableEvent(id: Long) {
        request("DELETE", "/reusable_events/$id")
    }

    suspend fun createNote(date: String, title: String?, bodyText: String): Note {
        val body = buildJsonObject {
            put("date", date)
            put(
                "note",
                buildJsonObject {
                    if (title != null) put("title", title)
                    put("body", bodyText)
                },
            )
        }
        return json.decodeFromString(Note.serializer(), request("POST", "/notes", body))
    }

    suspend fun updateNote(id: Long, title: String?, bodyText: String?): Note {
        val body = buildJsonObject {
            put(
                "note",
                buildJsonObject {
                    if (title != null) put("title", title)
                    if (bodyText != null) put("body", bodyText)
                },
            )
        }
        return json.decodeFromString(Note.serializer(), request("PATCH", "/notes/$id", body))
    }

    suspend fun deleteNote(id: Long) {
        request("DELETE", "/notes/$id")
    }

    suspend fun createFocusItem(date: String, title: String, kind: String): FocusItem {
        val body = buildJsonObject {
            put("date", date)
            put(
                "focus_item",
                buildJsonObject {
                    put("title", title)
                    put("kind", kind)
                },
            )
        }
        return json.decodeFromString(FocusItem.serializer(), request("POST", "/focus_items", body))
    }

    suspend fun deleteFocusItem(id: Long) {
        request("DELETE", "/focus_items/$id")
    }

    suspend fun fetchDaysUntil(): List<DaysUntilEntry> =
        decodeList(request("GET", "/days_until_entries"))

    suspend fun createDaysUntil(title: String, date: String): DaysUntilEntry {
        val body = buildJsonObject {
            put("days_until_entry", buildJsonObject {
                put("title", title)
                put("date", date)
            })
        }
        return json.decodeFromString(DaysUntilEntry.serializer(), request("POST", "/days_until_entries", body))
    }

    suspend fun updateDaysUntil(id: Long, title: String, date: String): DaysUntilEntry {
        val body = buildJsonObject {
            put("days_until_entry", buildJsonObject {
                put("title", title)
                put("date", date)
            })
        }
        return json.decodeFromString(DaysUntilEntry.serializer(), request("PATCH", "/days_until_entries/$id", body))
    }

    suspend fun deleteDaysUntil(id: Long) {
        request("DELETE", "/days_until_entries/$id")
    }

    suspend fun fetchDogs(): List<DogActivity> = decodeList(request("GET", "/dogs"))

    suspend fun createDog(title: String): DogActivity {
        val body = buildJsonObject { put("dog", buildJsonObject { put("title", title) }) }
        return json.decodeFromString(DogActivity.serializer(), request("POST", "/dogs", body))
    }

    suspend fun updateDog(id: Long, title: String): DogActivity {
        val body = buildJsonObject { put("dog", buildJsonObject { put("title", title) }) }
        return json.decodeFromString(DogActivity.serializer(), request("PATCH", "/dogs/$id", body))
    }

    suspend fun deleteDog(id: Long) {
        request("DELETE", "/dogs/$id")
    }

    suspend fun fetchTimes(month: String): List<TimesEntry> =
        decodeList(request("GET", "/times_this_month_entries?month=$month"))

    suspend fun createTime(title: String, month: String): TimesEntry {
        val body = buildJsonObject {
            put("times_this_month_entry", buildJsonObject {
                put("title", title)
                put("count", 0)
                put("month", month)
            })
        }
        return json.decodeFromString(TimesEntry.serializer(), request("POST", "/times_this_month_entries?month=$month", body))
    }

    suspend fun updateTime(id: Long, month: String, title: String? = null, count: Int? = null): TimesEntry {
        val body = buildJsonObject {
            put("times_this_month_entry", buildJsonObject {
                if (title != null) put("title", title)
                if (count != null) put("count", count)
                put("month", month)
            })
        }
        return json.decodeFromString(TimesEntry.serializer(), request("PATCH", "/times_this_month_entries/$id?month=$month", body))
    }

    suspend fun deleteTime(id: Long) {
        request("DELETE", "/times_this_month_entries/$id")
    }

    suspend fun fetchRecordings(date: String): List<Recording> =
        decodeList(request("GET", "/recordings?date=$date"))

    suspend fun createRecording(date: String, name: String, mimeType: String, audioBase64: String?): Recording {
        val body = buildJsonObject {
            put("recording", buildJsonObject {
                put("date", date)
                put("name", name)
                put("mime_type", mimeType)
                if (audioBase64 != null) put("data_base64", audioBase64)
            })
        }
        return json.decodeFromString(Recording.serializer(), request("POST", "/recordings", body))
    }

    suspend fun deleteRecording(id: Long) {
        request("DELETE", "/recordings/$id")
    }

    /** Google Calendar status is still a stub on the server and may return 501. */
    suspend fun googleCalendarStatus(): String = request("GET", "/google_calendar/status")

    private inline fun <reified T> decodeList(text: String): List<T> =
        json.decodeFromString(ListSerializer(serializer<T>()), text)

    private suspend fun request(method: String, path: String, body: JsonObject? = null): String =
        withContext(Dispatchers.IO) {
            val url = baseUrl.trimEnd('/') + path
            val builder = Request.Builder()
                .url(url)
                .header("Accept", "application/json")
                .header("Content-Type", "application/json")
            val token = tokens.token()
            if (!token.isNullOrBlank()) {
                builder.header("Authorization", "Bearer $token")
            }
            val requestBody = body?.toString()?.toRequestBody(JSON)
            when (method) {
                "GET" -> builder.get()
                "DELETE" -> builder.delete()
                "POST" -> builder.post(requestBody ?: EMPTY)
                "PATCH" -> builder.patch(requestBody ?: EMPTY)
                else -> error("Unsupported method $method")
            }
            client.newCall(builder.build()).execute().use { response ->
                val text = response.body?.string().orEmpty()
                if (response.code == 204) return@withContext ""
                if (!response.isSuccessful) {
                    throw HabitApiException(response.code, ApiErrors.message(response.code, text))
                }
                text
            }
        }

    companion object {
        private val JSON = "application/json; charset=utf-8".toMediaType()
        private val EMPTY = ByteArray(0).toRequestBody(JSON)

        fun defaultClient(): OkHttpClient =
            OkHttpClient.Builder()
                .connectTimeout(20, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .build()

        fun authorizationHeader(token: String?): String? =
            token?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }
    }
}
