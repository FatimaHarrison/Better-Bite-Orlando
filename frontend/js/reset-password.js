/* Better Bite Orlando | Reset password */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reset-password-form");
  const password = document.getElementById("new-password");
  const confirm = document.getElementById("confirm-password");
  const status = document.getElementById("reset-status");
  const step1 = document.getElementById("reset-step-1");
  const step2 = document.getElementById("reset-step-2");
  const invalid = document.getElementById("reset-invalid");
  const title = document.getElementById("reset-title");
  const description = document.getElementById("reset-description");
  const submit = form.querySelector('button[type="submit"]');
  const messages = window.BBOStatusMessage;
  const controls = window.BBOPasswordField;
  const token = new URLSearchParams(window.location.search).get("token");
  let finished = false;

  function showInvalid() {
    finished = true;
    form.reset();
    messages.clear(status);
    step1.hidden = true;
    step2.hidden = true;
    invalid.hidden = false;
    title.textContent = "Reset Link Unavailable";
    description.textContent = "Request a new link to securely access your account.";
    messages.show(
      document.getElementById("reset-invalid-status"),
      "error",
      "This password reset link is no longer valid. Please request a new link to continue.",
      "Invalid or expired reset link"
    );
    window.history.replaceState(null, "", window.location.pathname);
    document.getElementById("reset-invalid-title").focus();
  }

  // Token format can be checked locally; validity is determined by the API.
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    showInvalid();
    return;
  }

  const validator = window.BBOFormValidation.create(form, {
    "new-password": (field) => controls.validationError(field.value),
    "confirm-password": (field) =>
      !field.value ? "Please confirm your password." : field.value !== password.value ? "Passwords do not match." : "",
  });
  controls.initVisibility(form);
  controls.initRequirements(password, document.getElementById("reset-requirements"));
  controls.initConfirmation(password, confirm, validator);
  for (const event of ["input", "change"]) {
    password.addEventListener(event, () => validator.validateField(password));
    form.addEventListener(event, () => messages.clear(status));
  }
  step1.hidden = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (finished || submit.disabled) return;
    if (!validator.validate()) {
      messages.show(status, "error", "Please correct the highlighted fields.");
      validator.focusFirst();
      return;
    }
    submit.disabled = true;
    messages.show(status, "info", "Updating your password...");
    try {
      const response = await fetch(`${window.BBO_CONFIG.API_BASE_URL}/auth/password-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: password.value }),
      });
      const result = await response.json().catch((error) => {
        if (response.ok) throw error;
        return null;
      });
      if (!response.ok) {
        if (response.status === 400 && result?.error === "Reset token is invalid or has expired") {
          showInvalid();
          return;
        }
        messages.show(
          status,
          response.status === 429 ? "warning" : "error",
          response.status === 429
            ? "Too many attempts. Please wait before trying again."
            : result?.error || "Unable to reset your password."
        );
        return;
      }
      if (result?.status !== "success") throw new Error("Unexpected reset response");
      finished = true;
      form.reset();
      messages.clear(status);
      window.history.replaceState(null, "", window.location.pathname);
      step1.hidden = true;
      step2.hidden = false;
      title.textContent = "You're All Set!";
      description.textContent = "Your account is ready to use with your new password.";
      document.getElementById("reset-success-title").focus();
    } catch (error) {
      console.error("Password reset request failed:", error);
      messages.show(status, "error", "Unable to reset your password. Please try again.");
    } finally {
      submit.disabled = finished;
    }
  });
});
