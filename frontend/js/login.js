/* Login Authentication */

const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");

if (loginForm) {
  window.BBOPasswordField.initVisibility(loginForm);
  const validator = window.BBOFormValidation.create(loginForm, {
    email: (field) => field.value.trim() ? "" : "Please enter your email address.",
    password: (field) => field.value ? "" : "Please enter your password.",
  });
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (loginForm.querySelector('button[type="submit"]').disabled) return;
    window.BBOStatusMessage.clear(loginStatus);
    if (!validator.validate()) {
      window.BBOStatusMessage.show(loginStatus, "error", "Please correct the highlighted fields.");
      validator.focusFirst();
      return;
    }

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const submitButton = loginForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    window.BBOStatusMessage.show(loginStatus, "info", "Signing in...");

    try {
      const response = await fetch(
        `${window.BBO_CONFIG.API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const result = await response.json().catch((error) => {
        if (response.ok) throw error;
        return null;
      });

      if (!response.ok) {
        window.BBOStatusMessage.show(
          loginStatus,
          response.status === 429 ? "warning" : "error",
          response.status === 429
            ? "Too many attempts. Please wait before trying again."
            : response.status === 401 ? "Invalid email or password." : result?.error || "Unable to sign in.",
        );
        return;
      }

      window.BBOStatusMessage.show(loginStatus, "success", "Login successful!");

        // redirect uset to My Account
        window.location.href = 'profile.html';

      // Redirect and authenticated navigation
      // will be implemented after session testing.
    } catch (error) {
      console.error("Login request failed:", error);
      window.BBOStatusMessage.show(loginStatus, "error", "Unable to connect to the server.");
    } finally {
      submitButton.disabled = false;
    }
  });
}
