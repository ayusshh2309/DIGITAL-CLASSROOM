(() => {
  const RECOVERY_PROOF_KEY = "smart-learning-dc:password-recovery";
  const RECOVERY_PROOF_TTL_MS = 60 * 60 * 1000;
  const INVALID_LINK_MESSAGE = "This password reset link is invalid or expired. Request a new link to continue.";

  function getSupabaseClient() {
    const clientFactory = window.SmartLearningSupabase;
    const client = clientFactory && typeof clientFactory.getClient === "function"
      ? clientFactory.getClient()
      : null;

    if (!client || !client.auth) {
      throw new Error("The Supabase authentication client is unavailable.");
    }

    return client;
  }

  function showStatus(element, message, kind) {
    element.textContent = message;
    element.dataset.kind = kind;
    element.hidden = false;
  }

  function setButtonState(button, label, isBusy, isDisabled) {
    button.disabled = isDisabled;
    button.classList.toggle("is-loading", isBusy);
    const labelElement = button.querySelector("[data-button-label]");
    if (labelElement) labelElement.textContent = label;
  }

  function logFailure(operation, error) {
    console.error(`[PasswordRecovery] ${operation} failed.`, {
      name: error && error.name ? error.name : "Error",
      code: error && typeof error.code === "string" ? error.code : undefined,
      status: error && Number.isFinite(error.status) ? error.status : undefined,
    });
  }

  function isNetworkError(error) {
    return Boolean(
      error &&
      (error.name === "AuthRetryableFetchError" || error instanceof TypeError)
    );
  }

  function isUnknownEmailError(error) {
    const code = String(error && error.code ? error.code : "").toLowerCase();
    const message = String(error && error.message ? error.message : "").toLowerCase();
    return code === "user_not_found" ||
      code === "email_not_found" ||
      /\b(user|email) (was )?not found\b/.test(message);
  }

  function initForgotPassword() {
    const form = document.getElementById("forgotPasswordForm");
    if (!form) return;

    const emailInput = document.getElementById("recoveryEmail");
    const status = document.getElementById("forgotPasswordStatus");
    const button = document.getElementById("sendResetLink");
    let isSubmitting = false;
    let requestSent = false;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting || requestSent) return;

      emailInput.value = emailInput.value.trim();
      if (!emailInput.value || !emailInput.checkValidity()) {
        emailInput.reportValidity();
        return;
      }

      isSubmitting = true;
      setButtonState(button, "Sending reset link…", true, true);
      status.hidden = true;

      try {
        const client = getSupabaseClient();
        const redirectTo = new URL("reset-password.html", window.location.href).toString();
        const { error } = await client.auth.resetPasswordForEmail(emailInput.value, { redirectTo });

        if (error && !isUnknownEmailError(error)) throw error;

        requestSent = true;
        showStatus(
          status,
          "If an account exists for this email, reset instructions are on their way. Check your inbox and spam folder.",
          "success",
        );
      } catch (error) {
        logFailure("Sending a reset email", error);
        showStatus(
          status,
          isNetworkError(error)
            ? "We couldn’t reach the reset service. Check your connection and try again."
            : "We couldn’t send a reset email right now. Please try again later.",
          "error",
        );
      } finally {
        isSubmitting = false;
        setButtonState(
          button,
          requestSent ? "Request sent" : "Send reset link",
          false,
          requestSent,
        );
      }
    });
  }

  function initResetPassword() {
    const form = document.getElementById("resetPasswordForm");
    if (!form) return;

    const status = document.getElementById("resetPasswordStatus");
    const fields = document.getElementById("passwordRecoveryFields");
    const button = document.getElementById("updatePasswordButton");
    const passwordInput = document.getElementById("password");
    const confirmInput = document.getElementById("confirmPassword");
    let recoveryUserId = null;
    let recoveryAuthorized = false;
    let verificationPending = false;
    let updatePending = false;
    let passwordUpdated = false;

    fields.disabled = true;
    setButtonState(button, "Update password", false, true);

    let client;
    try {
      client = getSupabaseClient();
    } catch (error) {
      logFailure("Initializing password recovery", error);
      showStatus(status, "Password recovery is unavailable right now. Refresh the page and try again.", "error");
      return;
    }

    const passwordValidation = window.RegistrationPasswordValidation;
    if (!passwordValidation || typeof passwordValidation.init !== "function") {
      showStatus(status, "Password validation could not be loaded. Refresh the page and try again.", "error");
      return;
    }

    let validator;
    try {
      validator = passwordValidation.init();
    } catch (error) {
      logFailure("Loading password validation", error);
      showStatus(status, "Password validation could not be loaded. Refresh the page and try again.", "error");
      return;
    }

    function clearRecoveryProof() {
      try {
        window.sessionStorage.removeItem(RECOVERY_PROOF_KEY);
      } catch (error) {
        logFailure("Clearing the recovery marker", error);
      }
    }

    function readRecoveryProof() {
      let serialized;
      try {
        serialized = window.sessionStorage.getItem(RECOVERY_PROOF_KEY);
      } catch (error) {
        logFailure("Reading the recovery marker", error);
        return null;
      }
      if (!serialized) return null;

      try {
        const proof = JSON.parse(serialized);
        if (!proof || typeof proof !== "object") {
          clearRecoveryProof();
          return null;
        }
        const age = Date.now() - proof.verifiedAt;
        if (
          typeof proof.userId !== "string" ||
          !proof.userId ||
          !Number.isFinite(proof.verifiedAt) ||
          age < 0 ||
          age > RECOVERY_PROOF_TTL_MS
        ) {
          clearRecoveryProof();
          return null;
        }
        return proof;
      } catch (error) {
        logFailure("Parsing the recovery marker", error);
        clearRecoveryProof();
        return null;
      }
    }

    function writeRecoveryProof(userId) {
      try {
        window.sessionStorage.setItem(
          RECOVERY_PROOF_KEY,
          JSON.stringify({ userId, verifiedAt: Date.now() }),
        );
      } catch (error) {
        logFailure("Saving the recovery marker", error);
      }
    }

    function showInvalidLink(error) {
      if (recoveryAuthorized || verificationPending || passwordUpdated) return;
      clearRecoveryProof();
      showStatus(
        status,
        isNetworkError(error)
          ? "We couldn’t verify this reset link. Check your connection and reload the page."
          : INVALID_LINK_MESSAGE,
        "error",
      );
    }

    async function verifyRecoverySession(session, expectedUserId, cameFromRecoveryEvent) {
      if (verificationPending || passwordUpdated) return;
      verificationPending = true;
      showStatus(status, "Verifying your recovery link…", "info");

      try {
        if (!session || !session.access_token || !session.user || !session.user.id) {
          throw new Error("No authenticated recovery session is available.");
        }

        const { data: userData, error: userError } = await client.auth.getUser(session.access_token);
        if (userError) throw userError;
        if (!userData || !userData.user || userData.user.id !== session.user.id) {
          throw new Error("The recovery session could not be verified.");
        }
        if (expectedUserId && userData.user.id !== expectedUserId) {
          throw new Error("The authenticated user does not match the recovery session.");
        }

        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        if (sessionError) throw sessionError;
        if (
          !sessionData ||
          !sessionData.session ||
          !sessionData.session.user ||
          sessionData.session.user.id !== userData.user.id
        ) {
          throw new Error("The recovery session is no longer active.");
        }

        recoveryUserId = userData.user.id;
        recoveryAuthorized = true;
        if (cameFromRecoveryEvent) writeRecoveryProof(recoveryUserId);
        window.clearTimeout(fallbackTimer);
        fields.disabled = false;
        setButtonState(button, "Update password", false, false);
        showStatus(status, "Your recovery link is verified. Choose a new password.", "info");
      } catch (error) {
        logFailure("Verifying the recovery session", error);
        recoveryUserId = null;
        recoveryAuthorized = false;
        fields.disabled = true;
        setButtonState(button, "Update password", false, true);
        verificationPending = false;
        showInvalidLink(error);
      } finally {
        verificationPending = false;
      }
    }

    async function getVerifiedRecoveryUser() {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;

      const session = sessionData && sessionData.session;
      if (
        !session ||
        !session.access_token ||
        !session.user ||
        session.user.id !== recoveryUserId
      ) {
        throw new Error("The recovery session is no longer active.");
      }

      const { data: userData, error: userError } = await client.auth.getUser(session.access_token);
      if (userError) throw userError;
      if (!userData || !userData.user || userData.user.id !== recoveryUserId) {
        throw new Error("The recovery session could not be verified.");
      }

      return userData.user;
    }

    function hasRecoveryUrlError() {
      const currentUrl = new URL(window.location.href);
      const hashParams = new URLSearchParams(currentUrl.hash.replace(/^#/, ""));
      return currentUrl.searchParams.has("error") ||
        currentUrl.searchParams.has("error_code") ||
        hashParams.has("error") ||
        hashParams.has("error_code");
    }

    if (hasRecoveryUrlError()) {
      showInvalidLink();
      return;
    }

    const fallbackTimer = window.setTimeout(() => showInvalidLink(), 8000);

    try {
      client.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          window.clearTimeout(fallbackTimer);
          window.setTimeout(() => verifyRecoverySession(session, null, true), 0);
          return;
        }

        if (event === "INITIAL_SESSION") {
          const proof = readRecoveryProof();
          if (proof) {
            window.setTimeout(() => verifyRecoverySession(session, proof.userId, false), 0);
          }
          return;
        }

        if (event === "SIGNED_OUT" && !passwordUpdated) {
          recoveryUserId = null;
          recoveryAuthorized = false;
          fields.disabled = true;
          setButtonState(button, "Update password", false, true);
          showInvalidLink();
        }
      });
    } catch (error) {
      window.clearTimeout(fallbackTimer);
      logFailure("Listening for password recovery", error);
      showStatus(status, "Password recovery is unavailable right now. Request a new reset link.", "error");
      return;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (updatePending || passwordUpdated) return;

      const result = validator.validate();
      if (!result.valid) {
        showStatus(status, result.message, "error");
        result.field.focus();
        return;
      }

      if (!recoveryAuthorized || !recoveryUserId) {
        showInvalidLink();
        return;
      }

      updatePending = true;
      setButtonState(button, "Updating password…", true, true);
      showStatus(status, "Updating your password…", "info");

      try {
        await getVerifiedRecoveryUser();
        const { error } = await client.auth.updateUser({ password: passwordInput.value });
        if (error) throw error;

        passwordUpdated = true;
        recoveryAuthorized = false;
        recoveryUserId = null;
        fields.disabled = true;
        form.reset();
        clearRecoveryProof();

        try {
          const { error: signOutError } = await client.auth.signOut({ scope: "local" });
          if (signOutError) throw signOutError;
        } catch (error) {
          logFailure("Clearing the recovery session", error);
        }

        setButtonState(button, "Password updated", false, true);
        showStatus(status, "Your password has been updated. Redirecting you to login…", "success");
        window.setTimeout(() => {
          window.location.replace(new URL("login.html", window.location.href).toString());
        }, 1600);
      } catch (error) {
        logFailure("Updating the password", error);
        if (isNetworkError(error)) {
          showStatus(status, "We couldn’t update your password because of a connection problem. Try again.", "error");
        } else {
          showStatus(
            status,
            "Your password could not be updated. Check the password requirements and try again, or request a new reset link if it has expired.",
            "error",
          );
        }
        if (!passwordUpdated && recoveryAuthorized) {
          setButtonState(button, "Update password", false, false);
        } else {
          fields.disabled = true;
          setButtonState(button, "Update password", false, true);
        }
      } finally {
        updatePending = false;
      }
    });
  }

  initForgotPassword();
  initResetPassword();
})();
