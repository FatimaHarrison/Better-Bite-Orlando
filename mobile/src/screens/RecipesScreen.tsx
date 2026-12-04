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

import { Image } from "expo-image";
import { useState, useEffect, useCallback, useRef } from "react";

import { SafeAreaView } from "react-native-safe-area-context";

import BBOIcon from "@/components/BBOIcon";
import { useAuth } from "@/context/AuthContext";

import { getCurrentUser } from "@/services/authService";

import type {
    DietaryPreferences,
} from "@/services/authService";

import {
    searchRecipes,
    RECIPE_CATEGORIES,
    COOKING_TIMES,
} from "@/services/recipesService";

import type {
    Recipe,
    RecipeFilters,
} from "@/services/recipesService";

import {
    DIETARY_GROUPS,
    DEFAULT_DIETARY_PREFERENCES,
} from "@/constants/accountConfig";

import { styles } from "@/styles/recipesStyles";
import { styles as shared } from "@/styles/groceriesStyles";
import { styles as filters } from "@/styles/healthyRestaurantsStyles";
import RecipeDetailsModal from "@/components/RecipeDetailsModal";

import { Alert } from "react-native";

import { useRouter, useFocusEffect } from "expo-router";

import {
    getFavorites,
    addFavorite,
    removeFavorite,
} from "@/services/favoritesService";

import type { Favorite } from "@/services/favoritesService";

import FavoriteToast, {
    useFavoriteToast,
} from "@/components/FavoriteToast";



// Recipe dietary options

const dietaryOptions = DIETARY_GROUPS
    .flatMap((group) => group.options)
    .filter((option) => option.key !== "organic");

const sortOptions = [
    "Relevance",
    "Cooking Time",
    "Name",
] as const;

type SortOption = typeof sortOptions[number];

// Format nutrition values

function formatNutrient(
    value: number | null,
    unit: string
) {
    return typeof value === "number"
        ? `${Math.round(value)}${unit}`
        : "N/A";
}

// Determine recipe dietary tags

function matchesDiet(
    recipe: Recipe,
    key: keyof DietaryPreferences
): boolean {

    switch (key) {

        case "vegetarian":
            return recipe.dietary.vegetarian;

        case "vegan":
            return recipe.dietary.vegan;

        case "glutenFree":
            return recipe.dietary.glutenFree;

        case "lowCarb":
            return recipe.nutrition.carbs !== null &&
                recipe.nutrition.carbs <= 20;

        case "highProtein":
            return recipe.nutrition.protein !== null &&
                recipe.nutrition.protein >= 30;

        default:
            return false;
    }

}

export default function RecipesScreen() {


    const router = useRouter();

const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
} = useAuth();

const {
    toast,
    showFavoriteToast,
    dismissToast,
} = useFavoriteToast();


// Recipe favorites

const [favorites, setFavorites] =
    useState<Favorite[]>([]);

const [favoritesReady, setFavoritesReady] =
    useState(false);

const [favoritesUserId, setFavoritesUserId] =
    useState<number | null>(null);

const [favoritePending, setFavoritePending] =
    useState(false);

const favoriteLock = useRef(false);


    // Search filters

    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");
    const [cookingTime, setCookingTime] = useState(0);

    const [dietary, setDietary] =
        useState<DietaryPreferences>({
            ...DEFAULT_DIETARY_PREFERENCES,
            ...user?.dietaryPreferences,
        });

    // Recipe results

    const [results, setResults] = useState<Recipe[]>([]);
    const [selectedRecipe, setSelectedRecipe] =
    useState<Recipe | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [sortBy, setSortBy] =
        useState<SortOption>("Relevance");

    // Pagination

    const [nextOffset, setNextOffset] = useState(0);
    const [hasMore, setHasMore] = useState(false);

    const [lastSearch, setLastSearch] =
        useState<RecipeFilters | null>(null);

    const formDisabled =
        isLoading || isAuthLoading || isLoadingProfile;

    // Load account dietary preferences

    useEffect(() => {

        let active = true;

        setDietary({
            ...DEFAULT_DIETARY_PREFERENCES,
            ...user?.dietaryPreferences,
        });

        if (!user || user.dietaryPreferences) {
            setIsLoadingProfile(false);
            return;
        }

        setIsLoadingProfile(true);

        getCurrentUser()
            .then((profile) => {

                if (active && profile.id === user.id) {

                    setDietary({
                        ...DEFAULT_DIETARY_PREFERENCES,
                        ...profile.dietaryPreferences,
                    });

                }

            })
            .catch(() => {
                // Keep default preferences.
            })
            .finally(() => {

                if (active) {
                    setIsLoadingProfile(false);
                }

            });

        return () => {
            active = false;
        };

    }, [user]);

    // Retrieve saved recipe favorites

