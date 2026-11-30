
/* Better Bite Orlando | Groceries */

// ==========================================
// API
// ==========================================

const GROCERY_API_URL =
    `${window.BBO_CONFIG.API_BASE_URL}/places/groceries`;

// Shared Favorites Controller
const groceryFavorites =
    window.BBOFavoriteButtons.createController("grocery");

// ==========================================
// DOM ELEMENTS
// ==========================================

const groceryForm = document.getElementById("grocery-search-form");
const groceryZip = document.getElementById("grocery-zip");
const groceryCategory = document.getElementById("grocery-category");
const groceryRadius = document.getElementById("grocery-radius");
const groceryResults = document.getElementById("grocery-results-list");
const groceryResultsCount = document.getElementById("results-count");

// Grocery details modal
const groceryModalElement = document.getElementById("groceryDetailsModal");
const groceryDetailsContent = document.getElementById("grocery-details-content");
const groceryModalTitle = document.getElementById("groceryDetailsModalLabel");

// Category navigation buttons
const categoryButtons = document.querySelectorAll(
    ".category-navigation .category-btn"
);

// Sorting dropdown
const grocerySort = document.getElementById("grocer-sort");

// Store the latest results from the API
let groceryLocations = [];

// Grocery map
let groceryMap = null;
let groceryMarkers = null;
let locationMarkers = new Map();


// ==========================================
// FAVORITES INTEGRATION
// ==========================================

// Convert a grocery location into the shared Favorites API format.
function getGroceryFavoriteItem(location) {

    const subtypes = {
        grocery: "grocery-store",
        "farmers-market": "farmers-market",
        "food-pantry": "food-pantry"
    };

    if (
        location.id == null ||
        String(location.id).trim() === "" ||
        !subtypes[location.type]
    ) {
        return null;
    }

    return {
        itemType: "grocery",
        itemSubtype: subtypes[location.type],
        sourceProvider:
            location.type === "food-pantry"
                ? "feeding-america"
                : "geoapify",
        externalItemId: String(location.id).trim(),
        itemName: location.name || "Unnamed Location",
        address:
            typeof location.address === "string"
                ? location.address
                : null,
        latitude: location.latitude ?? null,
        longitude: location.longitude ?? null
    };
}


// ==========================================
// GOOGLE MAPS DIRECTIONS
// ==========================================

function getGoogleMapsDirectionsUrl(location, mode = "drivering") {

    const mapsUrl = new URL(
        "https://www.google.com/maps/dir/"
    );

    mapsUrl.searchParams.set("api", "1");

    // Coordinates when available
    const lat = Number(location.latitude);
    const lon = Number(location.longitude);

    const hasCoordinates =
        location.latitude != null &&
        location.longitude != null &&
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        lat >= -90 &&
        lat <= 90 &&
        lon >= -180 &&
        lon <= 180;

    const destination = hasCoordinates
        ? `${lat},${lon}`
        : `${location.name || ""},${location.address || ""}`;

    mapsUrl.searchParams.set("destination", destination);
    mapsUrl.searchParams.set("travelmode", mode);

    return mapsUrl.toString();
}


// ==========================================
// GROCERY CATEGORIES
// ==========================================

// Convert selected category into backend API values
function getGroceryTypes(category) {

    if (category === "all") {
        return "groceries,farmers-markets,food-pantries";
    }

    return category;
}


// Get category appearance
function getGroceryAppearance(type) {

    const categories = {
        grocery: {
            cardClass: "category-grocery",
            icon: "bi-shop"
        },
        "farmers-market": {
            cardClass: "category-farmers",
            icon: "bi-flower1"
        },
        "food-pantry": {
            cardClass: "category-pantry",
            icon: "bi-heart"
        }
    };

    return categories[type] || {
        cardClass: "category-grocery",
        icon: "bi-shop"
    };
}


// Format grocery address
function formatGroceryAddress(name, address) {

    if (!address) {
        return "Address unavailable";
    }

    const fullAddress = String(address).trim();
    const businessName = String(name || "").trim();

    if (!businessName) {
        return fullAddress;
    }

    const prefix = `${businessName},`;

    if (
        fullAddress.toLowerCase().startsWith(
            prefix.toLowerCase()
        )
    ) {
        return fullAddress.slice(prefix.length).trim();
    }

    return fullAddress;
}


