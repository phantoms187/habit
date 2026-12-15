package com.habit.tracker.dwdavis187.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.clerk.api.Clerk
import com.clerk.api.auth.types.MfaType
import com.habit.tracker.dwdavis187.BuildConfig
import com.habit.tracker.dwdavis187.auth.SignInFlow
import com.habit.tracker.dwdavis187.auth.SignInMove
import com.habit.tracker.dwdavis187.auth.SignInStage
import com.habit.tracker.dwdavis187.config.ClerkConfig
import kotlinx.coroutines.launch

private val pageBrush = Brush.verticalGradient(
    listOf(HabitColors.parchment, HabitColors.cream, HabitColors.sand),
)
private val headerBrush = Brush.linearGradient(listOf(HabitColors.forestDeep, HabitColors.forest))
private val cardShape = RoundedCornerShape(22.dp)
private val pill = RoundedCornerShape(999.dp)

@Composable
fun SignInScreen() {
    val initialized by Clerk.isInitialized.collectAsState()
    val initError by Clerk.initializationError.collectAsState()
    val key = BuildConfig.CLERK_PUBLISHABLE_KEY
    val keyReady = ClerkConfig.isPublishableKey(key) && !ClerkConfig.isSecretKey(key)
    val scope = rememberCoroutineScope()
    var stage by remember { mutableStateOf<SignInStage>(SignInStage.Identifier) }
    var entry by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }

    fun apply(move: SignInMove) {
        stage = move.stage
        error = move.error.orEmpty()
        entry = ""
        password = ""
        busy = false
    }

    Column(Modifier.fillMaxSize().background(pageBrush)) {
        Row(
            Modifier
                .fillMaxWidth()
                .background(headerBrush)
                // Keep the whole top nav (logo + title) clear of the status bar.
                .padding(start = 18.dp, end = 18.dp, top = 42.dp, bottom = 22.dp),
            // Top-align so "Habit" sits level with the top edge of the H logo (not vertically centered).
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                Modifier.size(38.dp).clip(RoundedCornerShape(10.dp)).background(HabitColors.moss),
                contentAlignment = Alignment.Center,
            ) {
                Text("H", color = HabitColors.paper, fontFamily = FontFamily.Serif, fontSize = 22.sp)
            }
            // Nudge up so the Habit glyph top meets the logo top (serif still leaves a few dp after trim).
            Column(Modifier.offset(y = (-4).dp)) {
                Text(
                    "Habit",
                    style = TextStyle(
                        color = HabitColors.paper,
                        fontFamily = FontFamily.Serif,
                        fontSize = 27.sp,
                        lineHeight = 30.sp,
                        platformStyle = PlatformTextStyle(includeFontPadding = false),
                        lineHeightStyle = LineHeightStyle(
                            alignment = LineHeightStyle.Alignment.Top,
                            trim = LineHeightStyle.Trim.Both,
                        ),
                    ),
                )
                Text(
                    "Sign in to continue",
                    style = TextStyle(
                        color = HabitColors.sage,
                        fontFamily = FontFamily.SansSerif,
                        fontSize = 15.sp,
                        lineHeight = 18.sp,
                        platformStyle = PlatformTextStyle(includeFontPadding = false),
                        lineHeightStyle = LineHeightStyle(
                            alignment = LineHeightStyle.Alignment.Top,
                            trim = LineHeightStyle.Trim.Both,
                        ),
                    ),
                )
            }
        }
        Column(
            Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            when {
                !keyReady -> MessageCard(ClerkConfig.statusMessage(key))
                !initialized && initError != null ->
                    MessageCard(initError?.message ?: "Clerk could not start.")
                !initialized -> MessageCard("Connecting to Clerk…")
                else -> SignInCard(
                    stage = stage,
                    entry = entry,
                    password = password,
                    error = error,
                    busy = busy,
                    onEntry = { entry = it },
                    onPassword = { password = it },
                    onSubmit = {
                        if (busy) return@SignInCard
                        busy = true
                        error = ""
                        scope.launch {
                            val move = when (val current = stage) {
                                SignInStage.Identifier -> SignInFlow.submitIdentifier(entry)
                                is SignInStage.Secret -> SignInFlow.submitSecret(current, entry)
                                is SignInStage.NewPassword -> SignInFlow.submitNewPassword(current, entry)
                                is SignInStage.CheckEmail -> SignInFlow.continueAfterEmail(current)
                                SignInStage.CreateAccount -> SignInFlow.createAccount(entry, password)
                                is SignInStage.SignUpCode -> SignInFlow.submitSignUpCode(current, entry)
                                is SignInStage.SignUpEmail -> SignInFlow.continueSignUpEmail(current)
                            }
                            apply(move)
                        }
                    },
                    onCreateAccount = {
                        stage = SignInStage.CreateAccount
                        entry = ""
                        password = ""
                        error = ""
                    },
                    onGoogle = {
                        if (busy) return@SignInCard
                        busy = true
                        error = ""
                        scope.launch { apply(SignInFlow.continueWithGoogle()) }
                    },
                    onResend = {
                        val current = stage
                        if (busy || current !is SignInStage.Secret) return@SignInCard
                        busy = true
                        error = ""
                        scope.launch { apply(SignInFlow.resendSecretCode(current)) }
                    },
                    onStartOver = {
                        stage = SignInStage.Identifier
                        entry = ""
                        password = ""
                        error = ""
                    },
                )
            }
        }
    }
}