useFocusEffect(

    useCallback(() => {

        let active = true;

        setFavorites([]);
        setFavoritesReady(false);
        setFavoritesUserId(null);

        if (!isAuthenticated || !user?.id) return;

        const loadFavorites = async () => {

            try {

                const saved = await getFavorites("recipe");

                if (active) {

                    setFavorites(saved);
                    setFavoritesUserId(user.id);
                    setFavoritesReady(true);

                }

            } catch {

                if (active) {
                    console.log("Unable to load recipe favorites.");
                }

            }

        };

        void loadFavorites();

        return () => {
            active = false;
        };

    }, [isAuthenticated, user?.id])

);



    // Toggle dietary preferences

    const toggleDiet = (
        key: keyof DietaryPreferences
    ) => {

        setDietary((previous) => ({
            ...previous,
            [key]: !previous[key],
        }));

    };

    // Clear filters

    const clearFilters = () => {

        setQuery("");
        setCategory("");
        setCookingTime(0);

        setDietary({
            ...DEFAULT_DIETARY_PREFERENCES,
        });

        setResults([]);
        setHasSearched(false);
        setErrorMessage("");
        setLastSearch(null);
        setHasMore(false);
        setNextOffset(0);

    };

    // Search recipes

    const handleSearch = async (append = false) => {

        if (formDisabled) return;

        if (append && (!lastSearch || !hasMore)) return;

        const criteria: RecipeFilters =
            append && lastSearch
                ? lastSearch
                : {
                    query,
                    category,
                    maxReadyTime: cookingTime,
                    dietary: { ...dietary },
                };

        const offset = append ? nextOffset : 0;

        Keyboard.dismiss();

        setIsLoading(true);
        setErrorMessage("");
        setHasSearched(true);

        if (!append) {

            setResults([]);
            setLastSearch(criteria);
            setHasMore(false);
            setNextOffset(0);

        }

        try {

            const response = await searchRecipes(
                criteria,
                offset
            );

            setResults((previous) => {

                const combined = append
                    ? [...previous, ...response.results]
                    : response.results;

                const seen = new Set<number>();

                return combined.filter((recipe) => {

                    if (recipe.id === null) return true;
                    if (seen.has(recipe.id)) return false;

                    seen.add(recipe.id);

                    return true;

                });

            });

            const next = offset + 18;

            setNextOffset(next);

            setHasMore(
                response.results.length > 0 &&
                next <= 900 &&
                (
                    response.upstreamTotalResults !== null
                        ? next < response.upstreamTotalResults
                        : response.results.length === 18
                )
            );

        } catch (error) {

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to retrieve recipes."
            );

        } finally {

            setIsLoading(false);

        }

    };

    // Find an existing saved recipe

const findSavedFavorite = (recipe: Recipe) => {

    if (
        recipe.id === null ||
        favoritesUserId !== user?.id
    ) {
        return undefined;
    }

    return favorites.find((favorite) =>

        favorite.itemType === "recipe" &&

        favorite.sourceProvider === "spoonacular" &&

        favorite.externalItemId === String(recipe.id)

    );

};


// Determine whether the favorite button is disabled

const isFavoriteDisabled = (recipe: Recipe) => {

    return (
        isAuthLoading ||
        favoritePending ||
        recipe.id === null ||
        (
            isAuthenticated &&
            (
                !favoritesReady ||
                favoritesUserId !== user?.id
            )
        )
    );

};


// Save or remove a recipe

