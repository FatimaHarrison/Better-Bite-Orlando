/* Better Bite Orlando | Groceries */

// API
const GROCERY_API_URL = `${window.BBO_CONFIG.API_BASE_URL}/places/groceries`;

const groceryFavorites =
  window.BBOFavoriteButtons.createController("grocery");

// DOM Elements
const groceryForm = document.getElementById("grocery-search-form");
const groceryZip = document.getElementById("grocery-zip");
const groceryCategory = document.getElementById("grocery-category");
const groceryRadius = document.getElementById("grocery-radius");
const groceryResults = document.getElementById("grocery-results-list");
const groceryResultsCount = document.getElementById("results-count");

// Grocery details modal
const groceryModalElement = document.getElementById("groceryDetailsModal");
const groceryDetailsContent = document.getElementById(
  "grocery-details-content",
);
const groceryModalTitle = document.getElementById("groceryDetailsModalLabel");

// category navigation buttons
const categoryButtons = document.querySelectorAll(
  ".category-navigation .category-btn",
);

// Sorting dropdown
const grocerySort = document.getElementById("grocer-sort");

// Mobile grocery pagination
const MOBILE_RESULTS_LIMIT = 15;

const groceryLoadMore = document.getElementById("grocery-load-more");

const groceryPageStatus = document.getElementById("grocery-page-status");

const mobileGroceryQuery = window.matchMedia("(max-width: 991.98px)");

let visibleGroceryCount = MOBILE_RESULTS_LIMIT;

// store the latest result from the API
let groceryLocations = [];

let grocerySearchInProgress = false;

// grocery map
let groceryMap = null;
let groceryMarkers = null;
let locationMarkers = new Map();

// Google maps transportation direction
function getGoogleMapsDirectionsUrl(location, mode = "drivering") {
  const mapsUrl = new URL("https://www.google.com/maps/dir/");

  mapsUrl.searchParams.set("api", "1");

  // coordinates when available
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

// Convert the selected category into backend API values
function getGroceryTypes(category) {
  if (category === "all") {
    return "groceries,farmers-markets,food-pantries";
  }

  return category;
}

function getGroceryAppearance(type) {
  const categories = {
    grocery: {
      cardClass: "category-grocery",
      icon: "bi-shop",
    },
    "farmers-market": {
      cardClass: "category-farmers",
      icon: "bi-flower1",
    },
    "food-pantry": {
      cardClass: "category-pantry",
      icon: "bi-heart",
    },
  };

  return (
    categories[type] || {
      cardClass: "category-grocery",
      icon: "bi-shop",
    }
  );
}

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

  if (fullAddress.toLowerCase().startsWith(prefix.toLowerCase())) {
    return fullAddress.slice(prefix.length).trim();
  }

  return fullAddress;
}

// sync category button with dropdown
function syncCategoryNavigation(category) {
  categoryButtons.forEach((button) => {
    const isActive = button.dataset.category === category;

    button.classList.toggle("active", isActive);

    button.setAttribute("aria-pressed", String(isActive));
  });
}

  // Convert 24-hour time to 12-hour time
function formatGroceryTime(time) {
  const [hour, minute] = time.split(":").map(Number);

  // Handle midnight at the end of the day
if (hour === 24 && minute === 0) {
  return "12 AM";
}

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return time;
  }

  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  const formattedMinute =
    minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;

  return `${formattedHour}${formattedMinute} ${period}`;
}

// Format grocery opening hours
function formatGroceryHours(openingHours) {
  if (
    typeof openingHours !== "string" ||
    !openingHours.trim() ||
    openingHours.trim().toLowerCase() === "hours unavailable"
  ) {
    return [];
  }

  if (openingHours.trim() === "24/7") {
    return [
      {
        days: "Every day",
        time: "Open 24 hours",
      },
    ];
  }

  const dayNames = {
    Mo: "Mon",
    Tu: "Tue",
    We: "Wed",
    Th: "Thu",
    Fr: "Fri",
    Sa: "Sat",
    Su: "Sun",
  };

  return openingHours
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(
        /^(.+?)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/
      );

      if (!match) {
        return {
          days: "Schedule",
          time: part,
        };
      }

      const days = match[1]
        .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (day) => dayNames[day])
        .replace(/\s*-\s*/g, "–");

      const start = formatGroceryTime(match[2]);
      const end = formatGroceryTime(match[3]);

      return {
        days,
        time: `${start} - ${end}`,
      };
    });
}


