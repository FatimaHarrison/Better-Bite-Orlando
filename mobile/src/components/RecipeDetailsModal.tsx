import { useState } from "react";

import {
    Modal,
    View,
    Text,
    Pressable,
    ScrollView,
} from "react-native";

import { Image } from "expo-image";

import { SafeAreaView } from "react-native-safe-area-context";

import BBOIcon from "@/components/BBOIcon";

import type { Recipe } from "@/services/recipesService";

import { styles } from "@/styles/recipeDetailsStyles";

import { styles as recipeStyles } from "@/styles/recipesStyles";


const tabs = [
    "Ingredients",
    "Instructions",
    "Nutrition",
] as const;

type DetailTab = typeof tabs[number];


interface RecipeDetailsModalProps {
    recipe: Recipe;
    onClose: () => void;
    isFavorite?: boolean;
    onToggleFavorite?: () => void;
    favoriteDisabled?: boolean;
    favoriteNotification?: React.ReactNode;
}


export default function RecipeDetailsModal({
    recipe,
    onClose,
    isFavorite = false,
    onToggleFavorite,
    favoriteDisabled = false,
    favoriteNotification,

}: RecipeDetailsModalProps) {

    const originalServings =
        typeof recipe.servings === "number" &&
        recipe.servings > 0
            ? recipe.servings
            : null;

    const [servings, setServings] = useState(
        originalServings ?? 1
    );

    const [activeTab, setActiveTab] =
        useState<DetailTab>("Ingredients");

    const multiplier = originalServings
        ? servings / originalServings
        : 1;


    // Adjust ingredient quantity

    const formatIngredient = (
        ingredient: NonNullable<Recipe["ingredients"]>[number]
    ) => {

        if (
            servings === originalServings &&
            ingredient.original
        ) {
            return ingredient.original;
        }

        if (
            typeof ingredient.amount !== "number" ||
            !originalServings
        ) {
            return ingredient.original ||
                ingredient.name ||
                "Unknown ingredient";
        }

        const amount = Number(
            (ingredient.amount * multiplier).toFixed(2)
        );

        return [
            amount,
            ingredient.unit,
            ingredient.name,
        ].filter((part) =>
            part !== null && part !== ""
        ).join(" ");

    };


    const nutrients = [

        {
            label: "Calories",
            value: recipe.nutrition.calories,
            unit: "kcal",
        },
        {
            label: "Protein",
            value: recipe.nutrition.protein,
            unit: "g",
        },
        {
            label: "Carbohydrates",
            value: recipe.nutrition.carbs,
            unit: "g",
        },
        {
            label: "Total Fat",
            value: recipe.nutrition.fat,
            unit: "g",
        },
        {
            label: "Saturated Fat",
            value: recipe.nutrition.saturatedFat,
            unit: "g",
        },
        {
            label: "Sugar",
            value: recipe.nutrition.sugar,
            unit: "g",
        },

    ];


    return (

        <Modal
            visible
            animationType="slide"
            onRequestClose={onClose}
        >

            <SafeAreaView style={styles.container}>

                {/* Fixed header */}

                <View style={styles.header}>

                    <Text style={styles.headerTitle}>
                        Recipe Details
                    </Text>

                    <Pressable
                        style={styles.closeButton}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close recipe details"
                    >

                        <BBOIcon
                            name="close"
                            size={24}
                        />

                    </Pressable>

                </View>


                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >

                    {/* Recipe photograph */}

                    {recipe.image ? (

                        <Image
                            source={{ uri: recipe.image }}
                            style={styles.heroImage}
                            contentFit="cover"
                            accessibilityLabel={
                                recipe.title || "Recipe photograph"
                            }
                        />

                    ) : (

                        <View style={recipeStyles.imagePlaceholder}>

                            <BBOIcon
                                name="recipe"
                                size={44}
                                color="#70369C"
                            />

                        </View>

                    )}



{/* Recipe title and favorite heart */}

<View style={styles.titleRow}>

    <Text style={[
        styles.title,
        { flex: 1, minWidth: 0 },
    ]}>

        {recipe.title || "Unnamed Recipe"}

    </Text>

    {onToggleFavorite && (

        <Pressable

            style={[
                styles.favoriteButton,
                favoriteDisabled && styles.disabled,
            ]}

            disabled={favoriteDisabled}

            onPress={onToggleFavorite}

            accessibilityRole="button"

            accessibilityLabel={
                isFavorite
                    ? "Remove from favorites"
                    : "Add to favorites"
            }

            accessibilityState={{
                selected: isFavorite,
                disabled: favoriteDisabled,
            }}

        >

            <BBOIcon
                name={isFavorite ? "heartFill" : "heart"}
                size={26}
                color="#C64040"
            />

        </Pressable>

    )}

</View>



                    {/* Recipe metadata */}

                    <View style={recipeStyles.metadataRow}>

                        <View style={recipeStyles.metadataItem}>

                            <BBOIcon name="clock" size={18} />

                            <Text style={recipeStyles.metadataText}>
                                {recipe.readyInMinutes !== null
                                    ? `${recipe.readyInMinutes} min`
                                    : "Time unavailable"}
                            </Text>

                        </View>

                        <View style={recipeStyles.metadataItem}>

                            <BBOIcon name="people" size={18} />

                            <Text style={recipeStyles.metadataText}>
                                {originalServings
                                    ? `${originalServings} original servings`
                                    : "Servings unavailable"}
                            </Text>

                        </View>

                    </View>


                    {/* Adjustable servings */}

                    {originalServings !== null && (

                        <View style={styles.servingsCard}>

                            <View>

                                <Text style={styles.sectionTitle}>
                                    Servings
                                </Text>

                                <Text style={styles.secondaryText}>
                                    Adjust ingredient quantities
                                </Text>

                            </View>

                            <View style={styles.servingsControls}>

                                <Pressable
                                    style={[
                                        styles.servingButton,
                                        servings <= 1 &&
                                            styles.disabled,
                                    ]}
                                    disabled={servings <= 1}
                                    onPress={() =>
                                        setServings((value) =>
                                            Math.max(1, value - 1)
                                        )
                                    }
                                    accessibilityRole="button"
                                    accessibilityLabel="Decrease servings"
                                >

                                    <Text style={styles.servingButtonText}>
                                        −
                                    </Text>

                                </Pressable>

                                <Text style={styles.servingValue}>
                                    {servings}
                                </Text>

                                <Pressable
                                    style={[
                                        styles.servingButton,
                                        servings >= 100 &&
                                            styles.disabled,
                                    ]}
                                    disabled={servings >= 100}
                                    onPress={() =>
                                        setServings((value) =>
                                            Math.min(100, value + 1)
                                        )
                                    }
                                    accessibilityRole="button"
                                    accessibilityLabel="Increase servings"
                                >

                                    <Text style={styles.servingButtonText}>
                                        +
                                    </Text>

                                </Pressable>

                            </View>

                        </View>

                    )}


                    {/* Detail tabs */}

                    <View style={styles.tabRow}>

                        {tabs.map((tab) => (

                            <Pressable
                                key={tab}
                                style={[
                                    styles.tab,
                                    activeTab === tab &&
                                        styles.activeTab,
                                ]}
                                onPress={() => setActiveTab(tab)}
                                accessibilityRole="tab"
                                accessibilityState={{
                                    selected: activeTab === tab,
                                }}
                            >

                                <Text style={[
                                    styles.tabText,
                                    activeTab === tab &&
                                        styles.activeTabText,
                                ]}>
                                    {tab}
                                </Text>

                            </Pressable>

                        ))}

                    </View>


                    {/* Ingredients */}

                    {activeTab === "Ingredients" && (

                        <View style={styles.detailCard}>

                            <Text style={styles.sectionTitle}>
                                Ingredients
                            </Text>

                            {!!recipe.ingredients?.length ? (

                                recipe.ingredients.map(
                                    (ingredient, index) => (

                                        <View
                                            key={`${ingredient.id}-${index}`}
                                            style={styles.ingredientRow}
                                        >

                                            <BBOIcon
                                                name="basket"
                                                size={18}
                                                color="#70369C"
                                            />

                                            <Text style={styles.bodyText}>
                                                {formatIngredient(ingredient)}
                                            </Text>

                                        </View>

                                    )
                                )

                            ) : (

                                <Text style={styles.secondaryText}>
                                    Ingredient information is unavailable.
                                </Text>

                            )}

                        </View>

                    )}


                    {/* Cooking instructions */}

                    {activeTab === "Instructions" && (

                        <View style={styles.detailCard}>

                            <Text style={styles.sectionTitle}>
                                Cooking Instructions
                            </Text>

                            {recipe.instructions.length > 0 ? (

                                recipe.instructions.map((step, index) => (

                                    <View
                                        key={`${step.number}-${index}`}
                                        style={styles.instructionRow}
                                    >

                                        <View style={styles.stepNumber}>

                                            <Text style={styles.stepText}>
                                                {step.number}
                                            </Text>

                                        </View>

                                        <Text style={styles.bodyText}>
                                            {step.step}
                                        </Text>

                                    </View>

                                ))

                            ) : (

                                <Text style={styles.secondaryText}>
                                    Cooking instructions are unavailable.
                                </Text>

                            )}

                        </View>

                    )}


                    {/* Nutrition information */}

                    {activeTab === "Nutrition" && (

                        <View style={styles.detailCard}>

                            <Text style={styles.sectionTitle}>
                                Nutrition Information
                            </Text>

                            <Text style={styles.secondaryText}>
                                Estimated nutrition per serving.
                            </Text>

                            {nutrients.map((nutrient) => (

                                <View
                                    key={nutrient.label}
                                    style={styles.nutrientRow}
                                >

                                    <Text style={styles.nutrientLabel}>
                                        {nutrient.label}
                                    </Text>

                                    <Text style={styles.nutrientValue}>

                                        {typeof nutrient.value === "number"
                                            ? `${Number(nutrient.value.toFixed(1))} ${nutrient.unit}`
                                            : "N/A"}

                                    </Text>

                                </View>

                            ))}

                        </View>

                    )}


                    {/* Recipe source */}

                    {recipe.source && (

                        <Text style={styles.source}>
                            Source: {recipe.source}
                        </Text>

                    )}

                    <Text style={styles.disclaimer}>
                        Ingredient quantities and nutrition are
                        estimates. Verify ingredients for allergies
                        and adjust cooking times when necessary.
                    </Text>

                </ScrollView>

{favoriteNotification}
            </SafeAreaView>

        </Modal>

    );

}