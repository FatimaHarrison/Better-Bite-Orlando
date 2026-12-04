import BBOLoader from "@/components/BBOLoader";
import BotanicalBackground from "@/components/BotanicalBackground";
import {

    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    Keyboard,

} from "react-native";

import { useState, useEffect, useCallback } from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import BBOIcon from "@/components/BBOIcon";

import { useAuth } from "@/context/AuthContext";

import { getCurrentUser } from "@/services/authService";

import type { DietaryPreferences } from "@/services/authService";

import { Linking, Alert } from "react-native";

import LocationDetailsModal from "@/components/LocationDetailsModal";

import type { TravelMode } from "@/components/LocationDetailsModal";

import {

    searchRestaurants,
    CUISINES,

} from "@/services/restaurantsService";



import type {

    Cuisine,
    RestaurantLocation,

} from "@/services/restaurantsService";

import {

    DIETARY_GROUPS,
    DEFAULT_DIETARY_PREFERENCES,

} from "@/constants/accountConfig";

import { styles } from "@/styles/healthyRestaurantsStyles";

import { styles as shared } from "@/styles/groceriesStyles";

import { useRouter, useFocusEffect } from "expo-router";

import {
    getFavorites,
    addFavorite,
    removeFavorite,
} from "@/services/favoritesService";

import type { Favorite } from "@/services/favoritesService";

import LocationMap from "@/components/LocationMap";

import FavoriteToast, {
    useFavoriteToast,
} from "@/components/FavoriteToast";


import DistanceRuler from "@/components/DistanceRuler";



// Restaurant dietary preferences only

const dietaryOptions = DIETARY_GROUPS

    .flatMap((group) => group.options)

    .filter((option) =>

        option.key !== "lowCarb" &&
        option.key !== "highProtein"

    );


const distances = [1, 3, 5, 10, 15, 20];


