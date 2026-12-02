export const WEBSITE_BASE_URL = (
    process.env.EXPO_PUBLIC_WEBSITE_URL ||
    "https://dev.betterbiteorlando.com"
).replace(/\/+$/, "");

export const RESOURCE_URLS = {

    blog:
        `${WEBSITE_BASE_URL}/pages/dietary-guidelines-healthy-eating.html`,

    nutrition:
        `${WEBSITE_BASE_URL}/pages/how-to-read-nutrition-labels.html`,

    faq:
        `${WEBSITE_BASE_URL}/pages/faq.html`,

    gettingStarted:
        `${WEBSITE_BASE_URL}/pages/help.html`,

    contact:
        `${WEBSITE_BASE_URL}/pages/contact.html`,

    about:
        `${WEBSITE_BASE_URL}/pages/about.html`,

    privacy:
        `${WEBSITE_BASE_URL}/pages/privacy.html`,

    terms:
        `${WEBSITE_BASE_URL}/pages/terms.html`,

} as const;