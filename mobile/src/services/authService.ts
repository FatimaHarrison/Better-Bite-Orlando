import { apiRequest } from "./api";
import { saveToken, getToken } from "./tokenStorage";

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    zipcode: string;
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