export default function HealthyRestaurantsScreen() {

const router = useRouter();

const {
    toast,
    showFavoriteToast,
    dismissToast,
} = useFavoriteToast();


const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
} = useAuth();


    // Restaurant favorites

    const [favorites, setFavorites] =
        useState<Favorite[]>([]);

    const [favoritesReady, setFavoritesReady] =
        useState(false);

    const [favoritePending, setFavoritePending] =
        useState(false);

    const [favoritesUserId, setFavoritesUserId] =
        useState<number | null>(null);


    // Search filters

    const [zipcode, setZipcode] = useState(

        String(user?.zipcode ?? "").slice(0, 5)

    );

    const [distance, setDistance] = useState(15);

    const [cuisine, setCuisine] =
        useState<Cuisine>("All Cuisines");

    const [dietary, setDietary] =
        useState<DietaryPreferences>({

            ...DEFAULT_DIETARY_PREFERENCES,

            ...user?.dietaryPreferences,

        });


    // Search results

    const [results, setResults] =
        useState<RestaurantLocation[]>([]);

    const [selectedRestaurant, setSelectedRestaurant] =
    useState<RestaurantLocation | null>(null);

    const [isLoading, setIsLoading] = useState(false);

    const [isLoadingProfile, setIsLoadingProfile] =
        useState(false);

    const [hasSearched, setHasSearched] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");

    const [sortBy, setSortBy] =
        useState<"distance" | "name">("distance");


    // Load saved account preferences

    useEffect(() => {

        let active = true;

        setZipcode(
            String(user?.zipcode ?? "").slice(0, 5)
        );

        setDietary({

            ...DEFAULT_DIETARY_PREFERENCES,

            ...user?.dietaryPreferences,

        });

        if (!user?.id) {

            setIsLoadingProfile(false);

            return;

        }

        setIsLoadingProfile(true);

        const loadProfile = async () => {

            try {

                const profile = await getCurrentUser();

                if (!active || profile.id !== user.id) return;

                setZipcode(
                    String(profile.zipcode ?? "").slice(0, 5)
                );

                setDietary({

                    ...DEFAULT_DIETARY_PREFERENCES,

                    ...profile.dietaryPreferences,

                });

            } catch {

                // Keep the account information already loaded
                // in AuthContext if the request fails.

            } finally {

                if (active) setIsLoadingProfile(false);

            }

        };

        void loadProfile();

        return () => {

            active = false;

        };

    }, [user]);

    // Retrieve saved restaurant favorites

    useFocusEffect(

        useCallback(() => {

            let active = true;

            setFavorites([]);
            setFavoritesReady(false);
            setFavoritesUserId(null);

            if (!isAuthenticated || !user?.id) return;

            const loadFavorites = async () => {

                try {

                    const saved = await getFavorites("restaurant");

                    if (active) {

                        setFavorites(saved);
                        setFavoritesUserId(user.id);
                        setFavoritesReady(true);

                    }

                } catch {

                    if (active) {

                        console.log(
                            "Unable to load restaurant favorites."
                        );

                    }

                }

            };

            void loadFavorites();

            return () => {
                active = false;
            };

        }, [isAuthenticated, user?.id])

    );




    // Dietary filter selection

    const allSelected = dietaryOptions.every(

        (option) => !dietary[option.key]

    );


    const toggleDietary = (
        key: keyof DietaryPreferences
    ) => {

        setDietary((previous) => ({

            ...previous,

            [key]: !previous[key],

        }));

    };


    const resetDietary = () => {

        setDietary({
            ...DEFAULT_DIETARY_PREFERENCES,
        });

    };


    // Search restaurants

    const handleSearch = async () => {

        if (isLoading || isLoadingProfile) return;

        if (!/^\d{5}$/.test(zipcode.trim())) {

            setErrorMessage(
                "Please enter a valid 5-digit ZIP code."
            );

            return;

        }

        Keyboard.dismiss();

        setErrorMessage("");

        setResults([]);

        setHasSearched(true);

        setIsLoading(true);


        try {

            const restaurants = await searchRestaurants(

                zipcode.trim(),

                distance,

                dietary,

                cuisine

            );

            setResults(restaurants);

        } catch (error) {

            setErrorMessage(

                error instanceof Error

                    ? error.message

                    : "Unable to search restaurants."

            );

        } finally {

            setIsLoading(false);

        }

    };


    // Sort results

    const sortedResults = [...results].sort((a, b) => {

        if (sortBy === "name") {

            return (a.name ?? "").localeCompare(
                b.name ?? ""
            );

        }

        return (

            (a.distanceMiles ?? Infinity) -

            (b.distanceMiles ?? Infinity)

        );

    });


    // Search form status

    const formDisabled = isLoading || isLoadingProfile;

const findSavedFavorite = (
    restaurant: RestaurantLocation
) => {

    if (
        restaurant.id == null ||
        favoritesUserId !== user?.id
    ) {
        return undefined;
    }

    return favorites.find(

        (favorite) =>

            favorite.itemType === "restaurant" &&

            favorite.sourceProvider === "geoapify" &&

            favorite.externalItemId ===
                String(restaurant.id).trim()

    );

};

