/* Better Bite Orlando - password recovery */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgot-password-form");
  const emailInput = document.getElementById("forgot-email");
  const status = document.getElementById("forgot-status");
  const step1 = document.getElementById("forgot-step-1");
  const step2 = document.getElementById("forgot-step-2");
  const submitButton = form?.querySelector('button[type="submit"]');
  if (!form || !emailInput || !status || !step1 || !step2 || !submitButton) return;

  const messages = window.BBOStatusMessage;
  const validation = window.BBOFormValidation.create(form, {
    "forgot-email": (field) => {
      const email = field.value.trim();
      if (!email) return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Please enter a valid email address.";
      }
      return "";
    },
  });
  let submitting = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    messages.clear(status);
    emailInput.value = emailInput.value.trim();
    if (!validation.validate()) {
      messages.show(status, "error", "Please correct the highlighted fields.");
      validation.focusFirst();
      return;
    }
    const email = emailInput.value;
    submitting = true;
    submitButton.disabled = true;
    form.setAttribute("aria-busy", "true");
    messages.show(status, "info", "Processing your request...");

    try {
      const response = await fetch(
        `${window.BBO_CONFIG.API_BASE_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.status !== "success") {
        messages.show(
          status,
          response.status === 429 ? "warning" : "error",
          response.status === 429
            ? "Too many requests. Please wait before trying again."
            : "Unable to process your request. Please try again.",
        );
        return;
      }
      // Use identical confirmation wording for registered and unknown addresses.
      document.getElementById("sent-email-address").textContent = email;
      document.getElementById("recovery-title").textContent = "Check Your Email";
      document.getElementById("recovery-description").textContent =
        "Follow the instructions to get back into your account.";
      document.title = "Check Your Email | Better Bite Orlando";
      messages.clear(status);
      step1.hidden = true;
      step2.hidden = false;
      document.getElementById("recovery-success-title").focus();
    } catch (error) {
      console.error("Password recovery request failed:", error);
      messages.show(status, "error", "Unable to process your request. Please try again.");
    } finally {
      submitting = false;
      submitButton.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
});
