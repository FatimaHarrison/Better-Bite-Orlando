/* Better Bite Orlando - reusable inline form validation */
(() => {
  function create(form, rules = {}) {
    const fields = Array.from(form.querySelectorAll("input, select, textarea")).filter(
      (field) => field.id && field.willValidate
    );
    const errors = new Map();
    let submitted = false;

    for (const field of fields) {
      const message = document.createElement("p");
      message.id = `${field.id}-error`;
      message.className = "form-field-error";
      message.hidden = true;
      const group = field.closest(".form-group, .register-consent");
      if (group?.classList.contains("register-consent")) group.after(message);
      else if (group) (field.closest(".input-container") || field).after(message);
      else field.after(message);
      const descriptions = new Set((field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean));
      descriptions.add(message.id);
      field.setAttribute("aria-describedby", [...descriptions].join(" "));
      errors.set(field, message);
      for (const event of ["input", "change"]) {
        field.addEventListener(event, () => {
          if (submitted || field.hasAttribute("aria-invalid")) validateField(field);
        });
      }
      field.addEventListener("blur", () => {
        if (field.value || submitted) validateField(field);
      });
    }

    function validateField(field) {
      const message = errors.get(field);
      if (!message) return true;
      const validity = field.validity;
      let error = "";
      if (validity.typeMismatch && field.type === "email") {
        error = "Please enter a valid email address.";
      } else {
        error = rules[field.id]?.(field) || "";
        if (!error && !validity.valid) {
          error = validity.valueMissing ? "This field is required." : field.validationMessage;
        }
      }
      message.textContent = error;
      message.hidden = !error;
      if (error) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
      return !error;
    }

    form.addEventListener("reset", () => {
      submitted = false;
      for (const [field, message] of errors) {
        message.textContent = "";
        message.hidden = true;
        field.removeAttribute("aria-invalid");
      }
    });
    // Native constraints remain available as a fallback if scripts fail to load.
    form.noValidate = true;
    return {
      validateField,
      validate() {
        submitted = true;
        return fields.map(validateField).every(Boolean);
      },
      focusFirst() {
        form.querySelector('[aria-invalid="true"]')?.focus();
      },
    };
  }
  window.BBOFormValidation = { create };
})();
