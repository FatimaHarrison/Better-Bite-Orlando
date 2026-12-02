import { useState, useEffect, useCallback } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    ActivityIndicator,
    Alert,
    Linking,
} from "react-native";

import {
    useRouter,
    useFocusEffect,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";

import {
    searchGroceries,
    GroceryLocation,
    GroceryCategory,
} from "@/services/groceriesService";

import {
    getFavorites,
    addFavorite,
    removeFavorite,
    Favorite,
} from "@/services/favoritesService";

import { styles } from "@/styles/groceriesStyles";

import BBOIcon from "@/components/BBOIcon";

import LocationDetailsModal from "@/components/LocationDetailsModal";

// Grocery categories

const categories = [
        {
        name: "All",
        value: "all",
        icon: "grid",
        color: "#F4ECE5",
        borderColor: "#B8A797",
    },
    {
        name: "Groceries",
        value: "groceries",
        icon: "cart",
        color: "#DDF5DF",
        borderColor: "#55A868",
    },
    {
        name: "Farmers Markets",
        value: "farmers-markets",
        icon: "flower",
        color: "#FFE1CC",
        borderColor: "#FF8A30",
    },
    {
        name: "Food Pantries",
        value: "food-pantries",
        icon: "people",
        color: "#EEDBF5",
        borderColor: "#A538CF",
    },
] as const;


const locationCategoryDetails = {

    grocery: {
        label: "Grocery Store",
        icon: "shop",
        backgroundColor: "#DDF5DF",
        accentColor: "#315A29",
    },

    "farmers-market": {
        label: "Farmers Market",
        icon: "flower",
        backgroundColor: "#FFE1CC",
        accentColor: "#984A15",
    },

    "food-pantry": {
        label: "Food Pantry",
        icon: "people",
        backgroundColor: "#EEDBF5",
        accentColor: "#70369C",
    },

} as const;


// Distance options

const distances = [1, 3, 5, 10, 15, 20];

export default function FindGroceriesScreen() {

    const router = useRouter();

    const {
        user,
        isAuthenticated,
        isLoading: isAuthLoading,
    } = useAuth();

    // Favorites state

    const [favorites, setFavorites] =
        useState<Favorite[]>([]);

    const [favoritesReady, setFavoritesReady] =
        useState(false);

    const [favoritePending, setFavoritePending] =
        useState(false);

    const [favoritesUserId, setFavoritesUserId] =
        useState<number | null>(null);




    const [zipcode, setZipcode] = useState(
        user?.zipcode?.slice(0, 5) || ""
    );

    const [category, setCategory] =
        useState<GroceryCategory>("all");

    const [distance, setDistance] = useState(10);

    const [results, setResults] =
        useState<GroceryLocation[]>([]);

        const [selectedLocation, setSelectedLocation] =
    useState<GroceryLocation | null>(null);

    const [isLoading, setIsLoading] = useState(false);

    const [hasSearched, setHasSearched] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");


    // Populate the user's ZIP code after session restoration

    useEffect(() => {

        if (user?.zipcode) {

            setZipcode((current) =>
                current || user.zipcode.slice(0, 5)
            );

        }

    }, [user?.zipcode]);


// Retrieve existing grocery favorites

useFocusEffect(

    useCallback(() => {

        let active = true;

        setFavorites([]);
        setFavoritesReady(false);
        setFavoritesUserId(null);

        if (!isAuthenticated || !user?.id) return;

        const loadFavorites = async () => {

            try {

                const saved = await getFavorites("grocery");

                if (active) {

                    setFavorites(saved);
                    setFavoritesUserId(user.id);
                    setFavoritesReady(true);

                }

            } catch (error) {

                if (active) {
                    console.log("Unable to load favorites.");
                }

            }

        };

        void loadFavorites();

        return () => {
            active = false;
        };

    }, [isAuthenticated, user?.id])

);



    // Search grocery locations

    const handleSearch = async () => {

        if (isLoading) return;

        if (!/^\d{5}$/.test(zipcode.trim())) {

            setErrorMessage(
                "Please enter a valid 5-digit ZIP code."
            );

            return;

        }

        setErrorMessage("");
        setIsLoading(true);
        setHasSearched(true);
        setResults([]);

        try {

            const locations = await searchGroceries(
                zipcode.trim(),
                category,
                distance
            );


            // Sort locations from nearest to farthest

                const sortedLocations = [...locations].sort(
                    (a, b) =>
                        (a.distanceMiles ?? Infinity) -
                        (b.distanceMiles ?? Infinity)
                );

                setResults(sortedLocations);



        } catch (error) {

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to retrieve grocery locations."
            );

        } finally {

            setIsLoading(false);

        }

    };


    // Identify the location's provider

const getProvider = (item: GroceryLocation) => {

    return item.type === "food-pantry"
        ? "feeding-america"
        : "geoapify";

};



// Find an existing favorite

const findSavedFavorite = (item: GroceryLocation) => {

    if (
        item.id === null ||
        favoritesUserId !== user?.id
    ) return undefined;

    return favorites.find(
        (favorite) =>
            favorite.itemType === "grocery" &&
            favorite.sourceProvider === getProvider(item) &&
            favorite.externalItemId === String(item.id).trim()
    );

};


// Toggle favorite

const handleToggleFavorite = async (
    item: GroceryLocation
) => {

    if (isAuthLoading || favoritePending) return;

    if (!isAuthenticated) {

        router.push("/sign-in");
        return;

    }

    if (
        !favoritesReady ||
        favoritesUserId !== user?.id ||
        item.id === null ||
        !String(item.id).trim()
    ) return;

    setFavoritePending(true);

    try {

        const saved = findSavedFavorite(item);

        if (saved) {

            await removeFavorite(saved.id);

            setFavorites((previous) =>
                previous.filter(
                    (favorite) => favorite.id !== saved.id
                )
            );

        } else {

            const newFavorite = await addFavorite({

                itemType: "grocery",

                itemSubtype:
                    item.type === "grocery"
                        ? "grocery-store"
                        : item.type,

                sourceProvider: getProvider(item),

                externalItemId: String(item.id).trim(),

                itemName: item.name || "Unnamed Location",

                address: item.address,

                latitude: item.latitude,

                longitude: item.longitude,

                imageUrl: null,

            });

            setFavorites((previous) => [
                ...previous,
                newFavorite,
            ]);

        }

    } catch (error) {

        Alert.alert(
            "Unable to update favorites",
            error instanceof Error
                ? error.message
                : "Please try again."
        );

    } finally {

        setFavoritePending(false);

    }

};


// Open directions using the selected transportation mode

const handleGetDirections = async (
    item: GroceryLocation,
    travelMode: "driving" | "transit" | "walking" = "driving"
) => {

    const hasCoordinates =
        item.latitude !== null &&
        item.longitude !== null &&
        Number.isFinite(item.latitude) &&
        Number.isFinite(item.longitude);

    const destination = hasCoordinates
        ? `${item.latitude},${item.longitude}`
        : item.address;

    if (!destination) {

        Alert.alert(
            "Directions unavailable",
            "No location information is available."
        );

        return;

    }

    try {

        const url =
            "https://www.google.com/maps/dir/?api=1" +
            `&destination=${encodeURIComponent(destination)}` +
            `&travelmode=${travelMode}`;

        await Linking.openURL(url);

    } catch {

        Alert.alert("Unable to open directions.");

    }

};






// Open location website

const handleVisitWebsite = async (
    item: GroceryLocation
) => {

    const website = getWebsiteUrl(item);

    if (!website) {

        Alert.alert(
            "Website unavailable",
            "This location does not have a website."
        );

        return;

    }

    try {

        await Linking.openURL(website);

    } catch {

        Alert.alert(
            "Unable to open website",
            "Please try again."
        );

    }

};






    return (

        <SafeAreaView
            style={styles.container}
            edges={["left", "right", "bottom"]}
        >



            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >

                {/* Page header */}

                <View style={styles.pageTitleRow}>

                        <BBOIcon name="cart" size={28} />

                        <Text style={styles.pageTitle}>
                            Find Groceries Near You 
                        </Text>

                    </View>


                <Text style={styles.pageDescription}>
    Grocery stores, farmers markets,
    food pantries and more.
                </Text>


                {/* Search filters */}

                <View style={styles.searchCard}>

                    <Text style={styles.sectionTitle}>
                        Food Category
                    </Text>

                    <View style={styles.categoryRow}>

                        {categories.map((item) => (

                            <Pressable
                                key={item.value}
                                disabled={isLoading}
                                onPress={() =>
                                    setCategory(item.value)
                                }
                                style={[
                                    styles.categoryButton,

                                    category === item.value && {
                                        backgroundColor: item.color,
                                        borderColor: item.borderColor,
                                    },
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: category === item.value,
                                }}
                            >

<View style={styles.categoryIconContainer}>

    <BBOIcon
        name={item.icon}
        size={30}
        color="#3D622C"
    />

</View>

                                <Text style={styles.categoryLabel}>
                                    {item.name}
                                </Text>

                            </Pressable>

                        ))}

                    </View>


                    {/* ZIP code */}

                    <Text style={styles.sectionTitle}>
                        ZIP Code
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Enter ZIP code"
                        placeholderTextColor="#777777"
                        keyboardType="number-pad"
                        maxLength={5}
                        value={zipcode}
                        editable={!isLoading}
                        onChangeText={(value) =>
                            setZipcode(
                                value.replace(/\D/g, "")
                            )
                        }
                        accessibilityLabel="ZIP Code"
                    />


                    {/* Distance selection */}

                    <Text style={styles.sectionTitle}>
                        Distance
                    </Text>

                    <View style={styles.distanceRow}>

                        {distances.map((miles) => (

                            <Pressable
                                key={miles}
                                disabled={isLoading}
                                onPress={() => setDistance(miles)}
                                style={[
                                    styles.distanceButton,
                                    distance === miles &&
                                        styles.distanceSelected,
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: distance === miles,
                                }}
                            >

                                <Text style={[
                                    styles.distanceText,
                                    distance === miles &&
                                        styles.distanceTextSelected,
                                ]}>

                                    {miles} mi

                                </Text>

                            </Pressable>

                        ))}

                    </View>


                    {/* Search button */}

                    <Pressable
                        style={styles.searchButton}
                        onPress={handleSearch}
                        disabled={isLoading}
                        accessibilityRole="button"
                    >

                        <Text style={styles.searchButtonText}>
                            {isLoading
                                ? "Searching..."
                                : "Search Locations"}
                        </Text>

                    </Pressable>

                </View>


                {/* Error message */}

                {errorMessage ? (

                    <Text style={styles.errorMessage}>
                        {errorMessage}
                    </Text>

                ) : null}


                {/* Loading state */}

                {isLoading ? (

                    <View style={styles.emptyCard}>

                        <ActivityIndicator
                            size="large"
                            color="#3D622C"
                        />

                        <Text style={styles.emptyText}>
                            Finding nearby locations...
                        </Text>

                    </View>

                ) : !hasSearched ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            📍
                        </Text>

                        <Text style={styles.emptyText}>
                            Enter your ZIP code and search
                            for nearby food locations.
                        </Text>

                    </View>

                ) : !errorMessage && results.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            🔍
                        </Text>

                        <Text style={styles.emptyText}>
                            No locations found. Try increasing
                            your search distance.
                        </Text>

                    </View>

                ) : !errorMessage ? (

                    <View>

                        <Text style={styles.resultsCount}>
                            {results.length} locations found
                        </Text>

                        {results.map((item, index) => (

                            <View
                                key={`${item.type}-${item.id ?? index}`}
                                style={styles.resultCard}
                            >

<View style={styles.resultHeader}>

    <Text style={styles.resultName}>
        {item.name || "Unnamed Location"}
    </Text>

    <Pressable
        style={styles.favoriteButton}

        onPress={() => handleToggleFavorite(item)}

        disabled={
            isAuthLoading ||
            favoritePending ||
            item.id === null ||
            (isAuthenticated && (
                !favoritesReady ||
                favoritesUserId !== user?.id
            ))
        }

        accessibilityRole="button"

        accessibilityLabel={
            findSavedFavorite(item)
                ? "Remove from favorites"
                : "Add to favorites"
        }

        accessibilityState={{
            selected: !!findSavedFavorite(item),
        }}
    >

<BBOIcon
    name={
        isAuthenticated && findSavedFavorite(item)
            ? "heartFill"
            : "heart"
    }
    size={26}
    color="#C64040"
/>



    </Pressable>

</View>

                                <Text style={[
                                    styles.badge,

                                    item.type === "grocery" &&
                                        styles.groceryBadge,

                                    item.type === "farmers-market" &&
                                        styles.marketBadge,

                                    item.type === "food-pantry" &&
                                        styles.pantryBadge,
                                ]}>

                                    {item.type === "grocery"
                                        ? "Grocery Store"
                                        : item.type === "farmers-market"
                                            ? "Farmers Market"
                                            : "Food Pantry"}

                                </Text>

<View style={styles.addressRow}>

    <BBOIcon
        name="location"
        size={18}
        color="#3D622C"
    />

    <Text style={styles.address}>
        {formatAddress(item.address, item.name)}
    </Text>

</View>



                                {typeof item.distanceMiles === "number" && (

                                    <Text style={styles.distanceLabel}>
                                        {item.distanceMiles.toFixed(1)} miles away
                                    </Text>

                                )}


{/* View Full Details */}

<Pressable

    style={({ pressed }) => [
        styles.detailsButton,
        pressed && { opacity: 0.8 },
    ]}

    onPress={() => setSelectedLocation(item)}

    accessibilityRole="button"

    accessibilityLabel={
        `View details for ${item.name || "location"}`
    }

>

    <BBOIcon
        name="info"
        size={18}
        color="#FFFFFF"
    />

    <Text style={styles.detailsButtonText}>
        View Full Details
    </Text>

</Pressable>





                            </View>

                        ))}

                    </View>

                ) : null}

            </ScrollView>

            {/* Location Details Modal */}

