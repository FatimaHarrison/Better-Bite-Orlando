import { useState, useCallback, useRef } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    ActivityIndicator,
    Alert,
    Linking,
    RefreshControl,
} from "react-native";


import {
    useRouter,
    useFocusEffect,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import { styles } from "../../styles/favoritesStyles";

import { useAuth } from "@/context/AuthContext";

import {
    getFavorites,
    removeFavorite,
    Favorite,
    FavoriteType,
} from "../../services/favoritesService";


// Favorite categories

const categories = [
    {
        name: "Groceries",
        type: "grocery",
        icon: "🛒",
        color: "#DDF5DF",
        borderColor: "#55A868",
    },
    {
        name: "Restaurants",
        type: "restaurant",
        icon: "🥗",
        color: "#FFE1CC",
        borderColor: "#FF8A30",
    },
    {
        name: "Recipes",
        type: "recipe",
        icon: "📖",
        color: "#EEDBF5",
        borderColor: "#A538CF",
    },
] as const;




export default function FavoritesScreen() {

    const router = useRouter();

    const {
        user,
        isAuthenticated,
        isLoading: isAuthLoading,
    } = useAuth();

    const userId = user?.id;

    const [selectedCategory, setSelectedCategory] =
        useState<FavoriteType>("grocery");

    const [favorites, setFavorites] =
        useState<Favorite[]>([]);

    const [loadedUserId, setLoadedUserId] =
        useState<number | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [isRefreshing, setIsRefreshing] = useState(false);

    const requestId = useRef(0);


    const [errorMessage, setErrorMessage] = useState("");

    const [removingId, setRemovingId] =
    useState<number | null>(null);

// Retrieve saved favorites

const loadFavorites = useCallback(async (
    refresh = false
) => {

    const currentRequest = ++requestId.current;

    setErrorMessage("");

    if (!isAuthenticated || !userId) {

        setFavorites([]);
        setLoadedUserId(null);
        setIsLoading(false);
        setIsRefreshing(false);

        return;

    }

    if (refresh) {

        setIsRefreshing(true);

    } else {

        setFavorites([]);
        setLoadedUserId(null);
        setIsLoading(true);
        setIsRefreshing(false);

    }

    try {

        const result = await getFavorites();

        if (currentRequest !== requestId.current) return;

        setFavorites(result);
        setLoadedUserId(userId);

    } catch (error) {

        if (currentRequest !== requestId.current) return;

        const message = error instanceof Error
            ? error.message
            : "Unable to load favorites.";

        if (refresh) {

            Alert.alert("Refresh failed", message);

        } else {

            setErrorMessage(message);

        }

    } finally {

        if (currentRequest === requestId.current) {

            setIsLoading(false);
            setIsRefreshing(false);

        }

    }

}, [isAuthenticated, userId]);


// Automatically refresh when opening Favorites

useFocusEffect(

    useCallback(() => {

        void loadFavorites();

        return () => {
            requestId.current++;
        };

    }, [loadFavorites])

);


// Manual pull to refresh

const handleRefresh = () => {

    if (
        !isAuthenticated ||
        isLoading ||
        isRefreshing ||
        removingId !== null
    ) return;

    void loadFavorites(true);

};


    // Only display favorites belonging to the current user

    const currentFavorites =
        loadedUserId === userId ? favorites : [];


    // Filter locally without another API request

    const filteredFavorites = currentFavorites.filter(
        (favorite) =>
            favorite.itemType === selectedCategory
    );


    const selectedCategoryName =
        categories.find(
            (category) => category.type === selectedCategory
        )?.name ?? "Groceries";


const handleRemoveFavorite = (favorite: Favorite) => {

    if (removingId !== null) return;

    Alert.alert(
        "Remove Favorite",
        `Remove ${favorite.itemName} from your favorites?`,
        [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Remove",
                style: "destructive",

                onPress: async () => {

                    setRemovingId(favorite.id);

                    try {

                        await removeFavorite(favorite.id);

                        setFavorites((previous) =>
                            previous.filter(
                                (item) =>
                                    item.id !== favorite.id
                            )
                        );

                    } catch (error) {

                        Alert.alert(
                            "Unable to remove favorite",
                            error instanceof Error
                                ? error.message
                                : "Please try again."
                        );

                    } finally {

                        setRemovingId(null);

                    }

                },
            },
        ]
    );

};

// Open directions in Google Maps

const handleGetDirections = async (
    favorite: Favorite
) => {

    const hasCoordinates =
        favorite.latitude !== null &&
        favorite.longitude !== null &&
        Number.isFinite(favorite.latitude) &&
        Number.isFinite(favorite.longitude);

    const destination = hasCoordinates
        ? `${favorite.latitude},${favorite.longitude}`
        : favorite.address;

    if (!destination) {

        Alert.alert(
            "Directions unavailable",
            "This location does not have an available address."
        );

        return;

    }

    const url =
        "https://www.google.com/maps/dir/?api=1" +
        `&destination=${encodeURIComponent(destination)}`;

    try {

        await Linking.openURL(url);

    } catch {

        Alert.alert(
            "Unable to open directions",
            "Please try again."
        );

    }

};




    return (

        <SafeAreaView style={styles.container}>

 <ScrollView
    contentContainerStyle={styles.content}

    refreshControl={
        <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            enabled={
                isAuthenticated &&
                !isLoading &&
                removingId === null
            }
            colors={["#3D622C"]}
            tintColor="#3D622C"
        />
    }
>

                {/* Header */}

                <Text style={styles.pageTitle}>
                    Favorites ❤️
                </Text>

                <Text style={styles.pageDescription}>
                    Your saved groceries, restaurants,
                    and recipes will appear here.
                </Text>


                {/* Category selection */}

                <View style={styles.categoryRow}>

                    {categories.map((category) => (

                        <Pressable

                            key={category.type}

                            onPress={() =>
                                setSelectedCategory(category.type)
                            }

                            style={[
                                styles.categoryTab,

                                selectedCategory === category.type && {
                                    backgroundColor: category.color,
                                    borderColor: category.borderColor,
                                },
                            ]}

                            accessibilityRole="tab"

                            accessibilityState={{
                                selected:
                                    selectedCategory === category.type,
                            }}
                        >

                            <Text style={styles.categoryIcon}>
                                {category.icon}
                            </Text>

                            <Text style={styles.categoryLabel}>
                                {category.name}
                            </Text>

                            <Text style={styles.categoryCount}>
                                {
                                    currentFavorites.filter(
                                        (favorite) =>
                                            favorite.itemType === category.type
                                    ).length
                                }
                            </Text>

                        </Pressable>

                    ))}

                </View>


                {/* Loading state */}

                {isAuthLoading || (isAuthenticated && isLoading) ? (

                    <View style={styles.emptyCard}>

                        <ActivityIndicator
                            size="large"
                            color="#3D622C"
                        />

                        <Text style={styles.emptyDescription}>
                            Loading your favorites...
                        </Text>

                    </View>


                /* Guest user */

                ) : !isAuthenticated ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            ♡
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Sign in to view your favorites
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Access your saved groceries,
                            restaurants, and recipes across devices.
                        </Text>

                        <Pressable
                            style={styles.exploreButton}
                            onPress={() => router.push("/sign-in")}
                        >

                            <Text style={styles.exploreButtonText}>
                                Sign In
                            </Text>

                        </Pressable>

                    </View>


                /* Error state */

                ) : errorMessage ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyTitle}>
                            Unable to load favorites
                        </Text>

                        <Text style={styles.errorMessage}>
                            {errorMessage}
                        </Text>

                    </View>


                /* Empty favorites */

                ) : filteredFavorites.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            ♡
                        </Text>

                        <Text style={styles.emptyTitle}>
                            No saved {selectedCategoryName.toLowerCase()} yet
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Your favorites will appear here
                            once you save them.
                        </Text>

                        <Pressable
                            style={styles.exploreButton}
                            onPress={() => router.replace("/")}
                        >

                            <Text style={styles.exploreButtonText}>
                                Explore Foods
                            </Text>

                        </Pressable>

                    </View>


                /* Saved favorites */

                ) : (

                    <View>

                        <Text style={styles.resultsCount}>
                            {filteredFavorites.length} saved items
                        </Text>

                        {filteredFavorites.map((favorite) => (

                            <View
                                key={favorite.id}
                                style={styles.favoriteCard}
                            >

<View style={styles.favoriteHeader}>

    <Text style={styles.favoriteName}>
        {favorite.itemName}
    </Text>

    <Pressable
        style={styles.removeButton}
        onPress={() => handleRemoveFavorite(favorite)}
        disabled={removingId !== null || isRefreshing}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${favorite.itemName} from favorites`}
    >

        {removingId === favorite.id ? (

            <ActivityIndicator
                size="small"
                color="#B33A3A"
            />

        ) : (

            <Text style={styles.removeIcon}>
                ♥
            </Text>

        )}

    </Pressable>

</View>

                                {favorite.itemSubtype && (

    <Text style={[
        styles.favoriteBadge,

        favorite.itemSubtype === "grocery-store"
            && styles.groceryBadge,

        favorite.itemSubtype === "farmers-market"
            && styles.farmersMarketBadge,

        favorite.itemSubtype === "food-pantry"
            && styles.foodPantryBadge,
    ]}>

        {favorite.itemSubtype.replace(/-/g, " ")}

    </Text>

)}


{/* Favorite address */}

{favorite.address && (

    <Text style={styles.favoriteAddress}>
        📍 {formatAddress(
            favorite.address,
            favorite.itemName
        )}
    </Text>

)}

{/* Get Directions button - NEW */}

{favorite.itemType !== "recipe" &&
    (
        favorite.address ||
        (
            favorite.latitude !== null &&
            favorite.longitude !== null
        )
    ) && (

        <Pressable
            style={({ pressed }) => [
                styles.directionsButton,
                pressed && { opacity: 0.8 },
            ]}
            onPress={() => handleGetDirections(favorite)}
            accessibilityRole="button"
            accessibilityLabel={
                `Get directions to ${favorite.itemName}`
            }
        >

            <Text style={styles.directionsButtonText}>
                ↗ Get Directions
            </Text>

        </Pressable>

)}

</View>

))}

</View>




                )}

            </ScrollView>

        </SafeAreaView>

    );

}

function formatAddress(
    address: string,
    itemName: string
): string {

    let formatted = address.trim();

    const prefix = `${itemName},`;

    // Remove duplicated business name
    if (
        formatted.toLowerCase().startsWith(
            prefix.toLowerCase()
        )
    ) {
        formatted = formatted.slice(prefix.length).trim();
    }

    // Remove country from the end of US addresses
    return formatted
        .replace(/,\s*United States of America$/i, "")
        .replace(/,\s*United States$/i, "")
        .trim();

}