const handleToggleFavorite = async (
    restaurant: RestaurantLocation
) => {

    if (isAuthLoading || favoritePending) return;

    // Guests must sign in

    if (!isAuthenticated) {

        router.push("/sign-in");
        return;

    }


    if (
        !favoritesReady ||
        favoritesUserId !== user?.id
    ) {

        Alert.alert(
            "Favorites unavailable",
            "Please reopen this page and try again."
        );

        return;

    }


    if (
        restaurant.id == null ||
        !String(restaurant.id).trim()
    ) {

        Alert.alert(
            "Unable to save restaurant",
            "This restaurant does not have a valid identifier."
        );

        return;

    }


    const existing = findSavedFavorite(restaurant);

    setFavoritePending(true);

    try {

        if (existing) {

            // Remove existing favorite

            await removeFavorite(existing.id);

            setFavorites((previous) =>

                previous.filter(
                    (favorite) =>
                        favorite.id !== existing.id
                )

            );

            showFavoriteToast(
    "removed",
    restaurant.name || "Unnamed Restaurant"
);


        } else {

            // Save restaurant

            const saved = await addFavorite({

                itemType: "restaurant",

                itemSubtype: null,

                sourceProvider: "geoapify",

                externalItemId:
                    String(restaurant.id).trim(),

                itemName:
                    restaurant.name || "Unnamed Restaurant",

                address: restaurant.address,

                latitude: restaurant.latitude,

                longitude: restaurant.longitude,

                imageUrl: null,

            });

            setFavorites((previous) => [

                ...previous.filter(
                    (favorite) => favorite.id !== saved.id
                ),
                saved,

            ]);

showFavoriteToast(
    "added",
    restaurant.name || "Unnamed Restaurant"
);


        }

    } catch (error) {

        Alert.alert(

            "Unable to update favorites",

            error instanceof Error
                ? error.message
                : "Please try again later."

        );

    } finally {

        setFavoritePending(false);

    }

};



    const formatAddress = (
    address: string | null,
    name: string | null
): string => {

    if (!address) return "Address unavailable";

    let formatted = address.trim();

    const prefix = `${name?.trim()},`;

    if (
        name &&
        formatted.toLowerCase().startsWith(
            prefix.toLowerCase()
        )
    ) {
        formatted = formatted.slice(prefix.length).trim();
    }

    formatted = formatted.replace(
        /,\s*United States(?: of America)?$/i,
        ""
    );

    return formatted.trim();

};


const getDestination = (
    restaurant: RestaurantLocation
): string | null => {

    if (
        typeof restaurant.latitude === "number" &&
        typeof restaurant.longitude === "number" &&
        Number.isFinite(restaurant.latitude) &&
        Number.isFinite(restaurant.longitude)
    ) {

        return `${restaurant.latitude},${restaurant.longitude}`;

    }

    return restaurant.address?.trim() || null;

};


const handleGetDirections = async (

    restaurant: RestaurantLocation,

    mode: TravelMode = "driving"

) => {

    const destination = getDestination(restaurant);

    if (!destination) {

        Alert.alert(
            "Directions unavailable",
            "This restaurant does not have a valid location."
        );

        return;

    }

    const url =
        "https://www.google.com/maps/dir/?api=1" +
        `&destination=${encodeURIComponent(destination)}` +
        `&travelmode=${mode}`;

    try {

        await Linking.openURL(url);

    } catch {

        Alert.alert(
            "Unable to open directions",
            "Please try again later."
        );

    }

};


const getWebsiteUrl = (
    restaurant: RestaurantLocation
): string | null => {

    const website = restaurant.website?.trim();

    if (!website) return null;

    if (/^https?:\/\/\S+$/i.test(website)) {
        return website;
    }

    if (/^www\.\S+$/i.test(website)) {
        return `https://${website}`;
    }

    return null;

};