// ==========================================
// CATEGORY NAVIGATION
// ==========================================

function syncCategoryNavigation(category) {

    categoryButtons.forEach((button) => {

        const isActive = button.dataset.category === category;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}


// ==========================================
// GROCERY DETAILS MODAL
// ==========================================

function showGroceryDetails(location) {

    // Focus the selected grocery on the map
    const selectedMarker = locationMarkers.get(location);

    if (selectedMarker && groceryMap) {

        groceryMap.setView(
            selectedMarker.getLatLng(),
            15
        );

        selectedMarker.openPopup();
    }

    const name = location.name || "Unnamed Location";

    const address = formatGroceryAddress(
        name,
        location.address
    );

    const distance =
        location.distanceMiles != null &&
        Number.isFinite(Number(location.distanceMiles))
            ? `${Number(location.distanceMiles).toFixed(1)} miles away`
            : "Distance unavailable";

    const hours = location.openingHours || "Hours unavailable";

    // Category information
    const categories = {
        grocery: "Grocery Store",
        "farmers-market": "Farmers Market",
        "food-pantry": "Food Pantry"
    };

    const category = categories[location.type] || "Food Resource";

    // Update modal title
    groceryModalTitle.textContent = name;

    // Clear previous grocery information
    groceryDetailsContent.replaceChildren();

    // Store information container
    const details = document.createElement("div");
    details.className = "grocery-modal-details";

    // Image placeholder
    const image = document.createElement("div");
    image.className = "grocery-modal-image";

    const imageIcon = document.createElement("i");

    const appearance = getGroceryAppearance(location.type);

    imageIcon.className = `bi ${appearance.icon}`;

    details.classList.add(appearance.cardClass);

    image.appendChild(imageIcon);

    // Heading
    const heading = document.createElement("div");
    heading.className = "grocery-modal-heading";

    const title = document.createElement("h3");
    title.textContent = name;

    const badge = document.createElement("span");
    badge.className = "grocery-modal-badge";
    badge.textContent = category;

    heading.append(title, badge);

    // Address
    const addressSection = document.createElement("div");
    addressSection.className = "grocery-modal-address";

    const addressIcon = document.createElement("i");
    addressIcon.className = "bi bi-geo-alt";

    const addressText = document.createElement("p");
    addressText.textContent = address;

    addressSection.append(addressIcon, addressText);

    // Distance
    const distanceText = document.createElement("p");
    distanceText.className = "grocery-modal-distance";
    distanceText.textContent = `Distance: ${distance}`;

    // Opening hours
    const hoursSection = document.createElement("div");
    hoursSection.className = "grocery-modal-hours";

    const hoursTitle = document.createElement("h4");
    hoursTitle.textContent = "Operating Hours";

    const hoursText = document.createElement("p");
    hoursText.textContent = `🕒 ${hours}`;

    hoursSection.append(hoursTitle, hoursText);

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "grocery-modal-actions";

    // Directions transportation options
    const hasValidAddress = address !== "Address unavailable";

    const hasValidCoordinates =
        location.latitude != null &&
        location.longitude != null &&
        Number.isFinite(Number(location.latitude)) &&
        Number.isFinite(Number(location.longitude)) &&
        Number(location.latitude) >= -90 &&
        Number(location.latitude) <= 90 &&
        Number(location.longitude) >= -180 &&
        Number(location.longitude) <= 180;

    if (hasValidAddress || hasValidCoordinates) {

        const directionsContainer = document.createElement("div");
        directionsContainer.className = "grocery-directions-container";

        const directionsTitle = document.createElement("h4");
        directionsTitle.textContent = "Get Directions";

        const directionsButtons = document.createElement("div");
        directionsButtons.className = "grocery-directions-buttons";

        const transportationModes = [
            {
                label: "Drive",
                mode: "driving",
                icon: "bi-car-front"
            },
            {
                label: "Bus",
                mode: "transit",
                icon: "bi-bus-front"
            },
            {
                label: "Walk",
                mode: "walking",
                icon: "bi-person-walking"
            }
        ];

        transportationModes.forEach((transport) => {

            const link = document.createElement("a");

            link.href = getGoogleMapsDirectionsUrl(
                location,
                transport.mode
            );

            link.target = "_blank";
            link.rel = "noopener noreferrer";

            link.className = "btn btn-outline-success";

            const icon = document.createElement("i");
            icon.className = `bi ${transport.icon} me-2`;

            link.append(
                icon,
                document.createTextNode(transport.label)
            );

            directionsButtons.appendChild(link);
        });

        directionsContainer.append(
            directionsTitle,
            directionsButtons
        );

        actions.appendChild(directionsContainer);
    }


    // Website link when available
    let hasValidWebsite = false;

    if (location.website) {

        try {

            const rawWebsite = String(location.website).trim();

            // Add HTTPS if the website has no protocol
            const websiteUrl = /^https?:\/\//i.test(rawWebsite)
                ? rawWebsite
                : `https://${rawWebsite}`;

            const url = new URL(websiteUrl);

            // Only allow valid HTTP and HTTPS sites
            if (
                ["https:", "http:"].includes(url.protocol) &&
                url.hostname.includes(".")
            ) {

                const website = document.createElement("a");

                website.href = url.href;
                website.target = "_blank";
                website.rel = "noopener noreferrer";

                website.className = "btn btn-outline-primary";
                website.textContent = "Visit Website";

                actions.appendChild(website);

                hasValidWebsite = true;
            }

        } catch (error) {

            console.warn("Invalid grocery website URL:", error);
        }
    }

    // Show message when website information is unavailable
    if (!hasValidWebsite) {

        const message = document.createElement("p");

        message.className = "grocery-website-unavailable";

        const icon = document.createElement("i");
        icon.className = "bi bi-info-circle";
        icon.setAttribute("aria-hidden", "true");

        message.append(
            icon,
            document.createTextNode(
                "Website information is not available for this location."
            )
        );

        actions.appendChild(message);
    }

    details.append(
        image,
        heading,
        addressSection,
        distanceText,
        hoursSection,
        actions
    );

    groceryDetailsContent.appendChild(details);

    // Open Bootstrap modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        groceryModalElement
    );

    modal.show();
}


// ==========================================
// SORT GROCERY LOCATIONS
// ==========================================

function sortGroceryResults(locations) {

    const sortedLocations = [...locations];

    if (grocerySort.value === "name") {

        sortedLocations.sort((a, b) =>
            (a.name || "").localeCompare(b.name || "")
        );

    } else {

        sortedLocations.sort((a, b) => {

            const distanceA =
                a.distanceMiles != null &&
                a.distanceMiles !== "" &&
                Number.isFinite(Number(a.distanceMiles))
                    ? Number(a.distanceMiles)
                    : Infinity;

            const distanceB =
                b.distanceMiles != null &&
                b.distanceMiles !== "" &&
                Number.isFinite(Number(b.distanceMiles))
                    ? Number(b.distanceMiles)
                    : Infinity;

            return distanceA - distanceB;
        });
    }

    return sortedLocations;
}


// ==========================================
// INITIALIZE LEAFLET MAP
// ==========================================

function initializeGroceryMap() {

    // Default location: Orlando, FL
    groceryMap = L.map("grocery-map").setView(
        [28.5383, -81.3792],
        11
    );

    // OpenStreetMap
    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }
    ).addTo(groceryMap);

    // Layer for grocery locations
    groceryMarkers = L.featureGroup().addTo(groceryMap);
}


