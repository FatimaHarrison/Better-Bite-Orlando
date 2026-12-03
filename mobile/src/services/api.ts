// Better Bite Orlando API configuration

export const API_BASE_URL = (
    process.env.EXPO_PUBLIC_API_URL ||
    "http://127.0.0.1:3001"
).replace(/\/+$/, "");



export class ApiError extends Error {

    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "ApiError";
    }

}




// Centralized HTTP requests
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

console.log("API Request:", `${API_BASE_URL}${endpoint}`);

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        }
    );

    const result = await response.json();

    if (!response.ok) {
    throw new ApiError(
        result.error || "Something went wrong.",
        response.status
    );
}

    return result as T;
}