const handleVisitWebsite = async (
    restaurant: RestaurantLocation
) => {

    const url = getWebsiteUrl(restaurant);

    if (!url) {

        Alert.alert(
            "Website unavailable",
            "No website is listed for this restaurant."
        );

        return;

    }

    try {

        await Linking.openURL(url);

    } catch {

        Alert.alert(
            "Unable to open website",
            "Please try again later."
        );

    }

};



    return (

        <SafeAreaView

            style={shared.container}

            edges={["left", "right"]}

        >

            <BotanicalBackground variant="subtle" />

            <ScrollView

                contentContainerStyle={shared.content}

                keyboardShouldPersistTaps="handled"

                showsVerticalScrollIndicator={false}

            >

                {/* Page header */}

                <View style={shared.pageTitleRow}>

                    <BBOIcon
                        name="restaurant"
                        size={28}
                    />

                    <Text style={shared.pageTitle}>

                        Healthy Restaurants

                    </Text>

                </View>

                <Text style={shared.pageDescription}>

                    Discover nutritious and affordable meals
                    at local Orlando restaurants.

                </Text>


                {/* Search filters */}

                <View style={shared.searchCard}>

                    <Text style={shared.sectionTitle}>

                        Dietary Preferences

                    </Text>


                    <View style={styles.filterRow}>

                        {/* All restaurants */}

                        <Pressable

                            style={[
    styles.filterButton,

    styles.fullWidthFilter,

    allSelected &&
        styles.filterSelected,

                            ]}

                            onPress={resetDietary}

                            disabled={formDisabled}

                            accessibilityRole="button"

                            accessibilityState={{
                                selected: allSelected,
                            }}

                        >

                            <BBOIcon

                                name="grid"

                                size={17}

                                color={
                                    allSelected
                                        ? "#FFFFFF"
                                        : "#315A29"
                                }

                            />

                            <Text style={[

                                styles.filterText,

                                allSelected &&
                                    styles.filterTextSelected,

                            ]}>

                                All Restaurants

                            </Text>

                        </Pressable>


                        {/* Individual dietary options */}

                        {dietaryOptions.map((option) => {

                            const selected =
                                dietary[option.key];

                            return (

                                <Pressable

                                    key={option.key}

                                    style={[

                                        styles.filterButton,

                                        selected && {

                                            backgroundColor:
                                                option.color,

                                            borderColor:
                                                option.color,

                                        },

                                    ]}

                                    onPress={() =>
                                        toggleDietary(option.key)
                                    }

                                    disabled={formDisabled}

                                    accessibilityRole="checkbox"

                                    accessibilityState={{
                                        checked: selected,
                                    }}

                                >

                                    <BBOIcon

                                        name={option.icon}

                                        size={17}

                                        color={

                                            selected

                                                ? "#FFFFFF"

                                                : "#315A29"

                                        }

                                    />

                                    <Text style={[

                                        styles.filterText,

                                        selected &&
                                            styles.filterTextSelected,

                                    ]}>

                                        {option.label}

                                    </Text>

                                </Pressable>

                            );

                        })}

                    </View>


                    {/* ZIP Code */}

                    <Text style={shared.sectionTitle}>

                        ZIP Code

                    </Text>

                    <TextInput

                        style={shared.input}

                        value={zipcode}

                        onChangeText={(value) =>

                            setZipcode(

                                value.replace(/\D/g, "")
                                    .slice(0, 5)

                            )

                        }

                        placeholder="Enter ZIP code"

                        keyboardType="number-pad"

                        maxLength={5}

                        editable={!formDisabled}

                        accessibilityLabel="ZIP code"

                    />

{/* Search Radius */}

<Text style={shared.sectionTitle}>
    Search Radius
</Text>

<DistanceRuler
    value={distance}
    onChange={setDistance}
    disabled={formDisabled}
/>


                    {/* Cuisine */}

                    <Text style={shared.sectionTitle}>

                        Cuisine

                    </Text>

                    <View style={styles.filterRow}>

                        {CUISINES.map((item) => (

                            <Pressable

                                key={item}

                                style={[
    styles.filterButton,

    item === "All Cuisines" &&
        styles.fullWidthFilter,

    cuisine === item &&
        styles.filterSelected,

                                ]}

                                onPress={() => setCuisine(item)}

                                disabled={formDisabled}

                                accessibilityRole="button"

                                accessibilityState={{
                                    selected: cuisine === item,
                                }}

                            >

                                <Text style={[

                                    styles.filterText,

                                    cuisine === item &&
                                        styles.filterTextSelected,

                                ]}>

                                    {item}

                                </Text>

                            </Pressable>

                        ))}

                    </View>


                    {/* Search button */}

                    <Pressable

                        style={[

                            styles.searchButton,

                            formDisabled &&
                                styles.disabledButton,

                        ]}

                        onPress={handleSearch}

                        disabled={formDisabled}

                        accessibilityRole="button"

                    >

                        <BBOIcon

                            name="search"

                            size={20}

                            color="#FFFFFF"

                        />

                        <Text style={shared.searchButtonText}>

                            {isLoading

                                ? "Searching..."

                                : isLoadingProfile

                                    ? "Loading preferences..."

                                    : "Search Restaurants"}

                        </Text>

                    </Pressable>

                </View>


                {/* Error message */}

                {!!errorMessage && (

                    <Text style={shared.errorMessage}>

                        {errorMessage}

                    </Text>

                )}

                {/* Restaurant Map */}

{!isLoading && results.length > 0 && (

<LocationMap

    locations={results}

    getColor={() => "#984A15"}

    onSelect={setSelectedRestaurant}

    legend={[
        { label: "Restaurants", color: "#984A15" },
    ]}

    isFavorite={(restaurant) =>
        Boolean(findSavedFavorite(restaurant))
    }

    onToggleFavorite={handleToggleFavorite}

    favoriteDisabled={(restaurant) =>
        favoritePending ||
        isAuthLoading ||
        restaurant.id == null ||
        !String(restaurant.id).trim() ||
        (isAuthenticated && (
            !favoritesReady ||
            favoritesUserId !== user?.id
        ))
    }

/>

)}


                {/* Results header */}

                <View style={styles.resultsHeader}>

                    <Text style={styles.resultsTitle}>

                        Results ({results.length})

                    </Text>

                    <Pressable

                        style={styles.sortButton}

                        disabled={isLoading}

                        onPress={() =>

                            setSortBy((previous) =>

                                previous === "distance"

                                    ? "name"

                                    : "distance"

                            )

                        }

                        accessibilityRole="button"

                        accessibilityLabel={
                            `Sort by ${sortBy}`
                        }

                    >

                        <BBOIcon
                            name="sort"
                            size={16}
                        />

                        <Text style={styles.sortText}>

                            {sortBy === "distance"

                                ? "Distance"

                                : "Name"}

                        </Text>

                    </Pressable>

                </View>


                {/* Loading indicator */}

                {isLoading && (

                    <View style={styles.loadingContainer}>

                        <BBOLoader size="large" />

                        <Text style={shared.emptyText}>

                            Finding restaurants near you...

                        </Text>

                    </View>

                )}


                {/* Empty results */}

                {!isLoading &&
                    !errorMessage &&
                    results.length === 0 && (

                    <View style={shared.emptyCard}>

                        <BBOIcon

                            name="restaurant"

                            size={40}

                        />

                        <Text style={shared.emptyText}>

                            {hasSearched

                                ? "No restaurants found. Try increasing your search radius or changing your dietary filters."

                                : "Search for restaurants near your ZIP code."}

                        </Text>

                    </View>

                )}


                {/* Dietary information disclaimer */}

                {results.length > 0 && (

                    <Text style={styles.dietaryNote}>

                        Dietary information depends on available
                        restaurant listings. Verify ingredients
                        and dietary accommodations directly
                        with the restaurant.

                    </Text>

                )}


                {/* Restaurant result cards */}

                {sortedResults.map((restaurant, index) => {
                        const isFavorite = Boolean(
    findSavedFavorite(restaurant)
);


                    const listedDiets = new Set(

                        Array.isArray(restaurant.dietaryOptions)

                            ? restaurant.dietaryOptions

                                .filter((value) =>
                                    typeof value === "string"
                                )

                                .map((value) =>
                                    value.toLowerCase().trim()
                                )

                            : []

                    );


                    const restaurantDiets =
                        dietaryOptions.filter((option) => {

                            const key = option.key === "glutenFree"

                                ? "gluten_free"

                                : option.key;

                            return listedDiets.has(key) ||

                                (
                                    key === "vegan" &&
                                    listedDiets.has("vegan.only")
                                );

                        });


                    return (

                        <View

                            key={`${restaurant.id}-${index}`}

                            style={shared.resultCard}

                        >

<View style={shared.resultHeader}>

    <Text style={shared.resultName}>

        {restaurant.name ||
            "Unnamed Restaurant"}

    </Text>


    {/* Favorite heart */}

    <Pressable

        style={[
            shared.favoriteButton,
            favoritePending && { opacity: 0.5 },
        ]}

        onPress={() =>
            handleToggleFavorite(restaurant)
        }

        disabled={
            favoritePending ||
            isAuthLoading ||
            restaurant.id == null
        }

        accessibilityRole="button"

        accessibilityLabel={
            isFavorite
                ? "Remove from favorites"
                : "Add to favorites"
        }

        accessibilityState={{
            selected: isFavorite,
            disabled:
                favoritePending ||
                isAuthLoading ||
                restaurant.id == null,
        }}

    >

        <BBOIcon

            name={
                isFavorite
                    ? "heartFill"
                    : "heart"
            }

            size={24}

            color="#B33A3A"

        />

    </Pressable>

</View>


                            {/* Restaurant badge */}

                            <View style={styles.restaurantBadge}>

                                <Text style={
                                    styles.restaurantBadgeText
                                }>

                                    Restaurant

                                </Text>

                            </View>


                            {/* Dietary tags */}

                            {restaurantDiets.length > 0 && (

                                <View style={styles.dietaryTagRow}>

                                    {restaurantDiets.map((option) => (

                                        <View

                                            key={option.key}

                                            style={[

                                                styles.dietaryTag,

                                                {

                                                    backgroundColor:
                                                        option.color,

                                                },

                                            ]}

                                        >

                                            <Text style={
                                                styles.dietaryTagText
                                            }>

                                                {option.label}

                                            </Text>

                                        </View>

                                    ))}

                                </View>

                            )}

                  {/* Address */}

                            <View style={shared.addressRow}>

                                <BBOIcon
                                    name="location"
                                    size={18}
                                />

                                <Text style={shared.address}>

                                    {formatAddress(
                                        restaurant.address,
                                        restaurant.name
                                    )}

                                </Text>

                            </View>


                            {/* Distance */}

                            {typeof restaurant.distanceMiles ===
                                "number" && (

                                <Text style={shared.distanceLabel}>

                                    {restaurant.distanceMiles.toFixed(1)}
                                    {" miles away"}

                                </Text>

                            )}


                            {/* View Full Details */}

                            <Pressable

                                style={shared.detailsButton}

                                onPress={() =>
                                    setSelectedRestaurant(restaurant)
                                }

                                accessibilityRole="button"

                                accessibilityLabel={
                                    `View details for ${restaurant.name || "restaurant"}`
                                }

                            >

                                <BBOIcon
                                    name="info"
                                    size={18}
                                    color="#FFFFFF"
                                />

                                <Text style={shared.detailsButtonText}>

                                    View Full Details

                                </Text>

                            </Pressable>

                        </View>

                    );

                })}

            </ScrollView>

{/* Restaurant Details Modal */}

{selectedRestaurant && (

    <LocationDetailsModal

        name={
            selectedRestaurant.name ||
            "Unnamed Restaurant"
        }

        category="Restaurant"

        icon="restaurant"

        backgroundColor="#FFE1CC"

        accentColor="#984A15"

        address={formatAddress(
            selectedRestaurant.address,
            selectedRestaurant.name
        )}

        distanceMiles={
            selectedRestaurant.distanceMiles
        }

        openingHours={
            selectedRestaurant.openingHours
        }

        onClose={() =>
            setSelectedRestaurant(null)
        }

        onDirections={
            getDestination(selectedRestaurant)
                ? (mode) => handleGetDirections(
                    selectedRestaurant,
                    mode
                )
                : undefined
        }

        onWebsite={
            getWebsiteUrl(selectedRestaurant)
                ? () => handleVisitWebsite(
                    selectedRestaurant
                )
                : undefined
        }

    />

)}


{/* Favorite notification */}

<FavoriteToast
    toast={toast}
    onClose={dismissToast}
/>

</SafeAreaView>


    );

}