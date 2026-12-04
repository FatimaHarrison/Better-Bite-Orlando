import { View, Text, Image, ScrollView, Pressable, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import type { ImageSourcePropType } from "react-native";
import BotanicalBackground from "@/components/BotanicalBackground";
import BBOIcon from "@/components/BBOIcon";
import type { BBOIconName } from "@/components/BBOIcon";
import BBOLoader from "@/components/BBOLoader";
import { useAuth } from "@/context/AuthContext";
import { styles } from "@/styles/homeStyles";

interface DiscoveryCard {
    title: string;
    description: string;
    action: string;
    icon: BBOIconName;
    route: "/find-groceries" | "/healthy-restaurants" | "/recipe";
    background: string;
    iconBackground: string;
    accent: string;
    artwork: ImageSourcePropType;
    fade: ImageSourcePropType;
}

// The three food illustrations are copied from the shared web frontend.
const categories: DiscoveryCard[] = [
    {
        title: "Find Groceries",
        description: "Grocery stores, farmers’ markets and food pantries.",
        action: "Explore Groceries",
        icon: "cart",
        route: "/find-groceries",
        background: "#D9F4DF",
        iconBackground: "#B6E3BE",
        accent: "#315A29",
        artwork: require("../../../../assets/images/home-groceries.png"),
        fade: require("../../../../assets/images/home-groceries-fade.png"),
    },
    {
        title: "Healthy Restaurants",
        description: "Find nutritious meals at local restaurants.",
        action: "Browse Restaurants",
        icon: "restaurant",
        route: "/healthy-restaurants",
        background: "#FFDDC7",
        iconBackground: "#FFC18E",
        accent: "#A64500",
        artwork: require("../../../../assets/images/home-restaurants.png"),
        fade: require("../../../../assets/images/home-restaurants-fade.png"),
    },
    {
        title: "Healthy Recipes",
        description: "Easy, healthy meals to cook at home.",
        action: "Browse Recipes",
        icon: "recipe",
        route: "/recipe",
        background: "#E8D1ED",
        iconBackground: "#D6B4E1",
        accent: "#70369C",
        artwork: require("../../../../assets/images/home-recipes.png"),
        fade: require("../../../../assets/images/home-recipes-fade.png"),
    },
];

export default function HomeScreen() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading } = useAuth();
    const { width, fontScale } = useWindowDimensions();
    const stackedCards = width < 345 || fontScale > 1.25;
    const compactHeader = width < 340 || fontScale > 1.25;
    const firstName = user?.firstName?.trim();
    const savedZip = isAuthenticated && /^\d{5}$/.test(user?.zipcode ?? "") ? user?.zipcode : undefined;
    const greeting = isLoading ? "Welcome!" : isAuthenticated
        ? (firstName ? `Welcome back, ${firstName}!` : "Welcome back!")
        : "Welcome to Better Bite!";

    return (
        <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
            <StatusBar style="dark" />
            <BotanicalBackground variant="subtle" />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={[styles.header, compactHeader && styles.headerCompact]}>
                    <Image
                        source={require("../../../../assets/images/home-navbar-logo.png")}
                        style={styles.brandLogo}
                        resizeMode="contain"
                        accessibilityLabel="Better Bite Orlando"
                    />
                    <Pressable
                        disabled={isLoading}
                        onPress={() => isAuthenticated ? router.push("/profile") : router.push("/find-groceries")}
                        style={({ pressed }) => [styles.locationBadge, pressed && styles.pressed]}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: isLoading }}
                        accessibilityLabel={isLoading ? "Loading account" : savedZip ? `Saved ZIP code ${savedZip}. Edit in My Account.` : isAuthenticated ? "Set your saved ZIP in My Account" : "Enter a search ZIP in Find Groceries"}
                    >
                        <BBOIcon name="location" size={19} />
                        <Text style={styles.locationText}>{isLoading ? "ZIP" : savedZip ? `ZIP ${savedZip}` : isAuthenticated ? "Set ZIP" : "Search ZIP"}</Text>
                        <BBOIcon name="chevronRight" size={13} />
                    </Pressable>
                </View>

                <View style={styles.hero}>
                    <Text style={styles.heroKicker}>BETTER FOOD. A HEALTHIER ORLANDO.</Text>
                    <Text accessibilityRole="header" style={styles.heroTitle}>{greeting}</Text>
                    <Text style={styles.heroDescription}>Discover healthier food options in one place.</Text>
                    {isLoading && <BBOLoader size="small" />}
                </View>

                <View style={styles.discoverySection}>
                    <View style={styles.discoveryBackdrop} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                        <Image source={require("../../../../assets/images/home-skyline-background.jpg")} style={styles.skylineBackground} resizeMode="cover" accessible={false} />
                        <View style={styles.skylineTint} />
                    </View>
                    <Text accessibilityRole="header" style={styles.sectionTitle}>What are you looking for?</Text>
                    <View style={styles.cardsRow}>
                        {categories.map(category => (
                            <Pressable
                                key={category.route}
                                onPress={() => router.push(category.route)}
                                accessibilityRole="button"
                                accessibilityLabel={category.title}
                                accessibilityHint={category.description}
                                style={({ pressed }) => [styles.card, { backgroundColor: category.background }, pressed && styles.pressed]}
                            >
                                <View style={[styles.cardContent, stackedCards && styles.cardContentStacked]}>
                                    <View style={styles.cardHeading}>
                                        <View style={[styles.cardIconContainer, { backgroundColor: category.iconBackground }]}>
                                            <BBOIcon name={category.icon} size={22} color={category.accent} />
                                        </View>
                                        <Text style={styles.cardTitle}>{category.title}</Text>
                                    </View>
                                    <Text style={styles.cardDescription}>{category.description}</Text>
                                    <View style={[styles.cardAction, { backgroundColor: category.accent }]}>
                                        <Text style={styles.cardActionText}>{category.action}</Text>
                                        <BBOIcon name="chevronRight" size={13} color="#FFFFFF" />
                                    </View>
                                </View>
                                <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={stackedCards ? styles.cardArtStacked : styles.cardArt}>
                                    <Image source={category.artwork} style={styles.cardArtImage} resizeMode="cover" accessible={false} />
                                    {!stackedCards && <Image source={category.fade} style={styles.artFade} resizeMode="stretch" accessible={false} />}
                                </View>
                            </Pressable>
                        ))}
                    </View>
                </View>

                <Pressable style={({ pressed }) => [styles.quickStartCard, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Getting started: mobile user guide"
                    onPress={() => router.push({ pathname: "/resource/[page]", params: { page: "getting-started" } })}>
                    <View style={styles.quickStartIconContainer}><BBOIcon name="compass" size={25} /></View>
                    <View style={styles.quickStartContent}>
                        <Text style={styles.quickStartTitle}>New here?</Text>
                        <Text style={styles.quickStartDescription}>Learn how to explore, filter and save food options.</Text>
                    </View>
                    <BBOIcon name="chevronRight" size={18} />
                </Pressable>

                {!isLoading && !isAuthenticated && (
                    <View style={styles.guestActions}>
                        <Text style={styles.guestText}>Create an account or sign in to save favorites and preferences.</Text>
                        <View style={styles.guestButtons}>
                            <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={() => router.push("/sign-in")} accessibilityRole="button">
                                <Text style={styles.primaryButtonText}>Sign In</Text>
                            </Pressable>
                            <Pressable style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]} onPress={() => router.push("/sign-up")} accessibilityRole="button">
                                <Text style={styles.secondaryButtonText}>Create Account</Text>
                            </Pressable>
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
