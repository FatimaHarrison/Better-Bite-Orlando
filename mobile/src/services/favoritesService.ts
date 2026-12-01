import { apiRequest } from "./api";
import { getToken } from "./tokenStorage";

export type FavoriteType =
    | "grocery"
    | "restaurant"
    | "recipe";

export interface Favorite {

    id: number;
    itemType: FavoriteType;
    itemSubtype: string | null;
    sourceProvider: string;
    externalItemId: string;
    itemName: string;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
    imageUrl: string | null;
    createdAt: string | null;

}

interface FavoritesResponse {

    status: string;
    data: Favorite[];

}

// Retrieve saved favorites
export async function getFavorites(
    type?: FavoriteType
): Promise<Favorite[]> {

    const token = await getToken();

    if (!token) {
        throw new Error("Not authenticated");
    }

    const endpoint = type
        ? `/favorites?type=${type}`
        : "/favorites";

    const result = await apiRequest<FavoritesResponse>(
        endpoint,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return result.data;

}

// Remove a saved favorite
export async function removeFavorite(
    favoriteId: number
): Promise<void> {

    const token = await getToken();

    if (!token) {
        throw new Error("Not authenticated");
    }

    await apiRequest(
        `/favorites/${favoriteId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

}

// Data required to create a new favorite

export type NewFavorite = Pick<
    Favorite,
    | "itemType"
    | "itemSubtype"
    | "sourceProvider"
    | "externalItemId"
    | "itemName"
    | "address"
    | "latitude"
    | "longitude"
    | "imageUrl"
>;

// Save a new favorite

export async function addFavorite(
    favorite: NewFavorite
): Promise<Favorite> {

    const token = await getToken();

    if (!token) {
        throw new Error("Not authenticated");
    }

    const result = await apiRequest<{
        status: string;
        data: Favorite;
    }>(
        "/favorites",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(favorite),
        }
    );

    return result.data;

}

