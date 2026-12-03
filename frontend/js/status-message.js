/* Better Bite Orlando - Shared status messages */
(() => {
  const icons = Object.freeze({
    error: "bi-exclamation-circle-fill",
    success: "bi-check-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    info: "bi-info-circle-fill",
  });
  const variants = Object.keys(icons).map((type) => `status-message--${type}`);

  window.BBOStatusMessage = {
    show(element, type, message, title = "") {
      if (!element) return;
      const variant = Object.hasOwn(icons, type) ? type : "info";
      const icon = document.createElement("i");
      icon.className = `bi ${icons[variant]} status-message-icon`;
      icon.setAttribute("aria-hidden", "true");

      const content = document.createElement("span");
      content.className = "status-message-content";
      if (title) {
        const heading = document.createElement("strong");
        heading.className = "status-message-title";
        heading.textContent = title;
        content.append(heading);
      }
      const text = document.createElement("span");
      text.textContent = message;
      content.append(text);

      element.classList.remove(...variants);
      element.classList.add("status-message", `status-message--${variant}`);
      element.replaceChildren(icon, content);
      element.hidden = false;
    },
    clear(element) {
      if (!element) return;
      element.classList.remove(...variants);
      element.replaceChildren();
    },
  };
})();
