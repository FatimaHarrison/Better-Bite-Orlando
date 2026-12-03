import { apiRequest } from "./api";

export interface ContactMessage {
    name: string;
    email: string;
    subject: string;
    message: string;
}

export async function sendContactMessage(message: ContactMessage) {
    const response = await apiRequest<{ success?: boolean; message?: string }>(
        "/contact", {
            method: "POST",
            body: JSON.stringify(message),
        }
    );
    if (response.success !== true) {
        throw new Error("We could not confirm your submission. Please contact us by email if needed.");
    }
    return response;
}
