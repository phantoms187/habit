package com.habit.tracker.dwdavis187.api

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class DayPayloadTest {
    private val json = Json { ignoreUnknownKeys = true }

    @Test
    fun parsesDayPayloadFromRails() {
        val body = """
            {
              "id": 9,
              "date": "2026-12-10",
              "todos": [{"id": 1, "title": "Walk", "completed": false, "position": 0, "category": "dogs", "category_color": null}],
              "schedule_items": [{
                "id": 2,
                "title": "Deep work",
                "starts_at": "09:00",
                "ends_at": "11:30",
                "category": "work",
                "category_color": "#1B4332",
                "google_event_id": null,
                "sync_origin": "habit"
              }],
              "notes": [{"id": 3, "title": "Intention", "body": "Start", "updated_at": "2026-12-10T12:00:00Z"}],
              "excitements": [],
              "exercises": [{"id": 4, "kind": "exercise", "title": "Stretch", "position": 0}],
              "priorities": []
            }
        """.trimIndent()

        val day = json.decodeFromString(DayPayload.serializer(), body)
        assertEquals(9L, day.id)
        assertEquals("Walk", day.todos.single().title)
        assertEquals("dogs", day.todos.single().category)
        assertNull(day.todos.single().categoryColor)
        assertEquals("work", day.scheduleItems.single().category)
        assertEquals("#1B4332", day.scheduleItems.single().categoryColor)
        assertEquals("habit", day.scheduleItems.single().syncOrigin)
        assertEquals("Stretch", day.exercises.single().title)
        assertEquals("Intention", day.notes.single().title)
    }

    @Test
    fun excludesDailyTasksFromCalendarEvents() {
        val event = json.decodeFromString(ScheduleItem.serializer(), """{"id": 1, "title": "Meeting", "starts_at": "09:00"}""")
        val task = json.decodeFromString(
            ScheduleItem.serializer(),
            """{"id": 2, "title": "Water plants", "starts_at": "10:00", "daily_task": true}""",
        )
        assertEquals(false, event.dailyTask)
        assertEquals(true, task.dailyTask)
        assertEquals(listOf(event), listOf(event, task).calendarEvents())
    }

    @Test
    fun parsesReusableEventsAndDefaultsDailyTask() {
        val event = json.decodeFromString(
            ReusableEvent.serializer(),
            """{"id": 4, "title": "Walk", "category": "dogs", "category_color": null}""",
        )
        assertEquals("Walk", event.title)
        assertEquals("dogs", event.category)
        assertEquals(true, event.dailyTask)
        val calendar = json.decodeFromString(
            ReusableEvent.serializer(),
            """{"id": 5, "title": "Standup", "daily_task": false}""",
        )
        assertEquals(false, calendar.dailyTask)
    }

    @Test
    fun mapsApiErrors() {
        assertEquals("Title can't be blank", ApiErrors.message(422, """{"error":["Title can't be blank"]}"""))
        assertEquals("Sign in required", ApiErrors.message(401, """{"error":"Sign in required"}"""))
        assertEquals("Request failed (503)", ApiErrors.message(503, ""))
        assertEquals("Request failed (500)", ApiErrors.message(500, "not-json"))
    }

    @Test
    fun buildsBearerHeader() {
        assertEquals("Bearer session-token", HabitApi.authorizationHeader("session-token"))
        assertNull(HabitApi.authorizationHeader(" "))
        assertNull(HabitApi.authorizationHeader(null))
    }
}