{selectedLocation && (

    <LocationDetailsModal

        name={
            selectedLocation.name || "Unnamed Location"
        }

        category={
            locationCategoryDetails[selectedLocation.type].label
        }

        icon={
            locationCategoryDetails[selectedLocation.type].icon
        }

        backgroundColor={
            locationCategoryDetails[selectedLocation.type].backgroundColor
        }

        accentColor={
            locationCategoryDetails[selectedLocation.type].accentColor
        }

        address={
            formatAddress(
                selectedLocation.address,
                selectedLocation.name
            )
        }

        distanceMiles={selectedLocation.distanceMiles}

        openingHours={selectedLocation.openingHours}

        description={selectedLocation.description}

        onClose={() => setSelectedLocation(null)}

        onDirections={
            selectedLocation.address ||
            (
                selectedLocation.latitude !== null &&
                selectedLocation.longitude !== null &&
                Number.isFinite(selectedLocation.latitude) &&
                Number.isFinite(selectedLocation.longitude)
            )
                ? (mode) =>
                    handleGetDirections(selectedLocation, mode)
                : undefined
        }

        onWebsite={
            getWebsiteUrl(selectedLocation)
                ? () => handleVisitWebsite(selectedLocation)
                : undefined
        }

    />

)}

        </SafeAreaView>

    );

}

// Format location addresses

function formatAddress(
    address: string | null,
    itemName: string | null
): string {

    if (!address?.trim()) {
        return "Address unavailable";
    }

    let formatted = address.trim();

    if (itemName) {

        const prefix = `${itemName},`;

        if (
            formatted.toLowerCase().startsWith(
                prefix.toLowerCase()
            )
        ) {

            formatted = formatted
                .slice(prefix.length)
                .trim();

        }

    }

    return formatted
        .replace(/,\s*United States of America$/i, "")
        .replace(/,\s*United States$/i, "")
        .trim();

}


// Retrieve a valid website URL

function getWebsiteUrl(
    item: GroceryLocation
): string | null {

    for (const value of [item.website, item.url]) {

        if (typeof value !== "string") continue;

        const website = value.trim();

        if (/^https?:\/\/[^\s/]+/i.test(website)) {
            return website;
        }

        if (/^www\.[^\s/]+/i.test(website)) {
            return `https://${website}`;
        }

    }

    return null;

}



