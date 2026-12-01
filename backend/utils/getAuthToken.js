export const getAuthToken = (req) => {

    // Mobile authentication: Bearer token
    const authHeader = req.headers.authorization;

    if (authHeader !== undefined) {

        const match = /^Bearer\s+(\S+)$/i.exec(authHeader);

        return match ? match[1] : null;

    }

    // Website authentication: HTTP-only cookie
    const authCookie = req.headers.cookie
        ?.split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("bbo_auth="));

    return authCookie?.slice("bbo_auth=".length) || null;

};