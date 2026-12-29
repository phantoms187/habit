package com.habit.tracker.dwdavis187.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.habit.tracker.dwdavis187.time.EventDuration

/**
 * Start time, end time and an optional duration. While a duration is entered it
 * drives the end time, matching web EventTimeFields.
 */
@Composable
internal fun EventTimeFields(
    start: String,
    end: String,
    duration: String,
    allDay: Boolean,
    onStart: (String) -> Unit,
    onEnd: (String) -> Unit,
    onDuration: (String) -> Unit,
    onAllDay: (Boolean) -> Unit,
    startLabel: String = "Start HH:MM",
    endLabel: String = "End HH:MM",
) {
    val driven = EventDuration.hasDuration(duration)
    val shownEnd = if (allDay) {
        ""
    } else {
        EventDuration.effectiveEndTime(start, end, duration).orEmpty()
    }
    val showHint = !allDay && EventDuration.isInvalidDuration(duration)

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ScheduleField(
                value = if (allDay) "" else start,
                onValue = { next ->
                    onStart(next)
                    if (driven) {
                        EventDuration.endTimeFromDuration(next, duration)?.let(onEnd)
                    }
                },
                label = startLabel,
                modifier = Modifier.weight(1f),
                enabled = !allDay,
                keyboard = KeyboardType.Ascii,
            )
            ScheduleField(
                value = shownEnd,
                onValue = onEnd,
                label = endLabel,
                modifier = Modifier.weight(1f),
                enabled = !allDay && !driven,
                keyboard = KeyboardType.Ascii,
            )
        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ScheduleField(
                value = if (allDay) "" else duration,
                onValue = onDuration,
                label = "Duration",
                modifier = Modifier.weight(1f),
                enabled = !allDay,
                keyboard = KeyboardType.Ascii,
            )
            if (driven && !allDay) {
                Text(
                    "×",
                    color = HabitColors.forest,
                    fontSize = 22.sp,
                    modifier = Modifier.clickable(role = Role.Button, onClickLabel = "Clear Duration") {
                        onDuration("")
                    },
                )
            }
            Checkbox(checked = allDay, onCheckedChange = onAllDay)
            Text(
                "all day",
                color = HabitColors.bark,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
            )
        }
        if (!allDay) {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(7.dp),
                verticalArrangement = Arrangement.spacedBy(7.dp),
            ) {
                EventDuration.PRESETS.forEach { minutes ->
                    val selected = EventDuration.parseDuration(duration) == minutes
                    CategoryChip(EventDuration.formatDuration(minutes), selected) {
                        onDuration(EventDuration.formatDuration(minutes))
                        EventDuration.endTimeFromDuration(start, EventDuration.formatDuration(minutes))?.let(onEnd)
                    }
                }
            }
        }
        if (showHint) {
            Text(
                EventDuration.ERROR,
                color = HabitColors.danger,
                fontFamily = FontFamily.SansSerif,
                fontSize = 13.sp,
                modifier = Modifier.padding(top = 2.dp),
            )
        }
    }
}
