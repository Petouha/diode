package com.petouha.diode

import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalAccessibilityManager
import kotlinx.coroutines.delay

/** What a [DiodeToast] says. Keep one per screen, with [rememberToast]. */
@Stable
class ToastState {
    internal class Message(val text: String, val action: String?, val seconds: Int, val onAction: () -> Unit)

    internal var message by mutableStateOf<Message?>(null)
        private set
    internal var visible by mutableStateOf(false)
        private set

    /**
     * Says briefly what just happened, in place of the previous message. [action] adds a button, such as “Undo”.
     * Returns a function that hides it, and leaves alone the message that may have replaced it.
     */
    fun show(text: String, action: String? = null, seconds: Int = 5, onAction: () -> Unit = {}): () -> Unit {
        val own = Message(text, action, seconds, onAction)
        message = own
        visible = true
        return { hide(own) }
    }

    fun hide() {
        visible = false
    }

    internal fun hide(own: Message?) {
        if (message === own) hide()
    }

    /** On its way out, the button no longer answers: a second tap would do its action again. */
    internal fun act() {
        if (!visible) return
        hide()
        message?.onAction?.invoke()
    }
}

@Composable
fun rememberToast(): ToastState = remember { ToastState() }

/**
 * Shows what [state] says, then leaves by itself. Goes in the overlay of a [DiodeScaffold].
 * It looks like [UndoBar], which stays until the app hides it. Never for an error that needs an answer.
 */
@Composable
fun BoxScope.DiodeToast(state: ToastState) {
    val message = state.message
    val accessibility = LocalAccessibilityManager.current
    if (state.visible && message != null) {
        LaunchedEffect(message) {
            val time = message.seconds * 1000L
            // Whoever needs more time to read asks for it in the settings of the phone.
            delay(accessibility?.calculateRecommendedTimeoutMillis(time, containsText = true, containsControls = message.action != null) ?: time)
            state.hide(message)
        }
    }
    UndoBar(state.visible, message?.text.orEmpty(), message?.action, state::act)
}
