import type {
    DietaryPreferences,
    NotificationPreferences,
} from "@/services/authService";

import type {
    BBOIconName,
} from "@/components/BBOIcon";


// Dietary preferences

export const DEFAULT_DIETARY_PREFERENCES: DietaryPreferences = {

    vegetarian: false,
    vegan: false,
    glutenFree: false,
    organic: false,
    lowCarb: false,
    highProtein: false,

};


interface DietaryOption {
    key: keyof DietaryPreferences;
    label: string;
    icon: BBOIconName;
    color: string;

}

interface DietaryGroup {
    title: string;
    options: DietaryOption[];
}

export const DIETARY_GROUPS: DietaryGroup[] = [

    {
        title: "General Preferences",
        options: [
            {
                key: "vegetarian",
                label: "Vegetarian",
                icon: "vegetarian",
                color: "#356B35",
            },
            {
                key: "vegan",
                label: "Vegan",
                icon: "flower",
                color: "#235344",
            },
            {
                key: "glutenFree",
                label: "Gluten-Free",
                icon: "shieldCheck",
                color: "#7945A6",
            },
        ],
    },

    {
        title: "Restaurant Preferences",
        options: [
            {
                key: "organic",
                label: "Organic",
                icon: "organic",
                color: "#89580F",
            },
        ],
    },

    {
        title: "Recipe Preferences",
        options: [
            {
                key: "lowCarb",
                label: "Low Carb",
                icon: "lowCarb",
                color: "#245E78",
            },
            {
                key: "highProtein",
                label: "High Protein",
                icon: "highProtein",
                color: "#A34D16",
            },
        ],
    },

];

// Notification preferences

export const DEFAULT_NOTIFICATION_PREFERENCES:
    NotificationPreferences = {

    emailNotifications: true,
    recipeRecommendations: true,
    localFoodEvents: false,
    newResources: true,

};


interface NotificationOption {
    key: keyof NotificationPreferences;
    title: string;
    description: string;
    icon: BBOIconName;
}


export const NOTIFICATION_OPTIONS: NotificationOption[] = [

    {
        key: "emailNotifications",
        title: "Email Notifications",
        description:
            "News, recipes, and community resources.",
        icon: "email",
    },

    {
        key: "recipeRecommendations",
        title: "Recipe Recommendations",
        description:
            "Get personalized recipe suggestions.",
        icon: "nutrition",
    },

    {
        key: "localFoodEvents",
        title: "Local Food Events",
        description:
            "Farmers markets and community events.",
        icon: "calendar",
    },

    {
        key: "newResources",
        title: "New Resources",
        description:
            "Nutrition guides and food assistance.",
        icon: "recipe",
    },

];

// Enable after the updated password API is integrated
export const PASSWORD_UPDATE_ENABLED = false;