const handleToggleFavorite = async (recipe: Recipe) => {

    if (favoriteLock.current || isAuthLoading) return;

    if (!isAuthenticated) {

        setSelectedRecipe(null);
        router.push("/sign-in");
        return;

    }

    if (
        isFavoriteDisabled(recipe) ||
        recipe.id === null
    ) return;

    const existing = findSavedFavorite(recipe);

    favoriteLock.current = true;
    setFavoritePending(true);

    try {

        if (existing) {

            await removeFavorite(existing.id);

            setFavorites((previous) =>
                previous.filter(
                    (favorite) => favorite.id !== existing.id
                )
            );

            showFavoriteToast(
                "removed",
                recipe.title || "Unnamed Recipe"
            );

        } else {

            const saved = await addFavorite({

                itemType: "recipe",

                itemSubtype: null,

                sourceProvider: "spoonacular",

                externalItemId: String(recipe.id),

                itemName: recipe.title || "Unnamed Recipe",

                imageUrl: recipe.image || null,

                address: null,

                latitude: null,

                longitude: null,

            });

            setFavorites((previous) => [
                ...previous.filter(
                    (favorite) => favorite.id !== saved.id
                ),
                saved,
            ]);

            showFavoriteToast(
                "added",
                recipe.title || "Unnamed Recipe"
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

        favoriteLock.current = false;
        setFavoritePending(false);

    }

};



    // Sort loaded recipes

    const sortedResults = [...results].sort((a, b) => {

        if (sortBy === "Name") {

            return (a.title ?? "").localeCompare(
                b.title ?? ""
            );

        }

        if (sortBy === "Cooking Time") {

            return (
                (a.readyInMinutes ?? Infinity) -
                (b.readyInMinutes ?? Infinity)
            );

        }

        return 0;

    });

    const changeSort = () => {

        setSortBy((previous) => {

            const index = sortOptions.indexOf(previous);

            return sortOptions[
                (index + 1) % sortOptions.length
            ];

        });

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
                        name="recipe"
                        size={28}
                        color="#70369C"
                    />

                    <Text style={shared.pageTitle}>
                        Healthy Recipes
                    </Text>

                </View>

                <Text style={shared.pageDescription}>
                    Discover nutritious and affordable recipes
                    for a healthier lifestyle.
                </Text>

                {/* Search filters */}

                <View style={shared.searchCard}>

                    <Text style={shared.sectionTitle}>
                        Recipe Category
                    </Text>

                    <View style={filters.filterRow}>

                        {RECIPE_CATEGORIES.map((item) => (

                            <Pressable
                                key={item.label}
                                disabled={formDisabled}
                                onPress={() =>
                                    setCategory(item.value)
                                }
                                style={[
                                    filters.filterButton,
                                    category === item.value &&
                                        filters.filterSelected,
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected:
                                        category === item.value,
                                }}
                            >

                                <Text style={[
                                    filters.filterText,
                                    category === item.value &&
                                        filters.filterTextSelected,
                                ]}>
                                    {item.label}
                                </Text>

                            </Pressable>

                        ))}

                    </View>

                    {/* Dietary preferences */}

                    <Text style={shared.sectionTitle}>
                        Dietary Preferences
                    </Text>

                    <View style={filters.filterRow}>

                        {dietaryOptions.map((option) => {

                            const selected =
                                dietary[option.key];

                            return (

                                <Pressable
                                    key={option.key}
                                    disabled={formDisabled}
                                    onPress={() =>
                                        toggleDiet(option.key)
                                    }
                                    style={[
                                        filters.filterButton,
                                        selected && {
                                            backgroundColor:
                                                option.color,
                                            borderColor:
                                                option.color,
                                        },
                                    ]}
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
                                        filters.filterText,
                                        selected &&
                                            filters.filterTextSelected,
                                    ]}>
                                        {option.label}
                                    </Text>

                                </Pressable>

                            );

                        })}

                    </View>

                    {/* Keyword search */}

                    <Text style={shared.sectionTitle}>
                        Search Recipes
                    </Text>

                    <TextInput
                        style={shared.input}
                        value={query}
                        onChangeText={setQuery}
                        editable={!formDisabled}
                        placeholder="Chicken, pasta, broccoli..."
                        placeholderTextColor="#777777"
                        returnKeyType="search"
                        onSubmitEditing={() => handleSearch()}
                        accessibilityLabel="Search recipes"
                    />

                    {/* Cooking time */}

                    <Text style={shared.sectionTitle}>
                        Cooking Time
                    </Text>

                    <View style={filters.filterRow}>

                        {COOKING_TIMES.map((time) => (

                            <Pressable
                                key={time}
                                disabled={formDisabled}
                                onPress={() =>
                                    setCookingTime(time)
                                }
                                style={[
                                    filters.filterButton,
                                    {
                                        flexBasis: "28%",
                                        flexGrow: 1,
                                    },
                                    cookingTime === time &&
                                        filters.filterSelected,
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected:
                                        cookingTime === time,
                                }}
                            >

                                <Text style={[
                                    filters.filterText,
                                    cookingTime === time &&
                                        filters.filterTextSelected,
                                ]}>
                                    {time === 0
                                        ? "Any Time"
                                        : `≤ ${time} min`}
                                </Text>

                            </Pressable>

                        ))}

                    </View>

                    {/* Search button */}

                    <Pressable
                        style={[
                            filters.searchButton,
                            formDisabled &&
                                filters.disabledButton,
                        ]}
                        disabled={formDisabled}
                        onPress={() => handleSearch()}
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
                                : "Search Recipes"}
                        </Text>

                    </Pressable>

                    {/* Clear filters */}

                    <Pressable
                        style={styles.clearButton}
                        onPress={clearFilters}
                        disabled={formDisabled}
                        accessibilityRole="button"
                    >

                        <Text style={styles.clearText}>
                            Clear Filters
                        </Text>

                    </Pressable>

                </View>

                {/* Error message */}

                {!!errorMessage && (

                    <Text style={shared.errorMessage}>
                        {errorMessage}
                    </Text>

                )}

                {/* Results header */}

                <View style={filters.resultsHeader}>

                    <Text style={filters.resultsTitle}>
                        Results ({results.length})
                    </Text>

                    <Pressable
                        style={filters.sortButton}
                        onPress={changeSort}
                        disabled={isLoading}
                        accessibilityRole="button"
                        accessibilityLabel={`Sort by ${sortBy}`}
                    >

                        <BBOIcon name="sort" size={16} />

                        <Text style={filters.sortText}>
                            {sortBy}
                        </Text>

                    </Pressable>

                </View>

                {/* Empty state */}

                {!isLoading &&
                    !errorMessage &&
                    results.length === 0 && (

                    <View style={shared.emptyCard}>

                        <BBOIcon
                            name="recipe"
                            size={42}
                            color="#70369C"
                        />

                        <Text style={shared.emptyText}>

                            {hasSearched
                                ? "No recipes found. Try changing your filters."
                                : "Select your preferences and search for delicious recipes."}

                        </Text>

                    </View>

                )}

                {/* Recipe cards */}

                {sortedResults.map((recipe, index) => (

                    <View
                        key={`${recipe.id}-${index}`}
                        style={shared.resultCard}
                    >

                        {/* Recipe photograph */}

                        {recipe.image ? (

                            <Image
                                source={{ uri: recipe.image }}
                                style={styles.recipeImage}
                                contentFit="cover"
                                accessibilityLabel={
                                    recipe.title ||
                                    "Recipe photograph"
                                }
                            />

                        ) : (

                            <View style={styles.imagePlaceholder}>

                                <BBOIcon
                                    name="recipe"
                                    size={44}
                                    color="#70369C"
                                />

                            </View>

                        )}

 
 <View style={shared.resultHeader}>

    <Text style={shared.resultName}>
        {recipe.title || "Unnamed Recipe"}
    </Text>

    <Pressable

        style={[
            shared.favoriteButton,
            isFavoriteDisabled(recipe) && {
                opacity: 0.5,
            },
        ]}

        disabled={isFavoriteDisabled(recipe)}

        onPress={() => handleToggleFavorite(recipe)}

        accessibilityRole="button"

        accessibilityLabel={
            findSavedFavorite(recipe)
                ? "Remove from favorites"
                : "Add to favorites"
        }

        accessibilityState={{
            selected: Boolean(findSavedFavorite(recipe)),
            disabled: isFavoriteDisabled(recipe),
        }}

    >

        <BBOIcon

            name={
                findSavedFavorite(recipe)
                    ? "heartFill"
                    : "heart"
            }

            size={24}

            color="#C64040"

        />

    </Pressable>

</View>


                        {/* Cooking time and servings */}

                        <View style={styles.metadataRow}>

                            <View style={styles.metadataItem}>

                                <BBOIcon
                                    name="clock"
                                    size={17}
                                />

                                <Text style={styles.metadataText}>
                                    {recipe.readyInMinutes !== null
                                        ? `${recipe.readyInMinutes} min`
                                        : "Time unavailable"}
                                </Text>

                            </View>

                            <View style={styles.metadataItem}>

                                <BBOIcon
                                    name="people"
                                    size={17}
                                />

                                <Text style={styles.metadataText}>
                                    {recipe.servings !== null
                                        ? `${recipe.servings} servings`
                                        : "Servings unavailable"}
                                </Text>

                            </View>

                        </View>

                        {/* Dietary tags */}

                        <View style={filters.dietaryTagRow}>

                            {dietaryOptions
                                .filter((option) =>
                                    matchesDiet(recipe, option.key)
                                )
                                .map((option) => (

                                    <View
                                        key={option.key}
                                        style={[
                                            filters.dietaryTag,
                                            {
                                                backgroundColor:
                                                    option.color,
                                            },
                                        ]}
                                    >

                                        <Text style={
                                            filters.dietaryTagText
                                        }>
                                            {option.label}
                                        </Text>

                                    </View>

                                ))}

                        </View>

                   {/* Nutrition information */}

<View style={styles.nutritionRow}>

    {[
        {
            label: "Calories",
            value: recipe.nutrition.calories,
            unit: "",
        },
        {
            label: "Protein",
            value: recipe.nutrition.protein,
            unit: "g",
        },
        {
            label: "Carbs",
            value: recipe.nutrition.carbs,
            unit: "g",
        },
        {
            label: "Fat",
            value: recipe.nutrition.fat,
            unit: "g",
        },

    ].map((item) => (

        <View
            key={item.label}
            style={styles.nutritionItem}
        >

            <Text style={styles.nutritionValue}>
                {formatNutrient(
                    item.value,
                    item.unit
                )}
            </Text>

            <Text style={styles.nutritionLabel}>
                {item.label}
            </Text>

        </View>

    ))}

</View>


{/* View Full Recipe */}

<Pressable
    style={shared.detailsButton}

    onPress={() => setSelectedRecipe(recipe)}

    accessibilityRole="button"

    accessibilityLabel={
        `View recipe for ${recipe.title || "recipe"}`
    }
>

    <BBOIcon
        name="recipe"
        size={18}
        color="#FFFFFF"
    />

    <Text style={shared.detailsButtonText}>
        View Full Recipe
    </Text>

</Pressable>

</View>

))}



                {/* Loading indicator */}

                {isLoading && (

                    <View style={filters.loadingContainer}>

                        <BBOLoader size="large" />

                        <Text style={shared.emptyText}>
                            Finding healthy recipes...
                        </Text>

                    </View>

                )}

                {/* Pagination */}

                {hasMore && !isLoading && (

                    <Pressable
                        style={styles.loadMore}
                        onPress={() => handleSearch(true)}
                        accessibilityRole="button"
                    >

                        <Text style={styles.loadMoreText}>
                            Load More Recipes
                        </Text>

                    </Pressable>

                )}
</ScrollView>



{/* Recipe Details Modal */}

{selectedRecipe && (

    <RecipeDetailsModal

        recipe={selectedRecipe}

        onClose={() => setSelectedRecipe(null)}

        isFavorite={
            Boolean(findSavedFavorite(selectedRecipe))
        }

        onToggleFavorite={() =>
            handleToggleFavorite(selectedRecipe)
        }

        favoriteDisabled={
            isFavoriteDisabled(selectedRecipe)
        }

        favoriteNotification={

            <FavoriteToast
                toast={toast}
                onClose={dismissToast}
            />

        }

    />

)}


{/* Favorite notification outside the modal */}

{!selectedRecipe && (

    <FavoriteToast
        toast={toast}
        onClose={dismissToast}
    />

)}



</SafeAreaView>

    );

}