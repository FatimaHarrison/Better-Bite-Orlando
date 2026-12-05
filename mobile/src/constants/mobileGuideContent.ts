import type { ResourceBlock, ResourcePage } from "@/constants/resourceContent";

const heading = (text: string, level: number, anchor?: string): ResourceBlock => ({ kind: "heading", level, runs: [{ text }], ...(anchor ? { anchors: [anchor] } : {}) });
const paragraph = (text: string): ResourceBlock => ({ kind: "paragraph", runs: [{ text }] });
const bullet = (text: string): ResourceBlock => ({ kind: "bullet", prefix: "•", runs: [{ text }] });
const link = (text: string, href: string): ResourceBlock => ({ kind: "paragraph", runs: [{ text, href }] });

export const MOBILE_GUIDE_IMAGES: Record<string, number> = {
    "mobile-guide-home": require("../../assets/resource-pages/mobile-guide/home.jpg"),
    "mobile-guide-grocery-filters": require("../../assets/resource-pages/mobile-guide/grocery-filters.jpg"),
    "mobile-guide-grocery-map": require("../../assets/resource-pages/mobile-guide/grocery-map.jpg"),
    "mobile-guide-restaurant-filters": require("../../assets/resource-pages/mobile-guide/restaurant-filters.jpg"),
    "mobile-guide-recipe-details": require("../../assets/resource-pages/mobile-guide/recipe-details.jpg"),
    "mobile-guide-favorites": require("../../assets/resource-pages/mobile-guide/favorites.jpg"),
    "mobile-guide-profile-preferences": require("../../assets/resource-pages/mobile-guide/profile-preferences.jpg"),
    "mobile-guide-resources": require("../../assets/resource-pages/mobile-guide/resources.jpg"),
};
const image = (name: string, alt: string): ResourceBlock => ({ kind: "image", asset: `mobile-guide-${name}`, alt });

const sections = [
    ["intro", "1. Start exploring"],
    ["login", "2. Sign in or create an account"],
    ["forgot", "3. Recover your password"],
    ["homepage", "4. Find groceries, restaurants and recipes"],
    ["navigation", "5. Save and revisit your favorites"],
    ["footer-nav", "6. Manage your account and resources"],
    ["troubleshooting", "7. Troubleshooting"],
    ["faq", "8. Questions and feedback"],
] as const;