// display selected grocery details
function showGroceryDetails(location) {

// focus the selected grocery on map
  const selectedMarker = locationMarkers.get(location);

if (selectedMarker && groceryMap) {
    groceryMap.setView(selectedMarker.getLatLng(), 15);

    groceryMap.closePopup();
}

  const name = location.name || "Unnamed Location";
  const address = formatGroceryAddress(name, location.address);

  const distance =
    location.distanceMiles != null &&
    Number.isFinite(Number(location.distanceMiles))
      ? `${Number(location.distanceMiles).toFixed(1)} miles away`
      : "Distance unavailable";



  // category information
  const categories = {
    grocery: "Grocery Store",
    "farmers-market": "Farmers Market",
    "food-pantry": "Food Pantry",
  };

  const category = categories[location.type] || "Food Resource";

  // update modal title
  groceryModalTitle.textContent = name;

  // clear previous grocery information
  groceryDetailsContent.replaceChildren();

  // store information container
  const details = document.createElement("div");
  details.className = "grocery-modal-details";

  //image placeholder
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

  const badge = document.createElement("span");
  badge.className = "grocery-modal-badge";
  badge.textContent = category;

heading.appendChild(badge);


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
hoursTitle.textContent = "Opening Hours";

hoursSection.appendChild(hoursTitle);

const schedules = formatGroceryHours(location.openingHours);

if (schedules.length === 0) {
  const unavailable = document.createElement("p");
  unavailable.textContent = "Hours unavailable";

  hoursSection.appendChild(unavailable);
} else {
  const hoursList = document.createElement("dl");
  hoursList.className = "grocery-hours-list";

  schedules.forEach((schedule) => {
    const day = document.createElement("dt");
    day.textContent = schedule.days;

    const time = document.createElement("dd");
    time.textContent = schedule.time;

    hoursList.append(day, time);
  });

  hoursSection.appendChild(hoursList);
}


  // action buttons
  const actions = document.createElement("div");
  actions.className = "grocery-modal-actions";

  // directions google maps transporation options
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
        icon: "bi-car-front",
      },
      {
        label: "Bus",
        mode: "transit",
        icon: "bi-bus-front",
      },
      {
        label: "Walk",
        mode: "walking",
        icon: "bi-person-walking",
      },
    ];

    transportationModes.forEach((transport) => {
      const link = document.createElement("a");

      link.href = getGoogleMapsDirectionsUrl(location, transport.mode);

      link.target = "_blank";
      link.rel = "noopener noreferrer";

      link.className = "btn btn-outline-success";

      const icon = document.createElement("i");
      icon.className = `bi ${transport.icon}`;

      link.append(icon, document.createTextNode(transport.label));

      directionsButtons.appendChild(link);
    });

    directionsContainer.append(directionsTitle, directionsButtons);

    actions.appendChild(directionsContainer);
  }

  // Website link when available
  let hasValidWebsite = false;

  if (location.website) {
    try {
      const rawWebsite = String(location.website).trim();

      // add https if the web has not protocol
      const websiteUrl = /^https?:\/\//i.test(rawWebsite)
        ? rawWebsite
        : `https://${rawWebsite}`;

      const url = new URL(websiteUrl);

      // only allow valid http and s sites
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

  // show message when website info. is not available
  if (!hasValidWebsite) {
    const message = document.createElement("p");

    message.className = "grocery-website-unavailable";

    const icon = document.createElement("i");
    icon.className = "bi bi-info-circle";
    icon.setAttribute("aria-hidden", "true");

    message.append(
      icon,
      document.createTextNode(
        "Website information is not available for this location.",
      ),
    );

    actions.appendChild(message);
  }

  details.append(
    image,
    heading,
    addressSection,
    distanceText,
    hoursSection,
    actions,
  );

  groceryDetailsContent.appendChild(details);

  //open bootstrap modal
  const modal = bootstrap.Modal.getOrCreateInstance(groceryModalElement);

  modal.show();
}

// sort grocery locations by distance or name
function sortGroceryResults(locations) {
  const sortedLocations = [...locations];

  if (grocerySort.value === "name") {
    sortedLocations.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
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

// initialize leaflet map
function initializeGroceryMap() {
  //defacult location: Orlando, FL
  groceryMap = L.map("grocery-map").setView([28.5383, -81.3792], 11);

  // Open Street Map
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(groceryMap);

  // layer for grocery markets
  groceryMarkers = L.featureGroup().addTo(groceryMap);
}

// Display grocery locations on the map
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
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return;
    }

    // Create marker
    const marker = L.marker([lat, lon]);

    // Create popup
    const popup = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = location.name || "Unnamed Location";

    const address = document.createElement("p");
    address.textContent = formatGroceryAddress(
    location.name,
    location.address
    );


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
        { label: "Drive", mode: "driving", icon: "bi-car-front" },
        { label: "Bus", mode: "transit", icon: "bi-bus-front" },
        { label: "Walk", mode: "walking", icon: "bi-person-walking" },
      ];

      transportationModes.forEach((transport) => {
        const link = document.createElement("a");

        link.href = getGoogleMapsDirectionsUrl(location, transport.mode);

        link.target = "_blank";
        link.rel = "noopener noreferrer";

        link.className = "grocery-map-direction-link";

        const icon = document.createElement("i");
        icon.className = `bi ${transport.icon}`;

        link.append(icon, document.createTextNode(` ${transport.label}`));

        directionsContainer.appendChild(link);
      });
    }

  // View full grocery details
  const viewDetailsButton = document.createElement("button");

  viewDetailsButton.type = "button";
  viewDetailsButton.className = "grocery-popup-details";
  viewDetailsButton.textContent = "View Full Details";