@Composable
private fun SignInCard(
    stage: SignInStage,
    entry: String,
    password: String,
    error: String,
    busy: Boolean,
    onEntry: (String) -> Unit,
    onPassword: (String) -> Unit,
    onSubmit: () -> Unit,
    onCreateAccount: () -> Unit,
    onGoogle: () -> Unit,
    onResend: () -> Unit,
    onStartOver: () -> Unit,
) {
    val canResend = stage is SignInStage.Secret &&
        stage.secondFactor &&
        (stage.mfa == MfaType.EMAIL_CODE || stage.mfa == MfaType.PHONE_CODE)
    val label = when (stage) {
        SignInStage.Identifier -> SignInFlow.identifierLabel()
        is SignInStage.Secret -> stage.title
        is SignInStage.NewPassword -> "New password"
        is SignInStage.CheckEmail -> "Check your email"
        SignInStage.CreateAccount -> "Create account"
        is SignInStage.SignUpCode -> stage.title
        is SignInStage.SignUpEmail -> "Check your email"
    }
    val button = when (stage) {
        SignInStage.Identifier -> "Continue"
        is SignInStage.Secret -> if (stage.password) "Sign in" else "Verify"
        is SignInStage.NewPassword -> "Save password"
        is SignInStage.CheckEmail -> "Continue"
        SignInStage.CreateAccount -> "Create account"
        is SignInStage.SignUpCode -> "Verify"
        is SignInStage.SignUpEmail -> "Continue"
    }
    Column(
        Modifier
            .fillMaxWidth()
            .clip(cardShape)
            .background(HabitColors.white)
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(label, color = HabitColors.forest, fontFamily = FontFamily.Serif, fontSize = 25.sp)
        if (stage is SignInStage.CheckEmail) {
            Text(stage.message, color = HabitColors.ink, fontFamily = FontFamily.SansSerif, fontSize = 16.sp)
        } else if (stage is SignInStage.SignUpEmail) {
            Text(stage.message, color = HabitColors.ink, fontFamily = FontFamily.SansSerif, fontSize = 16.sp)
        } else if (stage is SignInStage.CreateAccount) {
            AccountField(entry, onEntry, "Email", passwordField = false, code = false)
            AccountField(password, onPassword, "Password", passwordField = true, code = false)
        } else {
            val hidden = stage is SignInStage.NewPassword || (stage is SignInStage.Secret && stage.password)
            AccountField(
                entry,
                onEntry,
                label,
                passwordField = hidden,
                code = stage is SignInStage.Secret || stage is SignInStage.SignUpCode,
            )
        }
        if (error.isNotBlank()) {
            Text(error, color = HabitColors.danger, fontFamily = FontFamily.SansSerif, fontSize = 15.sp)
        }
        Button(
            onClick = onSubmit,
            enabled = !busy,
            modifier = Modifier.fillMaxWidth(),
            shape = pill,
            colors = ButtonDefaults.buttonColors(
                containerColor = HabitColors.forest,
                contentColor = HabitColors.paper,
            ),
        ) {
            Text(
                if (busy) "Working…" else button,
                fontFamily = FontFamily.SansSerif,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
            )
        }
        if (canResend) {
            TextButton(onClick = onResend, enabled = !busy) {
                Text("Resend code", color = HabitColors.moss, fontFamily = FontFamily.SansSerif)
            }
        }
        if (stage is SignInStage.Identifier) {
            OutlinedButton(
                onClick = onGoogle,
                enabled = !busy,
                modifier = Modifier.fillMaxWidth(),
                shape = pill,
            ) {
                Text("Continue with Google", color = HabitColors.forest, fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold)
            }
            TextButton(onClick = onCreateAccount, enabled = !busy) {
                Text("Create account", color = HabitColors.moss, fontFamily = FontFamily.SansSerif)
            }
        } else {
            TextButton(onClick = onStartOver, enabled = !busy) {
                Text(
                    if (stage is SignInStage.CreateAccount) "Already have an account" else "Use a different account",
                    color = HabitColors.moss,
                    fontFamily = FontFamily.SansSerif,
                )
            }
        }
    }
}

@Composable
private fun AccountField(
    value: String,
    onValue: (String) -> Unit,
    label: String,
    passwordField: Boolean,
    code: Boolean,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValue,
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label) },
        singleLine = true,
        visualTransformation = if (passwordField) PasswordVisualTransformation() else VisualTransformation.None,
        keyboardOptions = KeyboardOptions(
            keyboardType = when {
                passwordField -> KeyboardType.Password
                code -> KeyboardType.Number
                else -> KeyboardType.Email
            },
        ),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = HabitColors.moss,
            unfocusedBorderColor = HabitColors.parchment,
            focusedTextColor = HabitColors.ink,
            unfocusedTextColor = HabitColors.ink,
            cursorColor = HabitColors.forest,
            focusedLabelColor = HabitColors.moss,
            unfocusedLabelColor = HabitColors.muted,
        ),
    )
}

@Composable
private fun MessageCard(message: String) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(cardShape)
            .background(HabitColors.white)
            .padding(20.dp),
    ) {
        Text(message, color = HabitColors.ink, fontFamily = FontFamily.SansSerif, fontSize = 16.sp)
    }
}