// Native-only user guide. Leave the generated website content untouched.
// The original anchors are retained for existing resource links.
export const MOBILE_GUIDE: ResourcePage = {
    title: "Getting Started",
    source: "help.html",
    blocks: [
        heading("Your guide to Better Bite Orlando", 1),
        paragraph("Learn how to explore healthier food options, save favorites and manage your account using the mobile app."),
        heading("In this guide", 2),
        ...sections.map(([anchor, title]) => link(title, `#${anchor}`)),
        heading(sections[0][1], 2, sections[0][0]),
        paragraph("Open Home to find our three food discovery tools. You can search for food and read resources without signing in."),
        bullet("Home: explore groceries, restaurants and recipes."),
        bullet("Favorites: revisit items saved to your account."),
        bullet("Resources: read nutrition guides, FAQs and policies, or contact us."),
        bullet("Profile: sign in, create an account or manage your preferences."),
        image("home", "Personalized Home with three food discovery cards and bottom navigation"),
        link("Open Home", "index.html"),
        heading(sections[1][1], 2, sections[1][0]),
        paragraph("Sign in to save favorites and personalize your experience."),
        bullet("From Home or Profile, select Sign In or Create Account."),
        bullet("For a new account, enter your name, email, ZIP code and a password that meets the displayed requirements. Read and accept the terms and privacy policy."),
        bullet("After creating your account, return to Sign In and enter your credentials."),
        link("Sign In", "login.html"), link("Create an account", "register.html"),
        heading(sections[2][1], 2, sections[2][0]),
        bullet("From Sign In, select Forgot Password and submit your email address."),
        bullet("Check your inbox and spam folder for a reset link."),
        bullet("Copy the full link, return to the app and select Reset in the App. Paste the link into the reset form and enter a new password twice."),
        paragraph("Reset links expire after 15 minutes. Never share a reset link with anyone."),
        link("Request a reset link", "forgot-password.html"),
        heading(sections[3][1], 2, sections[3][0]),
        heading("Find Groceries", 3),
        bullet("Enter a five-digit ZIP code, choose a food category and set your search distance."),
        bullet("Search and review results in the list or on the map when available. Open details for more information or directions."),
        image("grocery-filters", "Food categories, ZIP code and search radius"),
        image("grocery-map", "Grocery search results and interactive map when available"),
        link("Find groceries", "groceries.html"),
        heading("Healthy Restaurants", 3),
        bullet("Choose your ZIP code, distance, cuisine and dietary filters, then search."),
        bullet("Select a result to view details and available directions."),
        image("restaurant-filters", "Restaurant dietary filters and search radius"),
        link("Explore restaurants", "restaurants.html"),
        heading("Healthy Recipes", 3),
        bullet("Search by keyword, category, cooking time or dietary preferences."),
        bullet("Open a recipe to review ingredients, instructions and nutrition. Adjust the serving count to scale ingredient quantities."),
        paragraph("Always check ingredients and food preparation if you have allergies or dietary restrictions."),
        image("recipe-details", "Recipe details, servings and ingredient tab"),
        link("Explore recipes", "recipes.html"),
        heading(sections[4][1], 2, sections[4][0]),
        bullet("Tap the heart on a grocery, restaurant or recipe card. Sign in when prompted."),
        bullet("Open the Favorites tab and choose Groceries, Restaurants or Recipes."),
        bullet("Open a saved item for available details. Tap its filled heart to remove it."),
        image("favorites", "Favorites organized into groceries, restaurants and recipes"),
        link("Open Favorites", "favorites.html"),
        heading(sections[5][1], 2, sections[5][0]),
        bullet("Open Profile to edit your name, ZIP code, dietary preferences and notification settings. Password changes depend on backend availability."),
        bullet("Open Resources to read nutrition articles, the FAQ, About Us, Privacy Policy and Terms and Conditions."),
        image("profile-preferences", "Profile ZIP code and dietary preferences"),
        image("resources", "Resources grouped by topic"),
        link("My Account", "profile.html"), link("Resources", "resources.html"),
        heading(sections[6][1], 2, sections[6][0]),
        bullet("If no locations appear, verify your ZIP code, expand the search distance or try fewer filters."),
        bullet("If a recipe search returns no results, change the keyword or relax the cooking time and dietary filters."),
        bullet("If a page cannot connect, check your internet connection and try again. A service may also be temporarily unavailable."),
        bullet("If a reset link has expired, request a new one."),
        heading(sections[7][1], 2, sections[7][0]),
        paragraph("Need help or want to share a suggestion? Read our frequently asked questions or send us a message."),
        link("Frequently Asked Questions", "faq.html"), link("Contact Us", "contact.html"),
    ],
};

// Preserve the web FAQ and replace only answers that differ in the mobile app.
const MOBILE_ANSWERS: Record<string, ResourceBlock[]> = {
    "How do I reset my password?": [
        bullet("Select Forgot Password on the Sign In screen and submit your email."),
        bullet("Copy the complete reset link from your email. Return to the app, select Reset in the App, paste the link and enter your new password."),
        paragraph("Reset links expire after 15 minutes. Check your spam folder if the message does not arrive."),
        link("Request a reset link", "forgot-password.html"),
    ],
    "Can I save grocery locations, restaurants, and recipes?": [
        paragraph("Yes. Sign in and tap the heart on a grocery, restaurant or recipe. Saved items appear under the Favorites tab and can be reopened or removed there."),
        link("Open Favorites", "favorites.html"),
    ],
    "Can I access Better Bite Orlando on my phone?": [
        paragraph("Yes. You can use this mobile application to explore groceries, restaurants, recipes and resources. Better Bite Orlando also offers a website for compatible browsers."),
        link("View the mobile user guide", "help.html"),
    ],
    "Can I update my profile information?": [
        paragraph("Yes. Sign in and open the Profile tab. You can manage personal information, your ZIP code, dietary preferences and notification settings. Password changes depend on backend availability."),
        link("My Account", "profile.html"),
    ],
};

export function mobileFaq(resource: ResourcePage): ResourcePage {
    return { ...resource, blocks: resource.blocks.map(block => {
        if (block.kind !== "faq") return block;
        const question = block.runs?.map(run => run.text).join("") ?? "";
        const children = Object.prototype.hasOwnProperty.call(MOBILE_ANSWERS, question) ? MOBILE_ANSWERS[question] : undefined;
        return children ? { ...block, children } : block;
    }) };
}
