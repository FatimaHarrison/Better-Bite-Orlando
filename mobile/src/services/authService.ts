import { apiRequest } from "./api";
import { saveToken, getToken } from "./tokenStorage";


export interface DietaryPreferences {
    vegetarian: boolean;
    vegan: boolean;
    glutenFree: boolean;
    organic: boolean;
    lowCarb: boolean;
    highProtein: boolean;
}

export interface NotificationPreferences {
    emailNotifications: boolean;
    recipeRecommendations: boolean;
    localFoodEvents: boolean;
    newResources: boolean;
}




export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    zipcode: string;

        dietaryPreferences?: DietaryPreferences;
    notificationPreferences?: NotificationPreferences;

}

interface LoginResponse {
    status: string;
    data: {
        user: User;
        token: string;
    };
}

// Sign in
export async function signIn(
    email: string,
    password: string
) {

    const result = await apiRequest<LoginResponse>(
        "/auth/login",
        {
            method: "POST",
            body: JSON.stringify({
                email: email.trim(),
                password,
            }),
        }
    );

    const { user, token } = result.data;

    if (!token) {
        throw new Error("Authentication token missing.");
    }

    await saveToken(token);

    return user;
}

interface ProfileResponse {
    status: string;
    data: {
        user: User;
    };
}

// Retrieve the authenticated user
export async function getCurrentUser(): Promise<User> {

    const token = await getToken();

    if (!token) {
        throw new Error("Not authenticated");
    }

    const result = await apiRequest<ProfileResponse>(
        "/auth/profile",
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return result.data.user;

}

// Update personal information

export interface ProfileUpdate {
    firstName: string;
    lastName: string;
    zipcode: string;
    dietaryPreferences?: DietaryPreferences;
}

async function accountRequest<T>(
    endpoint: string,
    body: object
): Promise<T> {

    const token = await getToken();

    if (!token) {
        throw new Error("Not authenticated");
    }

    return apiRequest<T>(endpoint, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });

}


// Update profile

export async function updateProfile(
    profile: ProfileUpdate
): Promise<User> {

    const result = await accountRequest<ProfileResponse>(
        "/auth/profile",
        profile
    );

    return result.data.user;

}


// Update notification preferences

export async function saveNotificationPreferences(
    notificationPreferences: NotificationPreferences
) {

    return accountRequest<{ message: string }>(
        "/auth/notifications",
        { notificationPreferences }
    );

}


// Change password

export async function changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
) {

    return accountRequest<{ message: string }>(
        "/auth/password",
        {
            currentPassword,
            newPassword,
            confirmPassword,
        }
    );

}