// ==========================================
// UPDATE GROCERY MAP
// ==========================================

function updateGroceryMap(locations) {

    if (!groceryMap || !groceryMarkers) {
        return;
    }

    // Clear previous markers
    groceryMarkers.clearLayers();
    locationMarkers.clear();

    locations.forEach((location) => {

        const lat = Number(location.latitude);
        const lon = Number(location.longitude);

        // Skip invalid coordinates
        if (
            location.latitude == null ||
            location.longitude == null ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return;
        }

        // Create marker
        const marker = L.marker([lat, lon]);

        // Create popup
        const popup = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent =
            location.name || "Unnamed Location";

        const address = document.createElement("p");
        address.textContent =
            location.address || "Address unavailable";

        address.style.margin = "5px 0 0";

        // Transportation options inside map popup
        const directionsContainer = document.createElement("div");

        directionsContainer.className = "grocery-map-directions";

        const hasDestination =
            location.latitude != null &&
            location.longitude != null &&
            Number.isFinite(Number(location.latitude)) &&
            Number.isFinite(Number(location.longitude)) &&
            Number(location.latitude) >= -90 &&
            Number(location.latitude) <= 90 &&
            Number(location.longitude) >= -180 &&
            Number(location.longitude) <= 180;

        if (hasDestination) {

            const transportationModes = [
                {
                    label: "Drive",
                    mode: "driving",
                    icon: "bi-car-front"
                },
                {
                    label: "Bus",
                    mode: "transit",
                    icon: "bi-bus-front"
                },
                {
                    label: "Walk",
                    mode: "walking",
                    icon: "bi-person-walking"
                }
            ];

            transportationModes.forEach((transport) => {

                const link = document.createElement("a");

                link.href = getGoogleMapsDirectionsUrl(
                    location,
                    transport.mode
                );

                link.target = "_blank";
                link.rel = "noopener noreferrer";

                link.className = "grocery-map-direction-link";

                const icon = document.createElement("i");
                icon.className = `bi ${transport.icon}`;

                link.append(
                    icon,
                    document.createTextNode(` ${transport.label}`)
                );

                directionsContainer.appendChild(link);
            });
        }

        popup.append(
            name,
            address,
            directionsContainer
        );

        marker.bindPopup(popup);

        // Add marker to map
        marker.addTo(groceryMarkers);

        // Save marker for card interaction
        locationMarkers.set(location, marker);
    });

    // Zoom to display grocery locations
    if (groceryMarkers.getLayers().length > 0) {

        groceryMap.fitBounds(
            groceryMarkers.getBounds(),
            {
                padding: [30, 30],
                maxZoom: 14
            }
        );
    }

    groceryMap.invalidateSize();
}


