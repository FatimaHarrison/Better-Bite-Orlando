
/* ==========================================
   BETTER BITE ORLANDO
   MY FAVORITES PAGE
========================================== */

(() => {
    "use strict";

    // API configuration
    const API_BASE_URL =
        (window.BBO_CONFIG?.API_BASE_URL || "").replace(/\/$/, "");

    const FAVORITES_URL = `${API_BASE_URL}/favorites`;

    // DOM elements
    const loadingMessage = document.getElementById("favorites-loading");
    const errorMessage = document.getElementById("favorites-error");
    const retryButton = document.getElementById("favorites-retry");
    const favoritesCount = document.getElementById("favorites-count");

    const tabs = document.querySelectorAll(".favorites-tab");
    const categories = ["grocery", "restaurant", "recipe"];

    let favorites = [];
    let activeCategory = "grocery";

    const fallbackImage = "../images/homepage-img.jpg";

    /* ==========================================
       HELPER FUNCTIONS
    ========================================== */

    function getElement(id) {
        return document.getElementById(id);
    }

    function getSafeImageUrl(url) {
        if (!url) return fallbackImage;

        try {
            const imageUrl = new URL(url, window.location.href);

            if (
                imageUrl.protocol === "http:" ||
                imageUrl.protocol === "https:"
            ) {
                return imageUrl.href;
            }
        } catch (error) {
            console.warn("Invalid favorite image URL:", error);
        }

        return fallbackImage;
    }

    function getCategoryLabel(favorite) {
        if (favorite.itemType === "grocery") {
            const subtypes = {
                "grocery-store": "Grocery Store",
                "farmers-market": "Farmers Market",
                "food-pantry": "Food Pantry"
            };

            return subtypes[favorite.itemSubtype] || "Groceries";
        }

        if (favorite.itemType === "restaurant") {
            return "Restaurant";
        }

        return "Recipe";
    }

    function showLoading() {
        loadingMessage.hidden = false;
        errorMessage.hidden = true;

        categories.forEach(category => {
            getElement(`${category}-panel`).hidden = true;
        });
    }

    function hideLoading() {
        loadingMessage.hidden = true;
    }

    function showError(message) {
        hideLoading();
        errorMessage.hidden = false;

        // Display the actual error if the HTML has an error text element
        const errorText = errorMessage.querySelector("p");

        if (errorText && message) {
            errorText.textContent = message;
        }

        categories.forEach(category => {
            getElement(`${category}-panel`).hidden = true;
        });
    }

    /* ==========================================
       LOAD FAVORITES FROM API
    ========================================== */

    async function loadFavorites() {
        if (!API_BASE_URL) {
            console.error("API_BASE_URL is missing from config.js.");
            showError("The API configuration is missing.");
            return;
        }

        showLoading();

        try {
            const response = await fetch(FAVORITES_URL, {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    `Authentication failed (${response.status}). Please check your login session.`
                );
            }

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to retrieve favorites."
                );
            }

            if (
                result.status !== "success" ||
                !Array.isArray(result.data)
            ) {
                throw new Error("Unexpected favorites response.");
            }

            favorites = result.data;

            hideLoading();
            errorMessage.hidden = true;

            renderFavorites();

        } catch (error) {
            console.error("Favorites loading failed:", error);
            showError(error.message);
        }
    }

    /* ==========================================
       RENDER FAVORITES
    ========================================== */

    function renderFavorites() {
        favoritesCount.textContent =
            `${favorites.length} ${favorites.length === 1 ? "Favorite" : "Favorites"}`;

        categories.forEach(category => {
            const grid = getElement(`${category}-grid`);
            const emptyMessage = getElement(`${category}-empty`);

            const categoryFavorites = favorites.filter(
                favorite => favorite.itemType === category
            );

            grid.replaceChildren();

            if (categoryFavorites.length === 0) {
                emptyMessage.hidden = false;
            } else {
                emptyMessage.hidden = true;

                categoryFavorites.forEach(favorite => {
                    grid.appendChild(createFavoriteCard(favorite));
                });
            }
        });

        showCategory(activeCategory);
    }

    /* ==========================================
       CREATE FAVORITE CARD
    ========================================== */

    function createFavoriteCard(favorite) {
        const card = document.createElement("article");
        card.className = "favorite-card";
        card.dataset.favoriteId = favorite.id;

        const imageContainer = document.createElement("div");
        imageContainer.className = "favorite-card-image";

        const image = document.createElement("img");
        image.src = getSafeImageUrl(favorite.imageUrl);
        image.alt = favorite.itemName || "Saved favorite";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.src = fallbackImage;
        }, { once: true });

        imageContainer.appendChild(image);

        const body = document.createElement("div");
        body.className = "favorite-card-body";

        const titleRow = document.createElement("div");
        titleRow.className = "favorite-card-title-row";

        const title = document.createElement("h3");
        title.textContent = favorite.itemName || "Unnamed Favorite";

        const categoryTag = document.createElement("span");
        categoryTag.className = "favorite-category";
        categoryTag.textContent = getCategoryLabel(favorite);

        titleRow.append(title, categoryTag);

        const address = document.createElement("p");
        address.className = "favorite-card-address";
        address.textContent =
            favorite.address || "Additional information unavailable.";

        const removeButton = document.createElement("button");
        removeButton.className = "remove-favorite-btn";
        removeButton.type = "button";
        removeButton.dataset.favoriteId = favorite.id;

        const heartIcon = document.createElement("i");
        heartIcon.className = "bi bi-heart-fill";
        heartIcon.setAttribute("aria-hidden", "true");

        removeButton.setAttribute(
            "aria-label",
            `Remove ${favorite.itemName} from favorites`
        );

        removeButton.append(
            heartIcon,
            document.createTextNode(" Remove Favorite")
        );

        body.append(titleRow, address, removeButton);
        card.append(imageContainer, body);

        return card;
    }

    /* ==========================================
       CATEGORY TABS
    ========================================== */

    function showCategory(category) {
        activeCategory = category;

        tabs.forEach(tab => {
            const selected = tab.dataset.type === category;

            tab.classList.toggle("active", selected);
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;

            const panel = getElement(`${tab.dataset.type}-panel`);
            panel.hidden = !selected;
        });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            showCategory(tab.dataset.type);
        });

        tab.addEventListener("keydown", event => {
            let nextIndex = index;

            if (event.key === "ArrowRight") {
                nextIndex = (index + 1) % tabs.length;
            } else if (event.key === "ArrowLeft") {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = tabs.length - 1;
            } else {
                return;
            }

            event.preventDefault();

            tabs[nextIndex].focus();
            showCategory(tabs[nextIndex].dataset.type);
        });
    });

    /* ==========================================
       REMOVE FAVORITE THROUGH API
    ========================================== */

    async function removeFavorite(favoriteId, button) {
        if (!favoriteId) return;

        const originalText = button.textContent;

        button.disabled = true;
        button.textContent = "Removing...";

        try {
            const response = await fetch(
                `${FAVORITES_URL}/${encodeURIComponent(favoriteId)}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            if (response.status === 401 || response.status === 403) {
                throw new Error("Authentication is required to remove favorites.");
            }

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to remove favorite."
                );
            }

            favorites = favorites.filter(
                favorite => String(favorite.id) !== String(favoriteId)
            );

            renderFavorites();

        } catch (error) {
            console.error("Unable to remove favorite:", error);

            alert(error.message || "Unable to remove this favorite.");

            button.disabled = false;
            button.textContent = originalText;
        }
    }

    document.addEventListener("click", event => {
        const button = event.target.closest(".remove-favorite-btn");

        if (!button) return;

        removeFavorite(button.dataset.favoriteId, button);
    });

    /* ==========================================
       RETRY BUTTON
    ========================================== */

    retryButton.addEventListener("click", loadFavorites);

    /* ==========================================
       INITIALIZE PAGE
    ========================================== */

    loadFavorites();

})();
