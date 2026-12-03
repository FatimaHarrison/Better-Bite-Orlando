import { apiRequest } from "./api";

import type { DietaryPreferences } from "./authService";


export interface RestaurantLocation {

    id: string | number | null;

    name: string | null;

    address: string | null;

    latitude: number | null;

    longitude: number | null;

    website?: string | null;

    openingHours?: string | null;

    cuisine?: string | null;

    dietaryOptions?: string[] | string | null;

    menuUrl?: string | null;

    distanceMiles?: number;

}


// Supported cuisines

export const CUISINES = [
    "All Cuisines",
    "Mexican",
    "Italian",
    "American",
    "Asian",
] as const;


export type Cuisine = typeof CUISINES[number];


// Geoapify cuisine categories

const CUISINE_CATEGORIES: Record<Cuisine, string> = {

    "All Cuisines": "catering.restaurant",

    Mexican: "catering.restaurant.mexican",

    Italian: "catering.restaurant.italian",

    American: "catering.restaurant.american",

    Asian: "catering.restaurant.asian",

};


// Search restaurants

export async function searchRestaurants(

    zipcode: string,

    distance: number,

    dietaryPreferences: Partial<DietaryPreferences>,

    cuisine: Cuisine

): Promise<RestaurantLocation[]> {

    const params = new URLSearchParams({

        location: zipcode,

        maxDistance: String(distance),

        category: CUISINE_CATEGORIES[cuisine],

        limit: "100",

    });


    // Dietary conditions supported by Geoapify

    const conditions: string[] = [];

    if (dietaryPreferences.vegetarian) {
        conditions.push("vegetarian");
    }

    if (dietaryPreferences.vegan) {
        conditions.push("vegan");
    }

    if (dietaryPreferences.glutenFree) {
        conditions.push("gluten_free");
    }

    if (dietaryPreferences.organic) {
        conditions.push("organic");
    }


    if (conditions.length > 0) {

        params.set(
            "conditions",
            conditions.join(",")
        );

    }


    return apiRequest<RestaurantLocation[]>(

        `/places/restaurants?${params.toString()}`,

        {
            method: "GET",
        }

    );

}