// ==========================================
// RENDER GROCERY RESULTS
// ==========================================

function renderGroceryResults(locations) {

    groceryResults.replaceChildren();

    locations.forEach((location) => {

        // Create grocery card
        const card = document.createElement("button");
        card.type = "button";

        const appearance = getGroceryAppearance(location.type);

        card.className =
            `grocery-result-card ${appearance.cardClass}`;

        // Store information
        const name = location.name || "Unnamed Location";

        const address = formatGroceryAddress(
            name,
            location.address
        );

        const distance =
            location.distanceMiles != null &&
            location.distanceMiles !== "" &&
            Number.isFinite(Number(location.distanceMiles))
                ? `${Number(location.distanceMiles).toFixed(1)} miles away`
                : "Distance unavailable";

        const hours = location.openingHours || "Hours unavailable";

        // Create card content
        const content = document.createElement("div");
        content.className = "grocery-card-content";

        const icon = document.createElement("div");
        icon.className = "grocery-card-icon";

        const iconElement = document.createElement("i");
        iconElement.className = `bi ${appearance.icon}`;

        icon.appendChild(iconElement);

        const information = document.createElement("div");
        information.className = "grocery-card-info";

        const title = document.createElement("h3");
        title.textContent = name;

        const distanceText = document.createElement("p");
        distanceText.className = "grocery-card-distance";
        distanceText.textContent = distance;

        const addressText = document.createElement("p");
        addressText.className = "grocery-card-address";
        addressText.textContent = address;

        const hoursText = document.createElement("p");
        hoursText.className = "grocery-card-hours";

        const clockIcon = document.createElement("i");
        clockIcon.className = "bi bi-clock me-1";

        hoursText.append(
            clockIcon,
            document.createTextNode(hours)
        );

        information.append(
            title,
            distanceText,
            addressText,
            hoursText
        );

        const arrow = document.createElement("i");
        arrow.className = "bi bi-chevron-right grocery-card-arrow";

        content.append(icon, information, arrow);
        card.appendChild(content);

        // Open grocery details modal when card is clicked
        card.addEventListener("click", () => {
            showGroceryDetails(location);
        });

        // ==========================================
        // SHARED FAVORITES BUTTON
        // ==========================================

        // Wrap card and favorite button in a separate row.
        // This keeps the heart button outside the clickable card.
        const row = document.createElement("div");
        row.className = "grocery-result-row";

        row.appendChild(card);

        const favoriteItem = getGroceryFavoriteItem(location);

        if (favoriteItem) {

            const favoriteButton =
                groceryFavorites.createButton(favoriteItem);

            row.appendChild(favoriteButton);
        }

        // Add completed row to results
        groceryResults.appendChild(row);

    });

}


