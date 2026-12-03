import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    ActivityIndicator,
} from "react-native";

import { useEffect, useState } from "react";

import AccountModal from "@/components/AccountModal";
import BBOIcon from "@/components/BBOIcon";

import { useAuth } from "@/context/AuthContext";

import {
    getCurrentUser,
    updateProfile,
} from "@/services/authService";

import type {
    User,
    DietaryPreferences,
} from "@/services/authService";

import {
    DEFAULT_DIETARY_PREFERENCES,
    DIETARY_GROUPS,
} from "@/constants/accountConfig";

import { styles } from "@/styles/accountModalStyles";

interface MyProfileModalProps {
    user: User;
    onClose: () => void;
}

export default function MyProfileModal({

    user,
    onClose,

}: MyProfileModalProps) {

    const { updateUser } = useAuth();

    const [firstName, setFirstName] =
        useState(user.firstName);

    const [lastName, setLastName] =
        useState(user.lastName);

    const [zipcode, setZipcode] =
        useState(String(user.zipcode ?? "").slice(0, 5));

    const [dietaryPreferences, setDietaryPreferences] =
        useState<DietaryPreferences>({
            ...DEFAULT_DIETARY_PREFERENCES,
            ...user.dietaryPreferences,
        });

    const [isLoading, setIsLoading] = useState(true);

    const [isSaving, setIsSaving] = useState(false);

    const [canSave, setCanSave] = useState(false);

    // Retrieve the latest account information

    useEffect(() => {

        let active = true;

        const loadProfile = async () => {

            try {

                const profile = await getCurrentUser();

                if (!active) return;

                if (profile.id !== user.id) return;

                setFirstName(profile.firstName);
                setLastName(profile.lastName);

                setZipcode(
                    String(profile.zipcode ?? "").slice(0, 5)
                );

                setDietaryPreferences({
                    ...DEFAULT_DIETARY_PREFERENCES,
                    ...profile.dietaryPreferences,
                });

                // Enable saving when the newer
                // account API is available.

                setCanSave(
                    profile.dietaryPreferences !== undefined
                );

            } catch {

                if (active) setCanSave(false);

            } finally {

                if (active) setIsLoading(false);

            }

        };

        void loadProfile();

        return () => {
            active = false;
        };

    }, [user.id]);

    // Toggle a dietary preference

    const togglePreference = (
        key: keyof DietaryPreferences
    ) => {

        setDietaryPreferences((previous) => ({

            ...previous,

            [key]: !previous[key],

        }));

    };

    // Save personal information

    const handleSave = async () => {

        if (!canSave || isSaving) return;

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            firstName.trim().length > 50 ||
            lastName.trim().length > 50
        ) {

            Alert.alert(
                "Invalid Information",
                "Please enter valid first and last names."
            );

            return;

        }

        if (!/^\d{5}$/.test(zipcode)) {

            Alert.alert(
                "Invalid ZIP Code",
                "Please enter a valid 5-digit ZIP code."
            );

            return;

        }

        setIsSaving(true);

        try {

            const updatedUser = await updateProfile({

                firstName: firstName.trim(),

                lastName: lastName.trim(),

                zipcode,

                dietaryPreferences,

            });

            updateUser({
                ...updatedUser,
                dietaryPreferences,
            });

            onClose();

            Alert.alert(
                "Profile Updated",
                "Your changes have been saved."
            );

        } catch (error) {

            Alert.alert(
                "Unable to Save",
                error instanceof Error
                    ? error.message
                    : "Please try again later."
            );

        } finally {

            setIsSaving(false);

        }

    };

    return (

        <AccountModal
            title="My Profile"
            description="Keep your personal information up to date."
            icon="profile"
            accentColor="#315A29"
            backgroundColor="#DDF5DF"
            onClose={onClose}
            busy={isSaving}
        >

            {isLoading ? (

                <ActivityIndicator
                    size="large"
                    color="#3D622C"
                />

            ) : (

                <>

                    {/* First and last name */}

                    <View style={styles.nameRow}>

                        <View style={[
                            styles.field,
                            styles.halfField,
                        ]}>

                            <Text style={styles.label}>
                                First Name
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={firstName}
                                onChangeText={setFirstName}
                                maxLength={50}
                                autoCapitalize="words"
                                accessibilityLabel="First name"
                                editable={!isSaving}
                            />

                        </View>

                        <View style={[
                            styles.field,
                            styles.halfField,
                        ]}>

                            <Text style={styles.label}>
                                Last Name
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={lastName}
                                onChangeText={setLastName}
                                maxLength={50}
                                autoCapitalize="words"
                                accessibilityLabel="Last name"
                                editable={!isSaving}
                            />

                        </View>

                    </View>

                    {/* Email address */}

                    <View style={styles.field}>

                        <Text style={styles.label}>
                            Email Address
                        </Text>

                        <TextInput
                            style={[
                                styles.input,
                                styles.readOnlyInput,
                            ]}
                            value={user.email}
                            editable={false}
                            accessibilityLabel="Email address, read only"
                        />

                        <Text style={styles.fieldNote}>
                            Your registered email address.
                        </Text>

                    </View>

                    {/* ZIP Code */}

                    <View style={styles.field}>

                        <Text style={styles.label}>
                            ZIP Code
                        </Text>

                        <TextInput
                            style={styles.input}
                            value={zipcode}
                            onChangeText={(value) =>
                                setZipcode(
                                    value.replace(/\D/g, "")
                                        .slice(0, 5)
                                )
                            }
                            keyboardType="number-pad"
                            maxLength={5}
                            placeholder="Enter ZIP code"
                            accessibilityLabel="ZIP code"
                            editable={!isSaving}
                        />

                    </View>

                    {/* Dietary preferences */}

                    <Text style={styles.sectionTitle}>
                        Dietary Preferences
                    </Text>

                    {DIETARY_GROUPS.map((group) => (

                        <View key={group.title}>

                            <Text style={styles.groupTitle}>
                                {group.title}
                            </Text>

                            <View style={styles.chipRow}>

                                {group.options.map((option) => {

                                    const selected =
                                        dietaryPreferences[
                                            option.key
                                        ];

                                    return (

                                        <Pressable
                                            key={option.key}

                                                style={[
                                                    styles.chip,

                                                    selected && {
                                                        backgroundColor: option.color,
                                                        borderColor: option.color,
                                                    },
                                                ]}

                                            onPress={() =>
                                                togglePreference(
                                                    option.key
                                                )
                                            }

                                            disabled={isSaving}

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
                                                styles.chipText,

                                                selected &&
                                                    styles.chipTextSelected,
                                            ]}>

                                                {option.label}

                                            </Text>

                                        </Pressable>

                                    );

                                })}

                            </View>

                        </View>

                    ))}

                    {/* Backend integration notice */}

                    {!canSave && (

                        <Text style={styles.previewNote}>
                            Preview mode. Saving account changes
                            requires the updated backend.
                        </Text>

                    )}

                    {/* Save changes */}

                    <Pressable
                        style={[
                            styles.saveButton,

                            (!canSave || isSaving) &&
                                styles.disabledButton,
                        ]}

                        onPress={handleSave}

                        disabled={!canSave || isSaving}

                        accessibilityRole="button"
                    >

                        <Text style={styles.saveButtonText}>

                            {isSaving
                                ? "Saving..."
                                : "Save Changes"}

                        </Text>

                    </Pressable>

                </>

            )}

        </AccountModal>

    );

}