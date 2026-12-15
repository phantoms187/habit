package com.habit.tracker.dwdavis187.api

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonPrimitive

object ApiErrors {
    private val json = Json { ignoreUnknownKeys = true }

    fun message(status: Int, body: String?): String {
        val text = body?.trim().orEmpty()
        if (text.isEmpty()) return "Request failed ($status)"
        return try {
            val parsed = json.decodeFromString(ApiErrorBody.serializer(), text)
            when (val error = parsed.error) {
                is JsonArray -> error.joinToString(", ") { element ->
                    element.jsonPrimitive.contentOrNull ?: element.toString()
                }.ifBlank { "Request failed ($status)" }
                is JsonPrimitive -> error.contentOrNull?.ifBlank { null } ?: "Request failed ($status)"
                null -> "Request failed ($status)"
                else -> error.toString()
            }
        } catch (_: Exception) {
            "Request failed ($status)"
        }
    }
}