// ==========================================
// RETRIEVE USER ZIP CODE
// ==========================================

async function loadUserZipCode() {

    try {

        const response = await fetch(
            `${window.BBO_CONFIG.API_BASE_URL}/auth/profile`,
            {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            }
        );

        // Guest user or expired session
        if (!response.ok) {
            return;
        }

        const result = await response.json();

        const user = result.data?.user;

        const savedZip = user?.defaultZipCode ?? user?.zipcode;

        if (savedZip != null) {

            const zipcode = String(savedZip).padStart(5, "0");

            if (!groceryZip.value.trim()) {
                groceryZip.value = zipcode;
            }
        }

    } catch (error) {

        console.warn("Unable to retrieve user ZIP code:", error);
    }
}


// ==========================================
// SEARCH GROCERY LOCATIONS
// ==========================================

async function searchGroceries(event) {

    event.preventDefault();

    const zip = groceryZip.value.trim();
    const category = groceryCategory.value;
    const types = getGroceryTypes(category);
    const radius = Number(groceryRadius.value);

    syncCategoryNavigation(category);

    const params = new URLSearchParams({
        location: zip,
        types: types,
        maxDistance: String(radius)
    });

    groceryResults.textContent = "Searching for grocery locations...";
    groceryResultsCount.textContent = "0";

    // Clear previous map markers before searching
    if (groceryMarkers) {
        groceryMarkers.clearLayers();
        locationMarkers.clear();
    }

    try {

        const response = await fetch(
            `${GROCERY_API_URL}?${params}`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Unable to retrieve grocery locations."
            );
        }

        if (!Array.isArray(data)) {
            throw new Error("Unexpected API response format.");
        }

        console.log("Grocery API results:", data);

        groceryResultsCount.textContent = data.length;

        if (data.length === 0) {

            groceryResults.replaceChildren();

            const message = document.createElement("p");

            message.className = "grocery-empty-message";

            message.textContent =
                "No location found within the selected radius. Try increasing your search radius or entering a different ZIP code.";

            groceryResults.appendChild(message);

            groceryLocations = [];

            return;
        }

        // Save the latest API results
        groceryLocations = data;

        // Display grocery cards
        renderGroceryResults(
            sortGroceryResults(groceryLocations)
        );

        // Update map markers with latest search results
        updateGroceryMap(groceryLocations);

    } catch (error) {

        console.error("Grocery search failed:", error);

        groceryResults.textContent =
            `Unable to load location: ${error.message}`;
    }
}


// ==========================================
// INITIALIZE GROCERY PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    // Load shared favorites before creating favorite buttons
    await groceryFavorites.load();

    // Search form
    groceryForm.addEventListener("submit", searchGroceries);

    // Initialize interactive map
    initializeGroceryMap();

    // Retrieve user ZIP code if available
    loadUserZipCode();

    // Dropdown category selection
    groceryCategory.addEventListener("change", () => {

        const selectedCategory = groceryCategory.value;

        syncCategoryNavigation(selectedCategory);
    });

    // Category navigation buttons
    categoryButtons.forEach((button) => {

        button.addEventListener("click", () => {

            const selectedCategory = button.dataset.category;

            // Update dropdown
            groceryCategory.value = selectedCategory;

            // Update active navigation button
            syncCategoryNavigation(selectedCategory);

            // Automatically search using selected category
            groceryForm.requestSubmit();

        });

    });

    // Update sorting without requesting the API again
    grocerySort.addEventListener("change", () => {

        if (groceryLocations.length === 0) {
            return;
        }

        renderGroceryResults(
            sortGroceryResults(groceryLocations)
        );

    });

    // Sync category selection when page loads
    syncCategoryNavigation(groceryCategory.value);

});
