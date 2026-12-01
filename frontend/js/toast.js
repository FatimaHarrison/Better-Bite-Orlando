/* Better Bite Orlando - Shared Toast Notifications */

window.BBOToast = (() => {

    let toast;
    let timer;

    // Create accessible announcement regions
    const successRegion = document.createElement("div");
    successRegion.className = "visually-hidden";
    successRegion.setAttribute("role", "status");
    successRegion.setAttribute("aria-atomic", "true");

    const errorRegion = document.createElement("div");
    errorRegion.className = "visually-hidden";
    errorRegion.setAttribute("role", "alert");
    errorRegion.setAttribute("aria-atomic", "true");

    document.body.append(successRegion, errorRegion);

    function hide() {

        clearTimeout(timer);

        if (toast) {
            toast.hidden = true;
        }

        successRegion.textContent = "";
        errorRegion.textContent = "";
    }

    function show(type, title, message = "") {

        clearTimeout(timer);

        if (toast) {
            toast.remove();
        }

        toast = document.createElement("div");

        toast.className = `bbo-toast ${type}`;

        toast.innerHTML = `
            <i class="bi bbo-toast-icon"
               aria-hidden="true"></i>

            <div class="bbo-toast-content">
                <div class="bbo-toast-title"></div>
                <div class="bbo-toast-message"></div>
            </div>

            <button type="button"
                    class="bbo-toast-close"
                    aria-label="Dismiss notification">
                <i class="bi bi-x-lg"
                   aria-hidden="true"></i>
            </button>
        `;

        const icon = toast.querySelector(".bbo-toast-icon");

        icon.classList.add(
            type === "success"
                ? "bi-check-circle-fill"
                : "bi-exclamation-circle-fill"
        );

        toast.querySelector(".bbo-toast-title")
            .textContent = title;

        toast.querySelector(".bbo-toast-message")
            .textContent = message;

        toast.querySelector(".bbo-toast-close")
            .addEventListener("click", hide);

        document.body.appendChild(toast);

        // Announce notification to screen readers
        successRegion.textContent = "";
        errorRegion.textContent = "";

        const region = type === "success"
            ? successRegion
            : errorRegion;

        region.textContent = `${title}. ${message}`;

        // Automatically dismiss notification
        const duration = type === "success" ? 3000 : 6000;

        function startTimer() {
            clearTimeout(timer);
            timer = setTimeout(hide, duration);
        }

        // Pause dismissal during interaction
        toast.addEventListener("mouseenter", () => {
            clearTimeout(timer);
        });

        toast.addEventListener("mouseleave", () => {
            if (!toast.contains(document.activeElement)) {
                startTimer();
            }
        });

        toast.addEventListener("focusin", () => {
            clearTimeout(timer);
        });

        toast.addEventListener("focusout", () => {
            if (!toast.matches(":hover")) {
                startTimer();
            }
        });

        startTimer();
    }

    return {

        success(title, message = "") {
            show("success", title, message);
        },

        error(title, message = "") {
            show("error", title, message);
        }
    };

})();