viewDetailsButton.addEventListener("click", () => {
    showGroceryDetails(location);
});

  popup.append(
      name,
      address,
      directionsContainer,
      viewDetailsButton
  );


    marker.bindPopup(popup);


    // Add marker to map
    marker.addTo(groceryMarkers);

    // Save marker for card interaction
    locationMarkers.set(location, marker);
  });

  // Zoom to display the grocery locations
  if (groceryMarkers.getLayers().length > 0) {
    groceryMap.fitBounds(groceryMarkers.getBounds(), {
      padding: [30, 30],
      maxZoom: 14,
    });
  }

  groceryMap.invalidateSize();
}


// favorite records 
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

    sourceProvider: location.type === "food-pantry"
      ? "feeding-america"
      : "geoapify",

    externalItemId: String(location.id).trim(),

    itemName: location.name || "Unnamed Location",

    address: typeof location.address === "string"
      ? location.address
      : null,

    latitude: location.latitude ?? null,

    longitude: location.longitude ?? null,
  };
}




// Generate grocery Cards from API results
function renderGroceryResults(locations) {
  groceryResults.replaceChildren();

  locations.forEach((location) => {
    // create card
    const card = document.createElement("button");
    card.type = "button";

    const appearance = getGroceryAppearance(location.type);

    card.className = `grocery-result-card ${appearance.cardClass}`;

    // store information
    const name = location.name || "Unnamed Location";

    const address = formatGroceryAddress(name, location.address);

    const distance =
      location.distanceMiles != null &&
      location.distanceMiles !== "" &&
      Number.isFinite(Number(location.distanceMiles)) &&
      location.distanceMiles !== null
        ? `${Number(location.distanceMiles).toFixed(1)} miles away`
        : "Distance unavailable";


    const formattedHours = formatGroceryHours(location.openingHours);

    const firstSchedule = formattedHours[0];

    const hours = firstSchedule
    ? `${firstSchedule.days}: ${firstSchedule.time}` +
      (formattedHours.length > 1
        ? ` · +${formattedHours.length - 1} more`
        : "")
    : "Hours unavailable";



    // create card content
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

    hoursText.append(clockIcon, document.createTextNode(hours));

    information.append(title, distanceText, addressText, hoursText);

    const arrow = document.createElement("i");
    arrow.className = "bi bi-chevron-right grocery-card-arrow";

    content.append(icon, information, arrow);
    card.appendChild(content);

    // Open grocery location details
    card.addEventListener("click", () => {
      showGroceryDetails(location);
    });


    const row = document.createElement("div");

    row.className = "grocery-result-row";

    row.appendChild(card);

    const favoriteItem = getGroceryFavoriteItem(location);

    if (favoriteItem) {

      const favoriteButton =
        groceryFavorites.createButton(favoriteItem);

      row.appendChild(favoriteButton);
    }

    // card to the results
    groceryResults.appendChild(row);
  });
}

