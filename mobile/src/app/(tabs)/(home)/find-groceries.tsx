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


// Grocery categories

const categories = [
    {
        name: "Groceries",
        value: "groceries",
        icon: "🛒",
        color: "#DDF5DF",
        borderColor: "#55A868",
    },
    {
        name: "Farmers Markets",
        value: "farmers-markets",
        icon: "🥕",
        color: "#FFE1CC",
        borderColor: "#FF8A30",
    },
    {
        name: "Food Pantries",
        value: "food-pantries",
        icon: "🤝",
        color: "#EEDBF5",
        borderColor: "#A538CF",
    },
] as const;


// Distance options

const distances = [1, 3, 5, 10];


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
        useState<GroceryCategory>("groceries");

    const [distance, setDistance] = useState(5);

    const [results, setResults] =
        useState<GroceryLocation[]>([]);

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

            setResults(locations);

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


// Get directions

const handleGetDirections = async (
    item: GroceryLocation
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

        await Linking.openURL(
            "https://www.google.com/maps/dir/?api=1" +
            `&destination=${encodeURIComponent(destination)}`
        );

    } catch {

        Alert.alert("Unable to open directions.");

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

                <Text style={styles.pageTitle}>
                    Find Groceries 🛒
                </Text>

                <Text style={styles.pageDescription}>
                    Discover grocery stores, farmers markets
                    and food assistance near you.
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

                                <Text style={styles.categoryIcon}>
                                    {item.icon}
                                </Text>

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

        <Text style={styles.favoriteIcon}>
            {isAuthenticated && findSavedFavorite(item)
                ? "♥"
                : "♡"}
        </Text>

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

                                <Text style={styles.address}>
                                    📍 {item.address || "Address unavailable"}
                                </Text>

                                {typeof item.distanceMiles === "number" && (

                                    <Text style={styles.distanceLabel}>
                                        {item.distanceMiles.toFixed(1)} miles away
                                    </Text>

                                )}

{/* Get Directions */}

{(
    !!item.address ||
    (
        item.latitude !== null &&
        item.longitude !== null &&
        Number.isFinite(item.latitude) &&
        Number.isFinite(item.longitude)
    )
) && (

    <Pressable
        style={({ pressed }) => [
            styles.directionsButton,
            pressed && { opacity: 0.8 },
        ]}
        onPress={() => handleGetDirections(item)}
        accessibilityRole="button"
        accessibilityLabel={`Get directions to ${item.name || "location"}`}
    >

        <Text style={styles.directionsButtonText}>
            ↗ Get Directions
        </Text>

    </Pressable>

)}


                            </View>

                        ))}

                    </View>

                ) : null}

            </ScrollView>

        </SafeAreaView>

    );

}