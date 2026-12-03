import { API_BASE_URL, ApiError } from "./api";

import type { DietaryPreferences } from "./authService";


// Dedicated recipe API configuration

const RECIPES_API_BASE_URL = (
    process.env.EXPO_PUBLIC_RECIPES_API_URL ||
    API_BASE_URL
).replace(/\/+$/, "");


// Recipe API requests

async function recipeRequest<T>(
    endpoint: string
): Promise<T> {

    const response = await fetch(
        `${RECIPES_API_BASE_URL}${endpoint}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            credentials: "omit",
        }
    );

    const result = await response.json();

    if (!response.ok) {

        throw new ApiError(
            result.message ||
            result.error ||
            "Unable to retrieve recipes.",
            response.status
        );

    }

    return result as T;

}


// Recipe interface

export interface Recipe {

    id: number | null;
    title: string | null;
    image: string | null;
    readyInMinutes: number | null;
    servings: number | null;
    source: string | null;
    healthScore: number | null;

    nutrition: {
        calories: number | null;
        protein: number | null;
        carbs: number | null;
        fat: number | null;
        saturatedFat: number | null;
        sugar: number | null;
    };

    dietary: {
        vegetarian: boolean;
        vegan: boolean;
        glutenFree: boolean;
        ketogenic: boolean;
    };

    ingredients?: {
        id: number | null;
        name: string | null;
        original: string | null;
        amount: number | null;
        unit: string | null;
    }[];

    instructions: {
        number: number;
        step: string;
    }[];

}


// Recipe categories matching the website

export const RECIPE_CATEGORIES = [

    { label: "All Recipes", value: "" },
    { label: "Main Courses", value: "main course" },
    { label: "Side Dishes", value: "side dish" },
    { label: "Breakfast", value: "breakfast" },
    { label: "Salads", value: "salad" },
    { label: "Soups", value: "soup" },

] as const;


// Cooking time options

export const COOKING_TIMES = [0, 15, 30, 45, 60];


// Search filters

export interface RecipeFilters {

    query: string;
    category: string;
    maxReadyTime: number;
    dietary: DietaryPreferences;

}


// Recipe search response

interface RecipeSearchResponse {

    results: Recipe[];
    offset: number;
    number: number;
    upstreamTotalResults: number | null;

}


// Search recipes

export async function searchRecipes(
    filters: RecipeFilters,
    offset = 0
): Promise<RecipeSearchResponse> {

    const params = new URLSearchParams({

        number: "18",
        offset: String(offset),

    });


    // Keyword search

    if (filters.query.trim()) {

        params.set("query", filters.query.trim());

    }


    // Recipe category

    if (filters.category) {

        params.set("mealType", filters.category);

    }


    // Maximum cooking time

    if (filters.maxReadyTime > 0) {

        params.set(
            "maxReadyTime",
            String(filters.maxReadyTime)
        );

    }


    // Dietary preferences

    const diets: string[] = [];

    if (filters.dietary.vegetarian) {

        diets.push("vegetarian");

    }

    if (filters.dietary.vegan) {

        diets.push("vegan");

    }

    if (filters.dietary.glutenFree) {

        diets.push("gluten free");

    }

    if (diets.length > 0) {

        params.set("diet", diets.join(","));

    }


    // Low Carb

    if (filters.dietary.lowCarb) {

        params.set("maxCarbs", "20");

    }


    // High Protein

    if (filters.dietary.highProtein) {

        params.set("minProtein", "30");

    }


    // Execute search

    return recipeRequest<RecipeSearchResponse>(
        `/recipes?${params.toString()}`
    );

}


// Retrieve complete recipe information

export async function getRecipeById(
    id: number
): Promise<Recipe> {

    return recipeRequest<Recipe>(
        `/recipes/${id}`
    );

}
