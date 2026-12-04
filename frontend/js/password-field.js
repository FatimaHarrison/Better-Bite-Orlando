/* Better Bite Orlando - reusable password controls */
(() => {
  const requirements = [
    ["At least 12 characters", (value) => value.length >= 12],
    ["At least one uppercase letter", (value) => /[A-Z]/.test(value)],
    ["At least one lowercase letter", (value) => /[a-z]/.test(value)],
    ["At least one symbol", (value) => /[^A-Za-z0-9]/.test(value)],
  ];
  function validationError(value) {
    if (!value) return "Please enter your password.";
    if (new TextEncoder().encode(value).length > 72) return "Your password is too long. Please shorten it.";
    return requirements.every(([, test]) => test(value)) ? "" : "Please meet all password requirements below.";
  }
  function meetsRequirements(value) {
    return !validationError(value);
  }
  function initVisibility(form) {
    for (const field of form.querySelectorAll('input[type="password"]')) {
      const wrapper = field.closest(".input-container");
      if (!wrapper || wrapper.querySelector(".password-toggle")) continue;
      wrapper.classList.add("password-control");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "password-toggle";
      button.setAttribute("aria-controls", field.id);
      const ns = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(ns, "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("fill", "none");
      icon.setAttribute("stroke", "currentColor");
      icon.setAttribute("stroke-width", "1.8");
      icon.setAttribute("stroke-linecap", "round");
      icon.setAttribute("stroke-linejoin", "round");
      icon.setAttribute("aria-hidden", "true");
      icon.setAttribute("focusable", "false");
      const outline = document.createElementNS(ns, "path");
      outline.setAttribute("d", "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z");
      const pupil = document.createElementNS(ns, "circle");
      pupil.setAttribute("cx", "12");
      pupil.setAttribute("cy", "12");
      pupil.setAttribute("r", "3");
      const slash = document.createElementNS(ns, "path");
      slash.setAttribute("d", "M3 3l18 18");
      icon.append(outline, pupil, slash);
      button.append(icon);
      const label = field.labels?.[0]?.textContent.replace(/\*/g, "").trim() || "password";
      function update(visible) {
        field.type = visible ? "text" : "password";
        slash.setAttribute("visibility", visible ? "visible" : "hidden");
        button.setAttribute("aria-label", `${visible ? "Hide" : "Show"} ${label.toLowerCase()}`);
      }
      update(false);
      button.addEventListener("click", () => update(field.type === "password"));
      form.addEventListener("reset", () => update(false));
      wrapper.append(button);
    }
  }
  function initRequirements(field, placeholder) {
    const panel = document.createElement("div");
    panel.id = placeholder.id;
    panel.className = "password-requirements";
    const title = document.createElement("strong");
    title.textContent = "Password requirements";
    const list = document.createElement("ul");
    const rows = requirements.map(([label, test]) => {
      const row = document.createElement("li");
      const icon = document.createElement("i");
      icon.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      row.append(icon, text);
      list.append(row);
      return { row, icon, text, label, test };
    });
    panel.append(title, list);
    placeholder.replaceWith(panel);
    function update() {
      for (const { row, icon, text, label, test } of rows) {
        const met = Boolean(field.value) && test(field.value);
        row.classList.toggle("is-met", met);
        icon.className = met ? "bi bi-check-circle-fill" : "bi bi-circle";
        text.textContent = `${label}${met ? " — met" : " — not yet met"}`;
      }
    }
    field.addEventListener("input", update);
    field.addEventListener("change", update);
    field.form.addEventListener("reset", () => queueMicrotask(update));
    update();
  }
  function initConfirmation(password, confirmation, validator) {
    const feedback = document.createElement("p");
    feedback.id = `${confirmation.id}-match`;
    feedback.className = "password-match";
    feedback.setAttribute("aria-live", "polite");
    const descriptions = (confirmation.getAttribute("aria-describedby") || "").trim();
    confirmation.setAttribute("aria-describedby", `${descriptions} ${feedback.id}`.trim());
    confirmation.closest(".form-group").append(feedback);
    function update() {
      if (confirmation.value || confirmation.hasAttribute("aria-invalid")) validator.validateField(confirmation);
      const matches = Boolean(confirmation.value) && password.value === confirmation.value;
      feedback.textContent = matches ? "Passwords match." : "";
    }
    for (const field of [password, confirmation]) {
      field.addEventListener("input", update);
      field.addEventListener("change", update);
    }
    confirmation.form.addEventListener("reset", () => queueMicrotask(update));
    update();
  }
  window.BBOPasswordField = { initVisibility, initRequirements, initConfirmation, meetsRequirements, validationError };
})();
