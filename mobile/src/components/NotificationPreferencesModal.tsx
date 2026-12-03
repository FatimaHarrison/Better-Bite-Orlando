import {
    View,
    Text,
    Pressable,
    Switch,
    Alert,
    ActivityIndicator,
} from "react-native";

import { useEffect, useState } from "react";

import AccountModal from "@/components/AccountModal";
import BBOIcon from "@/components/BBOIcon";

import { useAuth } from "@/context/AuthContext";

import {
    getCurrentUser,
    saveNotificationPreferences,
} from "@/services/authService";

import type {
    User,
    NotificationPreferences,
} from "@/services/authService";

import {
    DEFAULT_NOTIFICATION_PREFERENCES,
    NOTIFICATION_OPTIONS,
} from "@/constants/accountConfig";

import { styles } from "@/styles/accountModalStyles";


interface NotificationPreferencesModalProps {

    user: User;
    onClose: () => void;

}


export default function NotificationPreferencesModal({

    user,
    onClose,

}: NotificationPreferencesModalProps) {

    const { updateUser } = useAuth();


    // Notification state

    const [preferences, setPreferences] =
        useState<NotificationPreferences>({
            ...DEFAULT_NOTIFICATION_PREFERENCES,
            ...user.notificationPreferences,
        });


    // Loading and saving states

    const [isLoading, setIsLoading] = useState(true);

    const [isSaving, setIsSaving] = useState(false);

    const [canSave, setCanSave] = useState(false);

    const [loadError, setLoadError] = useState(false);


    // Load saved notification preferences

    useEffect(() => {

        let active = true;

        const loadPreferences = async () => {

            try {

                const profile = await getCurrentUser();

                if (!active) return;

                if (profile.id !== user.id) {

                    setLoadError(true);
                    return;

                }

                setPreferences({

                    ...DEFAULT_NOTIFICATION_PREFERENCES,
                    ...profile.notificationPreferences,

                });

                // Enable saving when the updated
                // account API is available.

                setCanSave(
                    profile.notificationPreferences !== undefined
                );

            } catch {

                if (active) {

                    setCanSave(false);
                    setLoadError(true);

                }

            } finally {

                if (active) {
                    setIsLoading(false);
                }

            }

        };

        void loadPreferences();

        return () => {
            active = false;
        };

    }, [user.id]);


    // Update a notification switch

    const togglePreference = (

        key: keyof NotificationPreferences,
        value: boolean

    ) => {

        setPreferences((previous) => ({

            ...previous,

            [key]: value,

        }));

    };


    // Save notification preferences

    const handleSave = async () => {

        if (!canSave || isSaving) return;

        setIsSaving(true);

        try {

            const result =
                await saveNotificationPreferences(
                    preferences
                );

            // Update global user information

            updateUser({

                ...user,

                notificationPreferences: preferences,

            });

            onClose();

            Alert.alert(

                "Preferences Updated",

                result.message ||
                "Your notification preferences have been saved."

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

            title="Notification Preferences"

            description="Save your notification preferences for future updates."

            icon="preferences"

            accentColor="#984A15"

            backgroundColor="#FFE1CC"

            onClose={onClose}

            busy={isSaving}

        >

            {isLoading ? (

                <ActivityIndicator
                    size="large"
                    color="#984A15"
                />

            ) : (

                <>

                    {/* Notification settings */}

                    {NOTIFICATION_OPTIONS.map((option) => (

                        <View

                            key={option.key}

                            style={styles.notificationRow}

                        >

                            {/* Notification icon */}

                            <View
                                style={
                                    styles.notificationIconContainer
                                }
                            >

                                <BBOIcon

                                    name={option.icon}

                                    size={23}

                                    color="#984A15"

                                />

                            </View>


                            {/* Notification information */}

                            <View
                                style={styles.notificationContent}
                            >

                                <Text
                                    style={styles.notificationTitle}
                                >

                                    {option.title}

                                </Text>

                                <Text
                                    style={
                                        styles.notificationDescription
                                    }
                                >

                                    {option.description}

                                </Text>

                            </View>


                            {/* Notification switch */}

                            <Switch

                                style={styles.notificationSwitch}

                                value={preferences[option.key]}

                                onValueChange={(value) =>

                                    togglePreference(
                                        option.key,
                                        value
                                    )

                                }

                                trackColor={{
                                    false: "#D5D5D5",
                                    true: "#A5C2A2",
                                }}

                                thumbColor={

                                    preferences[option.key]
                                        ? "#3D622C"
                                        : "#F4F4F4"

                                }

                                disabled={isSaving}

                                accessibilityLabel={option.title}

                            />

                        </View>

                    ))}


                    {/* Backend integration notice */}

                    {!canSave && (

                        <Text style={styles.previewNote}>

                            {loadError
                                ? "Unable to load saved preferences. Close and reopen this section to try again."
                                : "Preview mode. Saving notification preferences requires the updated backend."}

                        </Text>

                    )}


                    {/* Save Preferences button */}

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

                                : "Save Preferences"}

                        </Text>

                    </Pressable>

                </>

            )}

        </AccountModal>

    );

}