package com.habit.tracker.dwdavis187.auth

import com.clerk.api.Clerk
import com.clerk.api.auth.types.MfaType
import com.clerk.api.auth.types.Strategy
import com.clerk.api.network.model.error.ClerkErrorResponse
import com.clerk.api.network.model.error.firstMessage
import com.clerk.api.network.model.factor.Factor
import com.clerk.api.auth.types.VerificationType
import com.clerk.api.network.serialization.ClerkResult
import com.clerk.api.signin.SignIn
import com.clerk.api.signup.SignUp
import com.clerk.api.signup.firstFieldToCollect
import com.clerk.api.signup.firstFieldToVerify
import com.clerk.api.signup.get
import com.clerk.api.signup.isEmailLinkVerificationSupported
import com.clerk.api.signup.sendEmailCode as sendSignUpEmailCode
import com.clerk.api.signup.sendEmailLink as sendSignUpEmailLink
import com.clerk.api.signup.sendPhoneCode as sendSignUpPhoneCode
import com.clerk.api.signup.update
import com.clerk.api.signup.verifyCode as verifySignUpCode
import com.clerk.api.sso.OAuthProvider
import com.clerk.api.sso.OAuthResult
import com.clerk.api.sso.SSOCancellationException
import com.clerk.api.signin.alternativeFirstFactors
import com.clerk.api.signin.reload
import com.clerk.api.signin.resetPassword
import com.clerk.api.signin.sendEmailCode
import com.clerk.api.signin.sendEmailLink
import com.clerk.api.signin.sendMfaEmailCode
import com.clerk.api.signin.sendMfaPhoneCode
import com.clerk.api.signin.sendPhoneCode
import com.clerk.api.signin.startingFirstFactor
import com.clerk.api.signin.verifyCode
import com.clerk.api.signin.verifyMfaCode
import com.clerk.api.signin.verifyWithPassword

/**
 * Steps Clerk can ask for after the identifier. The screen shows one step at a time.
 * Password, email code, phone code, and email link come from the factors Clerk returns.
 */
sealed class SignInStage {
    data object Identifier : SignInStage()

    data class Secret(
        val signIn: SignIn,
        val title: String,
        val hint: String,
        val password: Boolean,
        val secondFactor: Boolean,
        val mfa: MfaType?,
    ) : SignInStage()

    data class NewPassword(val signIn: SignIn) : SignInStage()

    data class CheckEmail(val signIn: SignIn, val message: String) : SignInStage()

    data object CreateAccount : SignInStage()

    data class SignUpCode(
        val signUp: SignUp,
        val title: String,
        val type: VerificationType,
    ) : SignInStage()

    data class SignUpEmail(val signUp: SignUp, val message: String) : SignInStage()
}

data class SignInMove(
    val stage: SignInStage,
    val error: String? = null,
)

object SignInFlow {
    fun identifierLabel(): String {
        val parts = buildList {
            val attributes = Clerk.enabledFirstFactorAttributes
            if ("email_address" in attributes) add("email")
            if ("phone_number" in attributes) add("phone")
            if ("username" in attributes || Clerk.isUserNameEnabled) add("username")
        }
        return when (parts.size) {
            0 -> "Email"
            1 -> parts.first().replaceFirstChar { it.uppercase() }
            else ->
                parts.dropLast(1).joinToString(", ") { it.replaceFirstChar { letter -> letter.uppercase() } } +
                    ", or " + parts.last()
        }
    }

    suspend fun submitIdentifier(raw: String): SignInMove {
        val identifier = raw.trim()
        if (identifier.isEmpty()) {
            return SignInMove(SignInStage.Identifier, "Enter your ${identifierLabel().lowercase()}.")
        }
        return when (val result = Clerk.auth.signIn { this.identifier = identifier }) {
            is ClerkResult.Success -> present(result.value)
            is ClerkResult.Failure -> SignInMove(SignInStage.Identifier, message(result))
        }
    }

