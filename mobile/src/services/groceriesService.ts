import { apiRequest } from "./api";

export type GroceryCategory =
    | "all"
    | "groceries"
    | "farmers-markets"
    | "food-pantries";

export interface GroceryLocation {

    id: string | number | null;
    name: string | null;

    type:
        | "grocery"
        | "farmers-market"
        | "food-pantry";

    address: string | null;
    latitude: number | null;
    longitude: number | null;

    website?: string | null;
    url?: string | null;

    openingHours?: string | null;
    description?: string | null;

    distanceMiles?: number;

}

// Search grocery locations

export async function searchGroceries(
    zipcode: string,
    category: GroceryCategory,
    distance: number
): Promise<GroceryLocation[]> {

const types = category === "all"
    ? "groceries,farmers-markets,food-pantries"
    : category;

const params = new URLSearchParams({
    location: zipcode,
    types: types,
    maxDistance: String(distance),
});




    const results = await apiRequest<GroceryLocation[]>(
        `/places/groceries?${params.toString()}`,
        {
            method: "GET",
        }
    );

    return results;

}