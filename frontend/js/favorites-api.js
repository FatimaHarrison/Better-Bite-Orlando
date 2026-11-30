
/* BBO Shared Favorites API */

window.BBOFavorites = (() => {

    const API_URL = `${window.BBO_CONFIG.API_BASE_URL}/favorites`;

    async function request(endpoint = "", options = {}) {

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const result = await response.json();

        if (!response.ok) {
            const error = new Error(
                result.error || "Favorites request failed"
            );

            error.status = response.status;
            throw error;
        }

        return result;
    }

    async function getFavorites(type = "") {

        const query = type
            ? `?type=${encodeURIComponent(type)}`
            : "";

        const result = await request(query);

        return result.data;
    }

    async function getFavoriteById(id) {

        const result = await request(`/${encodeURIComponent(id)}`);

        return result.data;
    }

    async function addFavorite(item) {

        const result = await request("", {
            method: "POST",
            body: JSON.stringify(item)
        });

        return result.data;
    }

    async function removeFavorite(id) {

        return await request(`/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });
    }

    function getFavoriteKey(item) {

        return JSON.stringify([
            item.itemType,
            item.sourceProvider,
            String(item.externalItemId)
        ]);
    }

    return {
        getFavorites,
        getFavoriteById,
        addFavorite,
        removeFavorite,
        getFavoriteKey
    };

})();
