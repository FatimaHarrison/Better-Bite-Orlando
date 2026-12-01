/* Better Bite Orlando | My Favorites */
(() => {
    "use strict";

    const api = window.BBOFavorites;
    const $ = (id) => document.getElementById(id);
    const tabs = [...document.querySelectorAll(".favorites-tab")];
    const status = $("favorites-status");
    const errorMessage = $("favorites-error");
    const retry = $("favorites-retry");
    const accountContent = $("favorites-account-content");
    const pending = new Set();

    const categories = {
        grocery: { page: "groceries.html", label: "Groceries" },
        restaurant: { page: "restaurants.html", label: "Restaurants" },
        recipe: { page: "recipes.html", label: "Recipes" }
    };

    let savedFavorites = [];
    let loading = false;

    function redirectToLogin() {
        savedFavorites = [];
        Object.keys(categories).forEach((type) => {
            $(`favorites-grid-${type}`).replaceChildren();
            $(`favorites-count-${type}`).textContent = "0";
        });
        accountContent.hidden = true;
        window.location.replace("login.html");
    }

    function showError(message = "") {
        errorMessage.textContent = message;
        errorMessage.hidden = !message;
    }

    function getAppearance(item) {
        if (item.itemType === "recipe") {
            return { label: "Recipe", icon: "bi-journal-text", style: "recipe" };
        }
        if (item.itemType === "restaurant") {
            return { label: "Restaurant", icon: "bi-fork-knife", style: "restaurant" };
        }
        switch (item.itemSubtype) {
            case "farmers-market":
                return { label: "Farmers Market", icon: "bi-flower1", style: "farmers" };
            case "food-pantry":
                return { label: "Food Pantry", icon: "bi-heart", style: "pantry" };
            case "grocery-store":
                return { label: "Grocery Store", icon: "bi-shop", style: "grocery" };
            default:
                return { label: "Food Resource", icon: "bi-shop", style: "grocery" };
        }
    }

    function safeImageUrl(value) {
        if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) return null;
        try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol) ? url.href : null;
        } catch {
            return null;
        }
    }

    function createIcon(name) {
        const icon = document.createElement("i");
        icon.className = `bi ${name}`;
        icon.setAttribute("aria-hidden", "true");
        return icon;
    }

    function createCard(item) {
        const appearance = getAppearance(item);
        const name = item.itemName || "Unnamed favorite";
        const card = document.createElement("article");
        card.className = `favorite-card favorite-card--${appearance.style}`;

        const art = document.createElement("div");
        art.className = "favorite-card-art";
        const fallback = createIcon(appearance.icon);
        const imageUrl = safeImageUrl(item.imageUrl);

        if (item.itemType === "recipe" && imageUrl) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.addEventListener("error", () => image.replaceWith(fallback), { once: true });
            image.src = imageUrl;
            art.appendChild(image);
        } else {
            art.appendChild(fallback);
        }

        // Reuse the shared heart styling; My Favorites only removes saved items.
        const heart = document.createElement("button");
        heart.type = "button";
        heart.className = "favorite-button";
        heart.setAttribute("aria-pressed", "true");
        heart.setAttribute("aria-label", `Remove ${name} from favorites`);
        heart.title = "Remove from favorites";
        heart.appendChild(createIcon("bi-heart-fill"));
        heart.addEventListener("click", () => removeFavorite(item, card, heart));
        art.appendChild(heart);

        const body = document.createElement("div");
        body.className = "favorite-card-body";

        const badge = document.createElement("span");
        badge.className = "favorite-card-badge";
        badge.textContent = appearance.label;

        const title = document.createElement("h2");
        title.textContent = name;
        body.append(badge, title);

        if (item.itemType !== "recipe") {
            const address = document.createElement("p");
            address.className = "favorite-card-address";
            address.append(createIcon("bi-geo-alt"), document.createTextNode(` ${item.address || "Address unavailable"}`));
            body.appendChild(address);
        }

        // #89 will use this favoriteId to open the exact item's details.
        const link = document.createElement("a");
        link.className = "favorite-card-link";
        const category = categories[item.itemType];
        link.href = `${category.page}?favoriteId=${encodeURIComponent(item.id)}`;
        link.textContent = `Open ${category.label} `;
        link.setAttribute("aria-label", `Open ${category.label} for ${name}`);
        link.appendChild(createIcon("bi-arrow-right"));
        body.appendChild(link);

        card.append(art, body);
        return card;
    }

    function updateCategory(type) {
        const count = savedFavorites.filter((item) => item.itemType === type).length;
        $(`favorites-count-${type}`).textContent = String(count);
        $(`favorites-empty-${type}`).hidden = count !== 0;
    }

    function renderFavorites() {
        Object.keys(categories).forEach((type) => {
            const grid = $(`favorites-grid-${type}`);
            const items = savedFavorites.filter((item) => item.itemType === type);
            grid.replaceChildren(...items.map(createCard));
            updateCategory(type);
        });
    }

    async function removeFavorite(item, card, button) {
    const key = String(item.id);

    if (pending.has(key)) return;

    // Confirm before removing a favorite
    const confirmed = window.confirm(
        `Are you sure you want to remove "${item.itemName || "this item"}" from your favorites?`
    );

    if (!confirmed) return;

    pending.add(key);
        
        button.disabled = true;
        showError();
        status.textContent = "";

        try {
            await api.removeFavorite(item.id);
            // Only remove the card after the backend confirms success.
            savedFavorites = savedFavorites.filter((favorite) => String(favorite.id) !== key);
            const grid = card.parentElement;
            const nextButton = card.nextElementSibling?.querySelector(".favorite-button") ||
                card.previousElementSibling?.querySelector(".favorite-button");
            const shouldRestoreFocus = card.contains(document.activeElement) || document.activeElement === document.body;
            card.remove();
            updateCategory(item.itemType);

            if (window.BBOToast) {

    window.BBOToast.success(
        "Removed from Favorites",
        item.itemName || "Item"
    );

} else {

    status.textContent =
        `${item.itemName || "Item"} removed from favorites.`;
}

            if (shouldRestoreFocus && !$(`favorites-panel-${item.itemType}`).hidden) {
                const target = nextButton?.isConnected && !nextButton.disabled
                    ? nextButton
                    : grid?.querySelector(".favorite-button:not(:disabled)") || $(`favorites-tab-${item.itemType}`);
                target?.focus();
            }
        } catch (error) {
            if (error.status === 401) {
                redirectToLogin();
                return;
            }
            showError(error.message || "Unable to remove this favorite. Please try again.");
        } finally {
            pending.delete(key);
            button.disabled = false;
        }
    }

    function activateTab(type, moveFocus = false) {
        tabs.forEach((tab) => {
            const active = tab.dataset.type === type;
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
            $(`favorites-panel-${tab.dataset.type}`).hidden = !active;
            if (active && moveFocus) tab.focus();
        });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab.dataset.type));
        tab.addEventListener("keydown", (event) => {
            let next;
            switch (event.key) {
                case "ArrowRight": next = (index + 1) % tabs.length; break;
                case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
                case "Home": next = 0; break;
                case "End": next = tabs.length - 1; break;
                default: return;
            }
            event.preventDefault();
            activateTab(tabs[next].dataset.type, true);
        });
    });

    async function loadFavorites() {
        if (loading) return;
        loading = true;
        accountContent.hidden = true;
        retry.hidden = true;
        status.textContent = "Loading your favorites…";
        showError();

        try {
            const items = await api.getFavorites();
            if (!Array.isArray(items)) throw new Error("Unexpected Favorites API response.");
            savedFavorites = items.filter((item) => item && Object.hasOwn(categories, item.itemType) && item.id != null);
            renderFavorites();
            status.textContent = "";
            accountContent.hidden = false;
        } catch (error) {
            status.textContent = "";
            if (error.status === 401) {
                redirectToLogin();
                return;
            }
            showError(error.message || "Unable to load favorites. Please try again.");
            retry.hidden = false;
        } finally {
            loading = false;
        }
    }

    retry.addEventListener("click", loadFavorites);
    loadFavorites();
})();
