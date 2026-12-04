import BBOLoader from "@/components/BBOLoader";
import BotanicalBackground from "@/components/BotanicalBackground";
import {
    View,
    Text,
    Pressable,
    ScrollView,
    Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";

import { useState } from "react";

import { useAuth } from "@/context/AuthContext";

import BBOIcon, {
    BBOIconName,
} from "@/components/BBOIcon";

import { styles } from "@/styles/profileStyles";

import MyProfileModal from "@/components/MyProfileModal";

import SecurityModal from "@/components/SecurityModal";

import NotificationPreferencesModal from "@/components/NotificationPreferencesModal";



// Account sections

type AccountSection =
    | "profile"
    | "preferences"
    | "security";


interface AccountCard {

    id: AccountSection;
    title: string;
    description: string;
    icon: BBOIconName;
    backgroundColor: string;
    accentColor: string;

}


const accountCards: AccountCard[] = [

    {
        id: "profile",
        title: "My Profile",
        description:
            "Personal information and dietary preferences.",
        icon: "profile",
        backgroundColor: "#DDF5DF",
        accentColor: "#315A29",
    },

    {
        id: "preferences",
        title: "Preferences",
        description:
            "Manage your notification preferences.",
        icon: "preferences",
        backgroundColor: "#FFE1CC",
        accentColor: "#984A15",
    },

    {
        id: "security",
        title: "Security",
        description:
            "Change your password and manage account access.",
        icon: "security",
        backgroundColor: "#EEDBF5",
        accentColor: "#70369C",
    },

];


export default function ProfileScreen() {

    const router = useRouter();

    const {
        user,
        isAuthenticated,
        isLoading,
        signOut,
    } = useAuth();


    const [selectedSection, setSelectedSection] =
        useState<AccountSection | null>(null);


    // Sign out

    const handleSignOut = () => {

        Alert.alert(
            "Sign Out",
            "Are you sure you want to sign out?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Sign Out",
                    style: "destructive",
                    onPress: async () => {

                        try {

                            await signOut();

                            setSelectedSection(null);

                        } catch {

                            Alert.alert(
                                "Error",
                                "Unable to sign out. Please try again."
                            );

                        }

                    },
                },
            ]
        );

    };


// Open account section

const handleOpenSection = (
    section: AccountSection
) => {

    setSelectedSection(section);

};




    // Loading state

    if (isLoading) {

        return (

            <SafeAreaView style={styles.loadingContainer}>

                <BBOLoader size="large" />

                <Text>Checking your session...</Text>

            </SafeAreaView>

        );

    }


    return (

        <SafeAreaView
            style={styles.container}
            edges={["top", "left", "right"]}
        >

            <BotanicalBackground variant="subtle" />

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* Page header */}

                <View style={styles.pageTitleRow}>

                    <BBOIcon
                        name="profile"
                        size={30}
                    />

                    <Text style={styles.pageTitle}>
                        My Account
                    </Text>

                </View>

                <Text style={styles.pageDescription}>

                    Manage your personal information,
                    preferences, and account security.

                </Text>


                {isAuthenticated && user ? (

                    <>

                        {/* Welcome card */}

                        <View style={styles.welcomeCard}>

                            <Text style={styles.welcomeTitle}>
                                Welcome back, {user.firstName}!
                            </Text>

                            <Text style={styles.welcomeDescription}>
                                Personalize your Better Bite
                                Orlando experience.
                            </Text>

                            <View style={styles.locationRow}>

                                <BBOIcon
                                    name="location"
                                    size={18}
                                />

                                <Text style={styles.locationText}>
                                    ZIP Code: {user.zipcode}
                                </Text>

                            </View>

                        </View>


                        {/* Account management cards */}

                        {accountCards.map((card) => (

                            <Pressable

                                key={card.id}

                                accessibilityRole="button"

                                onPress={() =>
                                    handleOpenSection(card.id)
                                }

                                style={({ pressed }) => [

                                    styles.accountCard,

                                    {
                                        backgroundColor:
                                            card.backgroundColor,

                                        borderLeftColor:
                                            card.accentColor,

                                        opacity: pressed ? 0.8 : 1,
                                    },

                                ]}

                            >

                                <View style={styles.cardIconContainer}>

                                    <BBOIcon
                                        name={card.icon}
                                        size={30}
                                        color={card.accentColor}
                                    />

                                </View>

                                <View style={styles.cardContent}>

                                    <Text style={[
                                        styles.cardTitle,
                                        {
                                            color: card.accentColor,
                                        },
                                    ]}>

                                        {card.title}

                                    </Text>

                                    <Text style={styles.cardDescription}>
                                        {card.description}
                                    </Text>

                                </View>

                                <BBOIcon
                                    name="chevronRight"
                                    size={18}
                                    color={card.accentColor}
                                />

                            </Pressable>

                        ))}

                    </>

                ) : (

                    // Guest account

                    <View style={styles.welcomeCard}>

                        <Text style={styles.welcomeTitle}>
                            Welcome to Better Bite!
                        </Text>

                        <Text style={styles.welcomeDescription}>

                            Sign in to manage your profile,
                            save your favorite places, and
                            personalize your experience.

                        </Text>

                        <Pressable
                            style={styles.primaryButton}
                            onPress={() => router.push("/sign-in")}
                        >

                            <Text style={styles.primaryButtonText}>
                                Sign In
                            </Text>

                        </Pressable>

                        <Pressable
                            onPress={() => router.push("/sign-up")}
                        >

                            <Text style={styles.registerLink}>
                                Don't have an account? Sign Up
                            </Text>

                        </Pressable>

                    </View>

                )}

            </ScrollView>

                {/* My Profile Modal */}

                {selectedSection === "profile" && user && (

                    <MyProfileModal
                        key={user.id}
                        user={user}
                        onClose={() => setSelectedSection(null)}
                    />

                )}


                {/* Notification Preferences Modal */}

                {selectedSection === "preferences" && user && (

                    <NotificationPreferencesModal

                        key={user.id}

                        user={user}

                        onClose={() => setSelectedSection(null)}

                    />

                )}


                {/* Security Modal */}

                {selectedSection === "security" && user && (

                    <SecurityModal

                        key={user.id}

                        onClose={() => setSelectedSection(null)}

                        onSignOut={handleSignOut}

                    />

                )}






        </SafeAreaView>

    );

}