import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "bbo_auth_token";

// Store authentication token
export async function saveToken(token: string) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Retrieve authentication token
export async function getToken() {
    return await SecureStore.getItemAsync(TOKEN_KEY);
}

// Remove authentication token
export async function removeToken() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
}