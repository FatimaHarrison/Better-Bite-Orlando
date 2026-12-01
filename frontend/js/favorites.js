
/* ==========================================
   BETTER BITE ORLANDO
   MY FAVORITES PAGE
========================================== */

(() => {

    "use strict";

    // =====================================
    // API CONFIGURATION
    // =====================================

    const favoritesAPI = window.BBOFavorites;

    // =====================================
    // PAGE ELEMENTS
    // =====================================

    const loadingMessage = document.getElementById("favorites-loading");
    const errorMessage = document.getElementById("favorites-error");
    const retryButton = document.getElementById("favorites-retry");
    const favoritesCount = document.getElementById("favorites-count");

    const tabs = document.querySelectorAll(".favorites-tab");

    const categories = {
        grocery: {
            grid: document.getElementById("grocery-grid"),
            empty: document.getElementById("grocery-empty"),
            panel: document.getElementById("grocery-panel"),
            page: "groceries.html"
        },

        restaurant: {
            grid: document.getElementById("restaurant-grid"),
            empty: document.getElementById("restaurant-empty"),
            panel: document.getElementById("restaurant-panel"),
            page: "restaurants.html"
        },

        recipe: {
            grid: document.getElementById("recipe-grid"),
            empty: document.getElementById("recipe-empty"),
            panel: document.getElementById("recipe-panel"),
            page: "recipes.html"
        }
    };

    // =====================================
    // VARIABLES
    // =====================================

    let favorites = [];
    let activeCategory = "grocery";

    const fallbackImage = "../images/homepage-img.jpg";

    // =====================================
    // LOADING AND ERROR MESSAGES
    // =====================================

    function showLoading() {

        loadingMessage.hidden = false;
        errorMessage.hidden = true;

        Object.values(categories).forEach(category => {
            category.panel.hidden = true;
        });

    }

    function hideLoading() {

        loadingMessage.hidden = true;

    }

    function showError(message) {

        hideLoading();

        errorMessage.hidden = false;

        errorMessage.querySelector("p").textContent = message;

        Object.values(categories).forEach(category => {
            category.panel.hidden = true;
        });

    }

    // =====================================
    // LOAD FAVORITES FROM API
    // =====================================

    async function loadFavorites() {

        showLoading();

        try {

            if (!favoritesAPI) {
                throw new Error("Favorites API could not be loaded.");
            }

            favorites = await favoritesAPI.getFavorites();

            if (!Array.isArray(favorites)) {
                throw new Error("The Favorites API returned an invalid response.");
            }

            updateFavoritesCount();

            hideLoading();

            renderFavorites();

        } catch (error) {

            console.error("Unable to load favorites:", error);

            if (error.status === 401 || error.status === 403) {

                window.location.href = "login.html";
                return;

            }

            showError(
                "We couldn't load your favorites. Please try again."
            );

        }

    }

    // =====================================
    // UPDATE FAVORITES COUNT
    // =====================================

    function updateFavoritesCount() {

        const count = favorites.length;

        favoritesCount.textContent =
            `${count} ${count === 1 ? "Saved Item" : "Saved Items"}`;

    }

    // =====================================
    // RENDER FAVORITES
    // =====================================

    function renderFavorites() {

        // Clear existing cards

        Object.values(categories).forEach(category => {

            category.grid.innerHTML = "";

            category.empty.hidden = true;

        });

        // Organize favorites by category

        favorites.forEach(item => {

            const category = categories[item.itemType];

            if (!category) {
                console.warn("Unknown favorite category:", item.itemType);
                return;
            }

            const card = createFavoriteCard(item);

            category.grid.appendChild(card);

        });

        // Show the active category

        showCategory(activeCategory);

    }

    // =====================================
    // CREATE FAVORITE CARD
    // =====================================

    function createFavoriteCard(item) {

        const card = document.createElement("article");

        card.className = "favorite-card";

        // Image container

        const imageContainer = document.createElement("div");

        imageContainer.className = "favorite-card-image";

        const image = document.createElement("img");

        image.src = item.imageUrl || fallbackImage;
        image.alt = item.itemName || "Saved favorite";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.src = fallbackImage;
            image.onerror = null;
        });

        imageContainer.appendChild(image);

        // Card body

        const body = document.createElement("div");

        body.className = "favorite-card-body";

        // Title and category

        const titleRow = document.createElement("div");

        titleRow.className = "favorite-card-title-row";

        const title = document.createElement("h3");

        title.textContent = item.itemName || "Untitled Favorite";

        const categoryTag = document.createElement("span");

        categoryTag.className = "favorite-category";

        categoryTag.textContent =
            item.itemType.charAt(0).toUpperCase() +
            item.itemType.slice(1);

        titleRow.append(title, categoryTag);

        // Address or description

        const description = document.createElement("p");

        description.className = "favorite-card-address";

        description.textContent =
            item.address || "Saved to your favorites.";

        // Card actions

        const actions = document.createElement("div");

        actions.className = "favorite-card-actions";

        // View details link

        const detailsLink = document.createElement("a");

        detailsLink.className = "view-favorite-details";

        detailsLink.textContent = "View Details";

        const category = categories[item.itemType];

        detailsLink.href =
            `${category.page}?favoriteId=${encodeURIComponent(item.id)}`;

        // Remove favorite button

        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-favorite-btn";

        removeButton.innerHTML =
            '<i class="bi bi-heartbreak" aria-hidden="true"></i> Remove Favorite';

        removeButton.setAttribute(
            "aria-label",
            `Remove ${item.itemName} from favorites`
        );

        removeButton.addEventListener("click", () => {
            removeFavorite(item.id, removeButton);
        });

        actions.append(detailsLink, removeButton);

        // Assemble card

        body.append(titleRow, description, actions);

        card.append(imageContainer, body);

        return card;

    }

    // =====================================
    // REMOVE FAVORITE
    // =====================================

    async function removeFavorite(id, button) {

        if (!id || button.disabled) {
            return;
        }

        const originalText = button.innerHTML;

        button.disabled = true;

        button.innerHTML =
            '<i class="bi bi-arrow-repeat" aria-hidden="true"></i> Removing...';

        try {

            await favoritesAPI.removeFavorite(id);

            // Remove from local favorites array

            favorites = favorites.filter(item =>
                String(item.id) !== String(id)
            );

            // Update page

            updateFavoritesCount();

            renderFavorites();

        } catch (error) {

            console.error("Unable to remove favorite:", error);

            if (error.status === 401 || error.status === 403) {

                window.location.href = "login.html";
                return;

            }

            button.disabled = false;

            button.innerHTML = originalText;

            alert("Unable to remove this favorite. Please try again.");

        }

    }

    // =====================================
    // SWITCH CATEGORY TABS
    // =====================================

    function showCategory(categoryName) {

        if (!categories[categoryName]) {
            return;
        }

        activeCategory = categoryName;

        // Update tabs

        tabs.forEach(tab => {

            const isActive = tab.dataset.type === categoryName;

            tab.classList.toggle("active", isActive);

            tab.setAttribute("aria-selected", String(isActive));

            tab.tabIndex = isActive ? 0 : -1;

        });

        // Show selected panel

        Object.entries(categories).forEach(([name, category]) => {

            const isActive = name === categoryName;

            category.panel.hidden = !isActive;

            if (isActive) {

                const hasFavorites = favorites.some(item =>
                    item.itemType === name
                );

                category.empty.hidden = hasFavorites;

            }

        });

    }

    // =====================================
    // TAB CLICK EVENTS
    // =====================================

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            showCategory(tab.dataset.type);

        });

    });

    // =====================================
    // KEYBOARD TAB NAVIGATION
    // =====================================

    tabs.forEach((tab, index) => {

        tab.addEventListener("keydown", event => {

            let nextIndex = index;

            if (event.key === "ArrowRight") {
                nextIndex = (index + 1) % tabs.length;
            }

            else if (event.key === "ArrowLeft") {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            }

            else if (event.key === "Home") {
                nextIndex = 0;
            }

            else if (event.key === "End") {
                nextIndex = tabs.length - 1;
            }

            else {
                return;
            }

            event.preventDefault();

            tabs[nextIndex].focus();

            showCategory(tabs[nextIndex].dataset.type);

        });

    });

    // =====================================
    // RETRY BUTTON
    // =====================================

    retryButton.addEventListener("click", loadFavorites);

    // =====================================
    // INITIALIZE PAGE
    // =====================================

    loadFavorites();

})();
