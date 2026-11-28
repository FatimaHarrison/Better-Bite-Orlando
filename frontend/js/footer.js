/* Shared footer */

const frontendUrl = new URL("../", document.currentScript.src);

const footerUrl = new URL("components/footer.html", frontendUrl);

// Initialize the shared cookie notification
function initializeCookieBanner() {
  const banner = document.getElementById("cookie-banner");
  const dismissButton = document.getElementById("cookie-dismiss");
  const privacyLink = document.getElementById("cookie-privacy-link");

  if (!banner || !dismissButton) return;

  if (privacyLink) {
    privacyLink.href = new URL("pages/privacy.html", frontendUrl).href;
  }

  let acknowledged = false;

  try {
    acknowledged = localStorage.getItem("bboCookieNotice") === "true";
  } catch (error) {
    console.warn("Cookie acknowledgment storage unavailable.");
  }

  banner.hidden = acknowledged;

  dismissButton.addEventListener("click", () => {
    banner.hidden = true;

    try {
      localStorage.setItem("bboCookieNotice", "true");
    } catch (error) {
      console.warn("Unable to save cookie acknowledgment.");
    }
  });
}

async function loadFooter() {
  const container = document.getElementById("footer-container");

  if (!container) return; // Exit if the container is not found

  try {
    const response = await fetch(footerUrl);

    if (!response.ok) {
      throw new Error("Unable to load footer");
    }

    container.innerHTML = await response.text();

    const logo = container.querySelector("#footer-logo");

    if (logo) {
      logo.src = new URL(
        "logos/better-bit-orlando-logo-horizontal.png",
        frontendUrl,
      ).href;
    }
    // set the home link to the correct index.html path
    const homeLink = container.querySelector("#footer-home-link");

    if (homeLink) {
      homeLink.href = new URL("pages/index.html", frontendUrl).href;
    }

    const footerPages = {
      "footer-about": "pages/about.html",
      "footer-help": "pages/help.html",
      "footer-contact": "pages/contact.html",
      "footer-privacy": "pages/privacy.html",
      "footer-terms": "pages/terms.html",
    };

    Object.entries(footerPages).forEach(([id, path]) => {
      const link = container.querySelector(`#${id}`);

      if (link) {
        link.href = new URL(path, frontendUrl).href;
      }
    });
    initializeCookieBanner();
  } catch (error) {
    console.error("Error loading footer:", error);
  }
}

document.addEventListener("DOMContentLoaded", loadFooter);
