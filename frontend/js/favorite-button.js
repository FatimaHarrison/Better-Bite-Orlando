
/* Shared Favorites Button Controller */

window.BBOFavoriteButtons = {

    createController(type) {

        const api = window.BBOFavorites;
        const favorites = new Map();
        const pending = new Set();

        let state = "idle";

        async function load() {

            if (state === "ready" || state === "guest") {
                return;
            }

            try {

                const items = await api.getFavorites(type);

                favorites.clear();

                items.forEach(item => {
                    favorites.set(api.getFavoriteKey(item), item);
                });

                state = "ready";

            } catch (error) {

                if (error.status === 401) {

                    state = "guest";

                } else {

                    state = "error";

                    console.error("Unable to load favorites:", error);

                    alert("Unable to load saved favorites. Search again to retry.");

                }
            }
        }

        function updateButton(button, key) {

            const isSaved = favorites.has(key);

            button.setAttribute("aria-pressed", String(isSaved));

            button.title = isSaved
                ? "Remove from favorites"
                : "Add to favorites";

            const icon = button.querySelector("i");

            if (icon) {
                icon.className = isSaved
                    ? "bi bi-heart-fill"
                    : "bi bi-heart";
            }

            button.disabled =
                pending.has(key) || state === "error";
        }

        function syncButton(key) {

            document.querySelectorAll(".favorite-button")
                .forEach(button => {

                    if (button.dataset.favoriteKey === key) {
                        updateButton(button, key);
                    }

                });
        }

        function createButton(item) {

            const key = api.getFavoriteKey(item);

            const button = document.createElement("button");

            button.type = "button";
            button.className = "favorite-button";
            button.dataset.favoriteKey = key;

            button.setAttribute(
                "aria-label",
                `Favorite ${item.itemName}`
            );

            const icon = document.createElement("i");

            icon.setAttribute("aria-hidden", "true");

            button.appendChild(icon);

            updateButton(button, key);

            button.addEventListener("click", async event => {

                event.stopPropagation();

                if (pending.has(key)) return;

                if (state === "guest") {
                    window.location.href = "login.html";
                    return;
                }

                if (state !== "ready") return;

                pending.add(key);

                syncButton(key);

                try {

                    const existing = favorites.get(key);

                    if (existing) {

                        await api.removeFavorite(existing.id);

                        favorites.delete(key);

                        window.BBOToast?.success(
                            "Removed from Favorites",
                            item.itemName
                        );

                    } else {

                        const saved = await api.addFavorite(item);

                        favorites.set(key, saved);

                        window.BBOToast?.success(
                            "Added to Favorites",
                            item.itemName
                        );

                    }

                } catch (error) {

                    if (error.status === 401) {

                        window.location.href = "login.html";

                    } else {

                        if (window.BBOToast) {

                            window.BBOToast.error(
                                "Unable to update Favorites",
                                error.message || "Please try again."
                            );

                        } else {

                            alert(error.message || "Unable to update favorite.");

                        }
                    }

                } finally {

                    pending.delete(key);

                    syncButton(key);

                }

            });

            return button;
        }

        return {
            load,
            createButton
        };
    }
};