    suspend fun submitSecret(stage: SignInStage.Secret, raw: String): SignInMove {
        val value = raw.trim()
        if (value.isEmpty()) return SignInMove(stage, "Enter the ${stage.hint.lowercase()}.")
        val result = when {
            stage.secondFactor && stage.mfa != null -> stage.signIn.verifyMfaCode(value, stage.mfa)
            stage.password -> stage.signIn.verifyWithPassword(value)
            else -> stage.signIn.verifyCode(value)
        }
        return when (result) {
            is ClerkResult.Success -> present(result.value)
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    suspend fun submitNewPassword(stage: SignInStage.NewPassword, raw: String): SignInMove {
        val password = raw.trim()
        if (password.length < 8) return SignInMove(stage, "Use at least 8 characters.")
        return when (val result = stage.signIn.resetPassword(password)) {
            is ClerkResult.Success -> present(result.value)
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    suspend fun continueAfterEmail(stage: SignInStage.CheckEmail): SignInMove {
        return when (val result = stage.signIn.reload()) {
            is ClerkResult.Success -> present(result.value)
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    private suspend fun present(signIn: SignIn): SignInMove {
        return when (signIn.status) {
            SignIn.Status.COMPLETE -> {
                val error = activate(signIn)
                SignInMove(SignInStage.Identifier, error)
            }
            SignIn.Status.NEEDS_FIRST_FACTOR -> presentFirst(signIn)
            SignIn.Status.NEEDS_SECOND_FACTOR -> presentSecond(signIn)
            SignIn.Status.NEEDS_NEW_PASSWORD ->
                SignInMove(SignInStage.NewPassword(signIn))
            SignIn.Status.NEEDS_CLIENT_TRUST -> presentClientTrust(signIn)
            SignIn.Status.NEEDS_IDENTIFIER ->
                SignInMove(SignInStage.Identifier, "Enter the account you use for Habit.")
            SignIn.Status.UNKNOWN ->
                SignInMove(SignInStage.Identifier, "Clerk could not continue this sign-in.")
        }
    }

    /**
     * Device Trust (Clerk `needs_client_trust`): prepare an email/SMS code, then verify like MFA.
     * Matches Clerk's Android email/password sample (`sendMfaEmailCode` + `verifyMfaCode`).
     */
    private suspend fun presentClientTrust(signIn: SignIn): SignInMove {
        val factors = signIn.supportedSecondFactors.orEmpty()
        val emailFactor = factors.firstOrNull { it.strategyType == Strategy.EmailCode }
        if (emailFactor != null) {
            return afterPrepare(
                signIn.sendMfaEmailCode(emailFactor.emailAddressId),
                "Email code",
                true,
                MfaType.EMAIL_CODE,
            )
        }
        val phoneFactor = factors.firstOrNull { it.strategyType == Strategy.PhoneCode }
        if (phoneFactor != null) {
            return afterPrepare(
                signIn.sendMfaPhoneCode(phoneFactor.phoneNumberId),
                "Text code",
                true,
                MfaType.PHONE_CODE,
            )
        }
        return SignInMove(
            SignInStage.Identifier,
            "Clerk needs to trust this device, but no email or text code is available.",
        )
    }

    /** Resend the Device Trust / MFA email or SMS code (Clerk enforces a short cooldown). */
    suspend fun resendSecretCode(stage: SignInStage.Secret): SignInMove {
        val result = when (stage.mfa) {
            MfaType.EMAIL_CODE -> stage.signIn.sendMfaEmailCode()
            MfaType.PHONE_CODE -> stage.signIn.sendMfaPhoneCode()
            else -> return SignInMove(stage, "Resend is not available for this step.")
        }
        return when (result) {
            is ClerkResult.Success ->
                SignInMove(stage.copy(signIn = result.value))
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    private suspend fun presentFirst(signIn: SignIn): SignInMove {
        val factor = chosenFirstFactor(signIn)
            ?: return SignInMove(
                SignInStage.Identifier,
                "This account needs a sign-in method the app does not show yet.",
            )
        return when (val strategy = factor.strategyType) {
            Strategy.Password ->
                SignInMove(
                    SignInStage.Secret(
                        signIn = signIn,
                        title = "Password",
                        hint = "Password",
                        password = true,
                        secondFactor = false,
                        mfa = null,
                    ),
                )
            Strategy.EmailCode -> afterPrepare(signIn.sendEmailCode(factor.emailAddressId), "Email code", false, null)
            Strategy.PhoneCode -> afterPrepare(signIn.sendPhoneCode(factor.phoneNumberId), "Text code", false, null)
            Strategy.EmailLink ->
                when (val sent = signIn.sendEmailLink(factor.emailAddressId)) {
                    is ClerkResult.Success ->
                        SignInMove(
                            SignInStage.CheckEmail(
                                sent.value,
                                "Open the sign-in link in your email, then continue.",
                            ),
                        )
                    is ClerkResult.Failure -> SignInMove(SignInStage.Identifier, message(sent))
                }
            else ->
                SignInMove(SignInStage.Identifier, "Sign-in with $strategy is not available here.")
        }
    }

    private suspend fun presentSecond(signIn: SignIn): SignInMove {
        val factor = signIn.startingSecondFactor()
            ?: return SignInMove(SignInStage.Identifier, "A second step is required, but none is available.")
        return when (factor.strategyType) {
            Strategy.EmailCode ->
                afterPrepare(signIn.sendMfaEmailCode(factor.emailAddressId), "Email code", true, MfaType.EMAIL_CODE)
            Strategy.PhoneCode ->
                afterPrepare(signIn.sendMfaPhoneCode(factor.phoneNumberId), "Text code", true, MfaType.PHONE_CODE)
            Strategy.Totp ->
                SignInMove(codeStage(signIn, "Authenticator code", true, MfaType.TOTP))
            Strategy.BackupCode ->
                SignInMove(codeStage(signIn, "Backup code", true, MfaType.BACKUP_CODE))
            else ->
                SignInMove(
                    SignInStage.Identifier,
                    "The next sign-in step (${factor.strategyType}) is not available here.",
                )
        }
    }

    private fun afterPrepare(
        result: ClerkResult<SignIn, ClerkErrorResponse>,
        hint: String,
        secondFactor: Boolean,
        mfa: MfaType?,
    ): SignInMove {
        return when (result) {
            is ClerkResult.Success -> SignInMove(codeStage(result.value, hint, secondFactor, mfa))
            is ClerkResult.Failure -> SignInMove(SignInStage.Identifier, message(result))
        }
    }

    private fun codeStage(signIn: SignIn, hint: String, secondFactor: Boolean, mfa: MfaType?): SignInStage.Secret {
        return SignInStage.Secret(
            signIn = signIn,
            title = hint,
            hint = hint,
            password = false,
            secondFactor = secondFactor,
            mfa = mfa,
        )
    }

    private fun chosenFirstFactor(signIn: SignIn): Factor? {
        val preferred = listOfNotNull(signIn.startingFirstFactor) + signIn.alternativeFirstFactors(signIn.startingFirstFactor)
        return preferred.firstOrNull { factor ->
            when (factor.strategyType) {
                Strategy.Password, Strategy.EmailCode, Strategy.PhoneCode, Strategy.EmailLink -> true
                else -> false
            }
        }
    }

    private fun SignIn.startingSecondFactor(): Factor? {
        val factors = supportedSecondFactors.orEmpty()
        return factors.firstOrNull { it.strategyType == Strategy.Totp }
            ?: factors.firstOrNull { it.strategyType == Strategy.PhoneCode }
            ?: factors.firstOrNull { it.strategyType == Strategy.EmailCode }
            ?: factors.firstOrNull { it.strategyType == Strategy.BackupCode }
            ?: factors.firstOrNull()
    }

    suspend fun createAccount(emailRaw: String, passwordRaw: String): SignInMove {
        val email = emailRaw.trim()
        if (!email.contains("@")) return SignInMove(SignInStage.CreateAccount, "Enter an email address.")
        if (passwordRaw.length < 8) return SignInMove(SignInStage.CreateAccount, "Use at least 8 characters.")
        return when (
            val result = Clerk.auth.signUp {
                this.email = email
                password = passwordRaw
            }
        ) {
            is ClerkResult.Success -> presentSignUp(result.value)
            is ClerkResult.Failure -> SignInMove(SignInStage.CreateAccount, message(result))
        }
    }

    suspend fun submitSignUpCode(stage: SignInStage.SignUpCode, raw: String): SignInMove {
        val code = raw.trim()
        if (code.isEmpty()) return SignInMove(stage, "Enter the ${stage.title.lowercase()}.")
        return when (val result = stage.signUp.verifySignUpCode(code, stage.type)) {
            is ClerkResult.Success -> presentSignUp(result.value)
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    suspend fun continueSignUpEmail(stage: SignInStage.SignUpEmail): SignInMove {
        return when (val result = stage.signUp.get()) {
            is ClerkResult.Success -> presentSignUp(result.value)
            is ClerkResult.Failure -> SignInMove(stage, message(result))
        }
    }

    suspend fun continueWithGoogle(): SignInMove {
        return when (val result = Clerk.auth.signInWithOAuth(OAuthProvider.GOOGLE, transferable = true)) {
            is ClerkResult.Success -> when (val outcome = result.value.outcome) {
                is OAuthResult.Outcome.SignIn -> present(outcome.signIn)
                is OAuthResult.Outcome.SignUp -> presentSignUp(outcome.signUp)
                OAuthResult.Outcome.Empty ->
                    SignInMove(SignInStage.Identifier, "Google did not return an account.")
            }
            is ClerkResult.Failure ->
                SignInMove(
                    SignInStage.Identifier,
                    if (result.throwable is SSOCancellationException) {
                        "Google sign-in was cancelled."
                    } else {
                        message(result)
                    },
                )
        }
    }

    private suspend fun presentSignUp(signUp: SignUp): SignInMove {
        return when (signUp.status) {
            SignUp.Status.COMPLETE -> SignInMove(SignInStage.Identifier, activateSession(signUp.createdSessionId))
            SignUp.Status.MISSING_REQUIREMENTS -> nextSignUpStep(signUp)
            SignUp.Status.ABANDONED ->
                SignInMove(SignInStage.CreateAccount, "That sign-up expired. Start again.")
            SignUp.Status.UNKNOWN ->
                SignInMove(SignInStage.CreateAccount, "Clerk could not finish creating the account.")
        }
    }

    private suspend fun nextSignUpStep(signUp: SignUp): SignInMove {
        return when (signUp.firstFieldToVerify) {
            "email_address" -> prepareSignUpEmail(signUp)
            "phone_number" ->
                when (val sent = signUp.sendSignUpPhoneCode()) {
                    is ClerkResult.Success ->
                        SignInMove(SignInStage.SignUpCode(sent.value, "Text code", VerificationType.PHONE))
                    is ClerkResult.Failure -> SignInMove(SignInStage.CreateAccount, message(sent))
                }
            null -> missingSignUpField(signUp)
            else ->
                SignInMove(
                    SignInStage.CreateAccount,
                    "Clerk still needs to verify ${signUp.firstFieldToVerify}.",
                )
        }
    }

    private suspend fun prepareSignUpEmail(signUp: SignUp): SignInMove {
        if (signUp.isEmailLinkVerificationSupported) {
            return when (val sent = signUp.sendSignUpEmailLink()) {
                is ClerkResult.Success ->
                    SignInMove(
                        SignInStage.SignUpEmail(
                            sent.value,
                            "Open the link in your email to finish creating the account, then continue.",
                        ),
                    )
                is ClerkResult.Failure -> SignInMove(SignInStage.CreateAccount, message(sent))
            }
        }
        return when (val sent = signUp.sendSignUpEmailCode()) {
            is ClerkResult.Success ->
                SignInMove(SignInStage.SignUpCode(sent.value, "Email code", VerificationType.EMAIL))
            is ClerkResult.Failure -> SignInMove(SignInStage.CreateAccount, message(sent))
        }
    }

    private suspend fun missingSignUpField(signUp: SignUp): SignInMove {
        return when (val field = signUp.firstFieldToCollect) {
            null -> SignInMove(SignInStage.Identifier, activateSession(signUp.createdSessionId))
            "legal_accepted" ->
                when (val updated = signUp.update { legalAccepted = true }) {
                    is ClerkResult.Success ->
                        if (updated.value.firstFieldToCollect == "legal_accepted") {
                            SignInMove(SignInStage.CreateAccount, "Clerk still needs the legal terms accepted.")
                        } else {
                            presentSignUp(updated.value)
                        }
                    is ClerkResult.Failure -> SignInMove(SignInStage.CreateAccount, message(updated))
                }
            else ->
                SignInMove(SignInStage.CreateAccount, "Clerk still needs $field to create the account.")
        }
    }

    private suspend fun activate(signIn: SignIn): String? = activateSession(signIn.createdSessionId)

    private suspend fun activateSession(sessionId: String?): String? {
        if (Clerk.activeSession != null) return null
        if (sessionId.isNullOrBlank()) return "Sign-in finished without a session."
        return when (val result = Clerk.auth.setActive(sessionId)) {
            is ClerkResult.Success -> null
            is ClerkResult.Failure -> message(result)
        }
    }

    private fun message(failure: ClerkResult.Failure<ClerkErrorResponse>): String {
        return failure.error?.errors?.firstOrNull()?.longMessage
            ?: failure.error?.firstMessage()
            ?: failure.throwable?.message
            ?: "Sign-in failed."
    }
}
