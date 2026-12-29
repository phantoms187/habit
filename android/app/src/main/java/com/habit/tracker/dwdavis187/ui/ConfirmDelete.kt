package com.habit.tracker.dwdavis187.ui

import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight

/** Shared delete confirm matching web ConfirmDialog: "Are you sure?" / Delete "title"? */
class ConfirmDeleteState {
    var pendingLabel by mutableStateOf<String?>(null)
        private set
    private var pendingAction: (() -> Unit)? = null

    fun request(label: String, action: () -> Unit) {
        pendingLabel = label
        pendingAction = action
    }

    fun cancel() {
        pendingLabel = null
        pendingAction = null
    }

    fun confirm() {
        val action = pendingAction
        cancel()
        action?.invoke()
    }
}

@Composable
fun rememberConfirmDelete(): ConfirmDeleteState = remember { ConfirmDeleteState() }

@Composable
fun ConfirmDeleteDialog(state: ConfirmDeleteState) {
    val label = state.pendingLabel ?: return
    AlertDialog(
        onDismissRequest = { state.cancel() },
        title = {
            Text("Are you sure?", fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold)
        },
        text = {
            Text(
                if (label.isNotBlank()) "Delete \"$label\"?" else "This can't be undone.",
                fontFamily = FontFamily.SansSerif,
            )
        },
        confirmButton = {
            TextButton(onClick = { state.confirm() }) {
                Text("Delete", color = HabitColors.danger, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = { state.cancel() }) {
                Text("Cancel", color = HabitColors.forest, fontWeight = FontWeight.Bold)
            }
        },
        containerColor = HabitColors.paper,
    )
}
