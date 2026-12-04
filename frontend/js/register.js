/* Better Bite Orlando - Registration */

const registerForm = document.getElementById("register-form");

if (registerForm) {
  const password = document.getElementById("register-password");
  const confirmPassword = document.getElementById("confirm-password");
  const status = document.getElementById("register-status");
  const submitButton = registerForm.querySelector('button[type="submit"]');

  window.BBOPasswordField.initVisibility(registerForm);
  const validator = window.BBOFormValidation.create(registerForm, {
    "first-name": (field) => field.value.trim() ? "" : "Please enter your first name.",
    "last-name": (field) => field.value.trim() ? "" : "Please enter your last name.",
    "register-email": (field) => field.value.trim() ? "" : "Please enter your email address.",
    "register-zipcode": (field) => /^\d{5}$/.test(field.value.trim()) ? "" : "Please enter a valid 5-digit ZIP code.",
    "register-password": (field) => window.BBOPasswordField.validationError(field.value),
    "confirm-password": (field) => !field.value ? "Please confirm your password." : field.value === password.value ? "" : "Passwords do not match.",
    "agree-terms": (field) => field.checked ? "" : "Please accept the Terms and Conditions and Privacy Policy.",
  });
  window.BBOPasswordField.initRequirements(password, document.getElementById("password-requirements"));
  for (const event of ["input", "change"]) {
    password.addEventListener(event, () => validator.validateField(password));
  }
  window.BBOPasswordField.initConfirmation(password, confirmPassword, validator);

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    window.BBOStatusMessage.clear(status);
    if (!validator.validate()) {
      window.BBOStatusMessage.show(status, "error", "Please correct the highlighted fields.");
      validator.focusFirst();
      return;
    }

    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const zipcode = document.getElementById("register-zipcode").value.trim();
    const value = password.value;

    submitButton.disabled = true;
    window.BBOStatusMessage.show(status, "info", "Creating your account...");

    try {
      const response = await fetch(
        `${window.BBO_CONFIG.API_BASE_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            password: value,
            zipcode,
          }),
        },
      );

      const result = await response.json().catch((error) => {
        if (response.ok) throw error;
        return null;
      });

      if (!response.ok) {
        window.BBOStatusMessage.show(
          status,
          response.status === 429 ? "warning" : "error",
          response.status === 429
            ? "Too many attempts. Please wait before trying again."
            : result?.error || "Registration failed.",
        );
        return;
      }

      // registration succesful

      const registeredEmail = result.data?.user?.email ?? email;

      // display the registered email
      document.getElementById("registered-email").textContent = registeredEmail;

      // hiden the registration form!
      document.getElementById("register-form-view").hidden = true;

      //display success confirmation
      document.getElementById("register-success").hidden = false;

      // apply success card styling
      document.querySelector(".register-card").classList.add("is-success");

      //clear form data
      registerForm.reset();

      // focus confirmation heading
      document.getElementById("register-success-title").focus();
    } catch (error) {
      console.error("Registration error", error);

      window.BBOStatusMessage.show(status, "error", "Unable to connect to the server");
    } finally {
      submitButton.disabled = false;
    }
  });
}