function renderVisibleGroceryResults(reset = false) {
  if (reset) {
    visibleGroceryCount = MOBILE_RESULTS_LIMIT;
  }

  const sortedLocations = sortGroceryResults(groceryLocations);

  const isMobile = mobileGroceryQuery.matches;

  const visibleLocations = isMobile
    ? sortedLocations.slice(0, visibleGroceryCount)
    : sortedLocations;

  renderGroceryResults(visibleLocations);

  const totalResults = sortedLocations.length;
  const displayedResults = visibleLocations.length;

  groceryPageStatus.hidden = !isMobile || totalResults === 0;

  if (!groceryPageStatus.hidden) {
    groceryPageStatus.textContent = `Showing ${displayedResults} of ${totalResults} locations`;
  }

  const hasMore = isMobile && displayedResults < totalResults;

  groceryLoadMore.hidden = !hasMore;

  if (hasMore) {
    const remaining = totalResults - displayedResults;

    const nextCount = Math.min(MOBILE_RESULTS_LIMIT, remaining);

    groceryLoadMore.textContent = `Show ${nextCount} More`;
  }
}

// Retrieve the signed-in user's saved ZIP code
async function loadUserZipCode() {
  try {
    const response = await fetch(
      `${window.BBO_CONFIG.API_BASE_URL}/auth/profile`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      },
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

// Open a saved grocery location from My Favorites
async function loadGroceryFromFavorite() {

    const params = new URLSearchParams(window.location.search);

    const favoriteId = params.get("favoriteId");

    if (!favoriteId) return;

    try {

        const favorite =
            await BBOFavorites.getFavoriteById(favoriteId);

        if (!favorite || favorite.itemType !== "grocery") {
            throw new Error("Invalid grocery favorite.");
        }

        const categoryMap = {
            "grocery-store": "grocery",
            "farmers-market": "farmers-market",
            "food-pantry": "food-pantry"
        };

        // Reconstruct the discovery location
        const location = {
            id: favorite.externalItemId,

            name: favorite.itemName,

            type: categoryMap[favorite.itemSubtype],

            address: favorite.address,

            latitude: favorite.latitude,

            longitude: favorite.longitude,

            distanceMiles: null,

            openingHours: null,

            website: null
        };

        // Load saved heart states
        await groceryFavorites.load();

        // Display the saved location
        groceryLocations = [location];

        groceryResultsCount.textContent = "1";

        renderVisibleGroceryResults(true);

        // Display the location on the map
        updateGroceryMap(groceryLocations);

        // Automatically open the details modal
        showGroceryDetails(location);

    } catch (error) {

        if (error.status === 401) {

            window.location.href = "login.html";
            return;
        }

        console.error("Unable to open favorite:", error);

        window.BBOToast?.error(
            "Unable to open favorite",
            error.message || "Please try again."
        );
    }
}



// Search for groceries using backend api
async function searchGroceries(event) {
  event.preventDefault();

  // Prevent overlapping searches
  if (grocerySearchInProgress) return;

  const zip = groceryZip.value.trim();
  const category = groceryCategory.value;
  const types = getGroceryTypes(category);
  const radius = Number(groceryRadius.value);

  // Validate ZIP code before clearing previous results
  if (!/^\d{5}$/.test(zip)) {
    alert("Please enter a valid 5-digit ZIP code.");
    return;
  }

  grocerySearchInProgress = true;

  // Temporarily disable search controls
  const searchControls = [
    ...groceryForm.querySelectorAll("button, input, select"),
    ...categoryButtons,
    grocerySort,
  ];

  const controlStates = searchControls.map((control) => control.disabled);

  searchControls.forEach((control) => {
    control.disabled = true;
  });

  try {
    // Reset previous search results and pagination
    groceryLocations = [];
    visibleGroceryCount = MOBILE_RESULTS_LIMIT;

    groceryLoadMore.hidden = true;
    groceryPageStatus.hidden = true;

    syncCategoryNavigation(category);

    const params = new URLSearchParams({
      location: zip,
      types: types,
      maxDistance: String(radius),
    });

    groceryResults.textContent = "Searching for grocery locations...";

    groceryResultsCount.textContent = "0";

    // Clear previous map markers
    updateGroceryMap([]);

    const response = await fetch(`${GROCERY_API_URL}?${params}`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to retrieve grocery locations.");
    }

    if (!Array.isArray(data)) {
      throw new Error("Unexpected API response format.");
    }

    groceryResultsCount.textContent = data.length;

    if (data.length === 0) {
      groceryResults.replaceChildren();

      const message = document.createElement("p");
      message.className = "grocery-empty-message";
      message.textContent =
        "No locations found within the selected radius. " +
        "Try increasing your search radius or entering a different ZIP code.";

      groceryResults.appendChild(message);
      return;
    }

    // Save and display the latest results
    groceryLocations = data;

    await groceryFavorites.load();

    renderVisibleGroceryResults(true);
    updateGroceryMap(groceryLocations);



  } catch (error) {
    console.error("Grocery search failed:", error);

    groceryLocations = [];
    groceryResultsCount.textContent = "0";

    groceryLoadMore.hidden = true;
    groceryPageStatus.hidden = true;

    groceryResults.textContent = `Unable to load grocery locations: ${error.message}`;

    updateGroceryMap([]);
  } finally {
    grocerySearchInProgress = false;

    searchControls.forEach((control, index) => {
      control.disabled = controlStates[index];
    });
  }
}

// Initialize search form
document.addEventListener("DOMContentLoaded", () => {
  // serach form
  groceryForm.addEventListener("submit", searchGroceries);

  //initialzie interactive map
  initializeGroceryMap();

  loadGroceryFromFavorite();

  // retrieve user zip code if available
  loadUserZipCode();

  // dropdown category selection
  groceryCategory.addEventListener("change", () => {
    const selectedCategory = groceryCategory.value;

    syncCategoryNavigation(selectedCategory);
  });

  // category navigation buttons
  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.category;

      //update dropdown
      groceryCategory.value = selectedCategory;

      //update active navigation button
      syncCategoryNavigation(selectedCategory);

      //automatically search using selected category
      groceryForm.requestSubmit();
    });
  });

  // update sorting without requesting the API again
  grocerySort.addEventListener("change", () => {
    if (groceryLocations.length === 0) {
      return;
    }

    renderVisibleGroceryResults(true);
  });

  // sync category selection when page loads
  syncCategoryNavigation(groceryCategory.value);

  // load more grocery results
  groceryLoadMore.addEventListener("click", () => {
    visibleGroceryCount += MOBILE_RESULTS_LIMIT;

    renderVisibleGroceryResults();
  });

  // Switching between desktop and mobile
  mobileGroceryQuery.addEventListener("change", () => {
    if (groceryLocations.length > 0) {
      renderVisibleGroceryResults();
    }

    requestAnimationFrame(() => {
      if (groceryMap) {
        groceryMap.invalidateSize();
      }
    });
  });

  // back to top button

  const backToTop = document.getElementById("back-to-top");

  function toggleBackToTop() {
    const shouldShow = window.scrollY > 400;

    backToTop.classList.toggle("show", shouldShow);

    backToTop.tabIndex = shouldShow ? 0 : -1;
  }

  // listen for scrolling
  window.addEventListener("scroll", toggleBackToTop, {
    passive: true,
  });

  backToTop.addEventListener("click", () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    groceryZip.focus({ preventScroll: true });

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "instant" : "smooth",
    });
  });

  toggleBackToTop();
});
