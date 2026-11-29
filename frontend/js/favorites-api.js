/* BBO Shared favorites API */

window.BBOFavorites = (() => {

    const API_URL = `${window.BBO_CONFIG.API_BASE_URL}/favorites`;

    // Shared API request handler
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

        if(!response.ok) {
            const error = new Error(
                result.error || "Favorites request failed"
            );

            error.status = response.status;

            throw error;
        }

        return result;
    }

    // retrieve all fav or filter by type 
    async function getFavorites(type = "") {

        const query = type 
        ? `?type=${encodeURIComponent(type)}`
        : "";

        const result = await request(query);

        return result.data;
    }

    // retrieve a specific fav.

    async function getFavoriteById(id) {

        const result = await request(`/${encodeURIComponent(id)}`);

        return result.data;
    }

    // save fav
    async function addFavorite(item) {

        const result = await request("", {
            method: "POST",
            body: JSON.stringify(item)
        });

        return result.data;
    }

    // remove a fav.
    async function removeFavorite(id) {

        return await request(`/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });
    }

    // create consistent identified for matching favs.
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