import BBOLoader from "@/components/BBOLoader";
import BotanicalBackground from "@/components/BotanicalBackground";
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
import { Image } from "expo-image";
import { useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import BBOIcon from "@/components/BBOIcon";
import type { BBOIconName } from "@/components/BBOIcon";
import FavoriteToast, { useFavoriteToast } from "@/components/FavoriteToast";
import LocationDetailsModal from "@/components/LocationDetailsModal";
import type { TravelMode } from "@/components/LocationDetailsModal";
import RecipeDetailsModal from "@/components/RecipeDetailsModal";
import { useAuth } from "@/context/AuthContext";
import { getFavorites, removeFavorite } from "@/services/favoritesService";
import type { Favorite, FavoriteType } from "@/services/favoritesService";
import { getRecipeById } from "@/services/recipesService";
import type { Recipe } from "@/services/recipesService";
import { styles } from "@/styles/favoritesStyles";

interface CategoryDetails {
    label: string;
    icon: BBOIconName;
    backgroundColor: string;
    accentColor: string;
}

const categoryTabs: (CategoryDetails & { type: FavoriteType })[] = [
    { type: "grocery", label: "Groceries", icon: "cart", backgroundColor: "#DDF5DF", accentColor: "#315A29" },
    { type: "restaurant", label: "Restaurants", icon: "restaurant", backgroundColor: "#FFE1CC", accentColor: "#984A15" },
    { type: "recipe", label: "Recipes", icon: "recipe", backgroundColor: "#EEDBF5", accentColor: "#70369C" },
];

function getCategoryDetails(favorite: Favorite): CategoryDetails {
    if (favorite.itemType === "recipe") {
        return { ...categoryTabs[2], label: "Recipe" };
    }
    if (favorite.itemType === "restaurant") {
        return { ...categoryTabs[1], label: "Restaurant" };
    }
    if (favorite.itemSubtype === "farmers-market") {
        return { label: "Farmers Market", icon: "flower", backgroundColor: "#FFE1CC", accentColor: "#984A15" };
    }
    if (favorite.itemSubtype === "food-pantry") {
        return { label: "Food Pantry", icon: "people", backgroundColor: "#EEDBF5", accentColor: "#70369C" };
    }
    return { ...categoryTabs[0], label: "Grocery Store", icon: "shop" };
}

function formatAddress(address: string | null, itemName: string): string {
    if (!address?.trim()) return "Address unavailable";
    let formatted = address.trim();
    const prefix = `${itemName.trim()},`;
    if (itemName.trim() && formatted.toLowerCase().startsWith(prefix.toLowerCase())) {
        formatted = formatted.slice(prefix.length).trim();
    }
    return formatted.replace(/,\s*United States(?: of America)?$/i, "").trim() || "Address unavailable";
}

function getDestination(favorite: Favorite): string | null {
    const { latitude, longitude } = favorite;
    if (
        typeof latitude === "number" && typeof longitude === "number" &&
        Number.isFinite(latitude) && Number.isFinite(longitude) &&
        Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
    ) {
        return `${latitude},${longitude}`;
    }
    return favorite.address?.trim() || null;
}

function SavedRecipeImage({ favorite }: { favorite: Favorite }) {
    const [failed, setFailed] = useState(false);
    if (!favorite.imageUrl || failed) {
        return (
            <View style={styles.recipePlaceholder}>
                <BBOIcon name="recipe" size={44} color="#70369C" />
            </View>
        );
    }
    return (
        <Image
            source={{ uri: favorite.imageUrl }}
            style={styles.recipeImage}
            contentFit="cover"
            accessibilityLabel={favorite.itemName}
            onError={() => setFailed(true)}
        />
    );
}

export default function FavoritesScreen() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
    const userId = user?.id;
    const { toast, showFavoriteToast, dismissToast } = useFavoriteToast();

    const [selectedCategory, setSelectedCategory] = useState<FavoriteType>("grocery");
    const [favorites, setFavorites] = useState<Favorite[]>([]);
    const [loadedUserId, setLoadedUserId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [removingId, setRemovingId] = useState<number | null>(null);
    const [openingId, setOpeningId] = useState<number | null>(null);
    const [selectedLocation, setSelectedLocation] = useState<Favorite | null>(null);
    const [selectedRecipe, setSelectedRecipe] = useState<{ favorite: Favorite; recipe: Recipe } | null>(null);

    const requestId = useRef(0);
    const focusId = useRef(0);
    const openingLock = useRef(false);
    const removalLock = useRef(false);
    // Public recipe data only. Reuse it for this screen's lifetime to save API quota.
    const recipeCache = useRef(new Map<number, Recipe>());
    const activeUserId = useRef(userId);
    activeUserId.current = userId;

    const loadFavorites = useCallback(async (refresh = false) => {
        const currentRequest = ++requestId.current;
        setErrorMessage("");
        if (!isAuthenticated || userId == null) {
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
            const message = error instanceof Error ? error.message : "Unable to load favorites.";
            if (refresh) Alert.alert("Refresh failed", message);
            else setErrorMessage(message);
        } finally {
            if (currentRequest === requestId.current) {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        }
    }, [isAuthenticated, userId]);

    useFocusEffect(useCallback(() => {
        focusId.current++;
        setSelectedLocation(null);
        setSelectedRecipe(null);
        dismissToast();
        void loadFavorites();
        return () => {
            requestId.current++;
            focusId.current++;
        };
    }, [loadFavorites, dismissToast]));

    const currentFavorites = isAuthenticated && loadedUserId === userId ? favorites : [];
    const filteredFavorites = currentFavorites.filter((item) => item.itemType === selectedCategory);
    const selectedCategoryName = categoryTabs.find((item) => item.type === selectedCategory)?.label ?? "Groceries";
    const busy = isLoading || isRefreshing || removingId !== null || openingId !== null;

    const handleRefresh = () => {
        if (!isAuthenticated || busy || removalLock.current || openingLock.current) return;
        void loadFavorites(true);
    };

    const handleRemoveFavorite = (favorite: Favorite) => {
        if (!isAuthenticated || loadedUserId !== userId || busy || removalLock.current) return;
        const currentFocus = focusId.current;
        const owner = userId;
        Alert.alert("Remove Favorite", `Remove ${favorite.itemName} from your favorites?`, [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: async () => {
                    if (removalLock.current || focusId.current !== currentFocus || activeUserId.current !== owner) return;
                    removalLock.current = true;
                    setRemovingId(favorite.id);
                    try {
                        await removeFavorite(favorite.id);
                        if (activeUserId.current !== owner) return;
                        setFavorites((previous) => previous.filter((item) => item.id !== favorite.id));
                        if (focusId.current === currentFocus) {
                            setSelectedRecipe((previous) => previous?.favorite.id === favorite.id ? null : previous);
                            showFavoriteToast("removed", favorite.itemName);
                        } else {
                            // A refresh may have started while the delete was in flight.
                            void loadFavorites();
                        }
                    } catch (error) {
                        if (focusId.current === currentFocus && activeUserId.current === owner) {
                            Alert.alert("Unable to remove favorite", error instanceof Error ? error.message : "Please try again.");
                        }
                    } finally {
                        removalLock.current = false;
                        setRemovingId(null);
                    }
                },
            },
        ]);
    };

    const handleGetDirections = async (favorite: Favorite, mode: TravelMode = "driving") => {
        const destination = getDestination(favorite);
        if (!destination) {
            Alert.alert("Directions unavailable", "This location does not have a valid address or coordinates.");
            return;
        }
        try {
            await Linking.openURL("https://www.google.com/maps/dir/?api=1" +
                `&destination=${encodeURIComponent(destination)}&travelmode=${mode}`);
        } catch {
            Alert.alert("Unable to open directions", "Please try again.");
        }
    };

    const handleOpenDetails = async (favorite: Favorite) => {
        if (!isAuthenticated || loadedUserId !== userId || busy || openingLock.current || removalLock.current) return;
        dismissToast();
        if (favorite.itemType !== "recipe") {
            setSelectedLocation(favorite);
            return;
        }
        const rawId = favorite.externalItemId.trim();
        const id = Number(rawId);
        if (favorite.sourceProvider !== "spoonacular" || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
            Alert.alert("Recipe unavailable", "This saved recipe does not have a valid Spoonacular ID.");
            return;
        }
        const cached = recipeCache.current.get(id);
        if (cached) {
            setSelectedRecipe({ favorite, recipe: cached });
            return;
        }
        const currentFocus = focusId.current;
        const owner = userId;
        openingLock.current = true;
        setOpeningId(favorite.id);
        try {
            const recipe = await getRecipeById(id);
            if (!recipe || recipe.id !== id || !recipe.nutrition || !Array.isArray(recipe.instructions)) {
                throw new Error("The recipe service returned incomplete details.");
            }
            recipeCache.current.set(id, recipe);
            if (focusId.current === currentFocus && activeUserId.current === owner) {
                setSelectedRecipe({ favorite, recipe });
            }
        } catch (error) {
            if (focusId.current === currentFocus && activeUserId.current === owner) {
                Alert.alert("Unable to open recipe", error instanceof Error ? error.message : "Please try again.");
            }
        } finally {
            openingLock.current = false;
            setOpeningId(null);
        }
    };

    const explore = () => {
        if (selectedCategory === "recipe") router.push("/recipe");
        else if (selectedCategory === "restaurant") router.push("/healthy-restaurants");
        else router.push("/find-groceries");
    };

    const locationDetails = selectedLocation ? getCategoryDetails(selectedLocation) : null;

    return (
        <SafeAreaView style={styles.container}>
            <BotanicalBackground variant="subtle" />
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        enabled={isAuthenticated && !busy}
                        colors={["#3D622C"]}
                        tintColor="#3D622C"
                    />
                }
            >
                <View style={styles.pageTitleRow}>
                    <BBOIcon name="heartFill" size={28} color="#3D622C" />
                    <Text style={styles.pageTitle}>Favorites</Text>
                </View>
                <Text style={styles.pageDescription}>
                    Revisit your saved groceries, restaurants and recipes in one place.
                </Text>

                <View style={styles.categoryRow}>
                    {categoryTabs.map((category) => {
                        const selected = selectedCategory === category.type;
                        const count = currentFavorites.filter((item) => item.itemType === category.type).length;
                        return (
                            <Pressable
                                key={category.type}
                                onPress={() => setSelectedCategory(category.type)}
                                style={[
                                    styles.categoryTab,
                                    selected && { backgroundColor: category.backgroundColor, borderColor: category.accentColor },
                                ]}
                                accessibilityRole="tab"
                                accessibilityState={{ selected }}
                                accessibilityLabel={`${category.label}, ${count} saved`}
                            >
                                <BBOIcon name={category.icon} size={24} color={category.accentColor} />
                                <Text style={styles.categoryLabel}>{category.label}</Text>
                                <Text style={[styles.categoryCount, { color: category.accentColor }]}>{count}</Text>
                            </Pressable>
                        );
                    })}
                </View>

                {isAuthLoading || (isAuthenticated && isLoading) ? (
                    <View style={styles.emptyCard}>
                        <BBOLoader size="large" />
                        <Text style={styles.emptyDescription}>Loading your favorites...</Text>
                    </View>
                ) : !isAuthenticated ? (
                    <View style={styles.emptyCard}>
                        <BBOIcon name="heart" size={44} />
                        <Text style={styles.emptyTitle}>Sign in to view your favorites</Text>
                        <Text style={styles.emptyDescription}>Save your favorite places and recipes to your account.</Text>
                        <Pressable style={styles.exploreButton} onPress={() => router.push("/sign-in")} accessibilityRole="button">
                            <Text style={styles.exploreButtonText}>Sign In</Text>
                        </Pressable>
                    </View>
                ) : errorMessage ? (
                    <View style={styles.emptyCard}>
                        <BBOIcon name="info" size={40} color="#B33A3A" />
                        <Text style={styles.emptyTitle}>Unable to load favorites</Text>
                        <Text style={styles.errorMessage}>{errorMessage}</Text>
                        <Pressable style={styles.exploreButton} onPress={() => void loadFavorites()} accessibilityRole="button">
                            <Text style={styles.exploreButtonText}>Try Again</Text>
                        </Pressable>
                    </View>
                ) : filteredFavorites.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <BBOIcon name="heart" size={44} />
                        <Text style={styles.emptyTitle}>No saved {selectedCategoryName.toLowerCase()} yet</Text>
                        <Text style={styles.emptyDescription}>Tap a heart while exploring to save an item here.</Text>
                        <Pressable style={styles.exploreButton} onPress={explore} accessibilityRole="button">
                            <Text style={styles.exploreButtonText}>Explore {selectedCategoryName}</Text>
                        </Pressable>
                    </View>
                ) : (
                    <View>
                        <Text style={styles.resultsCount}>{filteredFavorites.length} saved {filteredFavorites.length === 1 ? "item" : "items"}</Text>
                        {filteredFavorites.map((favorite) => {
                            const category = getCategoryDetails(favorite);
                            const isRecipe = favorite.itemType === "recipe";
                            const opening = openingId === favorite.id;
                            const removing = removingId === favorite.id;
                            return (
                                <View key={favorite.id} style={styles.favoriteCard}>
                                    {isRecipe && <SavedRecipeImage key={`${favorite.id}-${favorite.imageUrl}`} favorite={favorite} />}
                                    <View style={styles.favoriteHeader}>
                                        {!isRecipe && (
                                            <View style={[styles.locationIcon, { backgroundColor: category.backgroundColor }]}>
                                                <BBOIcon name={category.icon} size={26} color={category.accentColor} />
                                            </View>
                                        )}
                                        <Text style={styles.favoriteName}>{favorite.itemName}</Text>
                                        <Pressable
                                            style={[styles.removeButton, busy && styles.disabled]}
                                            disabled={busy}
                                            onPress={() => handleRemoveFavorite(favorite)}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Remove ${favorite.itemName} from favorites`}
                                            accessibilityState={{ disabled: busy, selected: true }}
                                        >
                                            {removing ? <ActivityIndicator size="small" color="#B33A3A" /> : <BBOIcon name="heartFill" size={24} color="#C64040" />}
                                        </Pressable>
                                    </View>
                                    <Text style={[styles.favoriteBadge, { backgroundColor: category.backgroundColor, color: category.accentColor }]}>{category.label}</Text>
                                    {!isRecipe && (
                                        <View style={styles.addressRow}>
                                            <BBOIcon name="location" size={18} />
                                            <Text style={styles.favoriteAddress}>{formatAddress(favorite.address, favorite.itemName)}</Text>
                                        </View>
                                    )}
                                    <Pressable
                                        style={[styles.detailsButton, busy && styles.disabled]}
                                        disabled={busy}
                                        onPress={() => void handleOpenDetails(favorite)}
                                        accessibilityRole="button"
                                        accessibilityLabel={`View ${isRecipe ? "recipe" : "details"} for ${favorite.itemName}`}
                                        accessibilityState={{ disabled: busy, busy: opening }}
                                    >
                                        {opening ? <ActivityIndicator size="small" color="#FFFFFF" /> : <BBOIcon name={isRecipe ? "recipe" : "info"} size={18} color="#FFFFFF" />}
                                        <Text style={styles.detailsButtonText}>{opening ? "Opening recipe..." : isRecipe ? "View Full Recipe" : "View Full Details"}</Text>
                                    </Pressable>
                                    {!isRecipe && !!getDestination(favorite) && (
                                        <Pressable style={styles.directionsButton} onPress={() => void handleGetDirections(favorite)} accessibilityRole="button" accessibilityLabel={`Get directions to ${favorite.itemName}`}>
                                            <BBOIcon name="arrow" size={17} />
                                            <Text style={styles.directionsButtonText}>Get Directions</Text>
                                        </Pressable>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            {isAuthenticated && loadedUserId === userId && selectedLocation && locationDetails && (
                <LocationDetailsModal
                    name={selectedLocation.itemName}
                    category={locationDetails.label}
                    icon={locationDetails.icon}
                    backgroundColor={locationDetails.backgroundColor}
                    accentColor={locationDetails.accentColor}
                    address={formatAddress(selectedLocation.address, selectedLocation.itemName)}
                    description="This saved location includes its address and directions when available. Search for the location again to view current listing information."
                    onClose={() => setSelectedLocation(null)}
                    onDirections={getDestination(selectedLocation) ? (mode) => void handleGetDirections(selectedLocation, mode) : undefined}
                />
            )}

            {isAuthenticated && loadedUserId === userId && selectedRecipe && (
                <RecipeDetailsModal
                    key={selectedRecipe.favorite.id}
                    recipe={selectedRecipe.recipe}
                    onClose={() => setSelectedRecipe(null)}
                    isFavorite={currentFavorites.some((item) => item.id === selectedRecipe.favorite.id)}
                    onToggleFavorite={() => handleRemoveFavorite(selectedRecipe.favorite)}
                    favoriteDisabled={busy}
                />
            )}

            <FavoriteToast toast={toast} onClose={dismissToast} />
        </SafeAreaView>
    );
}
