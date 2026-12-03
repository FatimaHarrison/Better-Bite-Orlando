import {
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
} from "react-native";

import { useState } from "react";

import AccountModal from "@/components/AccountModal";
import BBOIcon from "@/components/BBOIcon";

import { changePassword } from "@/services/authService";

import {
    PASSWORD_UPDATE_ENABLED,
} from "@/constants/accountConfig";

import { styles } from "@/styles/accountModalStyles";


// Reusable password field

interface PasswordFieldProps {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    editable?: boolean;
    autoComplete: "current-password" | "new-password";
}


function PasswordField({

    label,
    value,
    onChangeText,
    editable = true,
    autoComplete,

}: PasswordFieldProps) {

    const [visible, setVisible] = useState(false);

    return (

        <View style={styles.field}>

            <Text style={styles.label}>
                {label}
            </Text>

            <View style={styles.passwordContainer}>

                <TextInput
                    style={styles.passwordInput}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={!visible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={autoComplete}
                    placeholder={label}
                    placeholderTextColor="#777777"
                    accessibilityLabel={label}
                    editable={editable}
                />

                <Pressable
                    style={styles.passwordVisibilityButton}
                    onPress={() => setVisible(!visible)}
                    accessibilityRole="button"
                    accessibilityLabel={
                        visible
                            ? `Hide ${label}`
                            : `Show ${label}`
                    }
                >

                    <Text style={styles.passwordVisibilityText}>

                        {visible ? "Hide" : "Show"}

                    </Text>

                </Pressable>

            </View>

        </View>

    );

}


// Calculate UTF-8 password length in bytes

function getPasswordByteLength(password: string): number {

    let bytes = 0;

    for (const character of password) {

        const code = character.codePointAt(0) ?? 0;

        if (code <= 0x7F) {
            bytes += 1;
        } else if (code <= 0x7FF) {
            bytes += 2;
        } else if (code <= 0xFFFF) {
            bytes += 3;
        } else {
            bytes += 4;
        }

    }

    return bytes;

}


// Security modal

interface SecurityModalProps {

    onClose: () => void;
    onSignOut: () => void;

}


export default function SecurityModal({

    onClose,
    onSignOut,

}: SecurityModalProps) {

    // Password state

    const [currentPassword, setCurrentPassword] =
        useState("");

    const [newPassword, setNewPassword] =
        useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [isSaving, setIsSaving] = useState(false);


    // Password requirements

    const passwordRequirements = [

        {
            label: "At least 12 characters",
            valid: newPassword.length >= 12,
        },

        {
            label: "Maximum 72 bytes",
            valid:
                newPassword.length > 0 &&
                getPasswordByteLength(newPassword) <= 72,
        },

        {
            label: "Different from current password",
            valid:
                currentPassword.length > 0 &&
                newPassword.length > 0 &&
                newPassword !== currentPassword,
        },

        {
            label: "New passwords match",
            valid:
                newPassword.length > 0 &&
                newPassword === confirmPassword,
        },

    ];


    const isPasswordValid =

        currentPassword.length > 0 &&

        passwordRequirements.every(
            (requirement) => requirement.valid
        );


    const canSave =

        PASSWORD_UPDATE_ENABLED &&
        isPasswordValid &&
        !isSaving;


    // Change password

    const handleChangePassword = async () => {

        if (!canSave) return;

        setIsSaving(true);

        try {

            const result = await changePassword(

                currentPassword,
                newPassword,
                confirmPassword,

            );

            // Clear sensitive fields

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            Alert.alert(

                "Password Updated",

                result.message ||
                "Your password has been updated successfully."

            );

        } catch (error) {

            Alert.alert(

                "Unable to Update Password",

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

            title="Security"

            description="Manage your password and account access."

            icon="security"

            accentColor="#70369C"

            backgroundColor="#EEDBF5"

            onClose={onClose}

            busy={isSaving}

        >

            {/* Change password section */}

            <Text style={[
                styles.sectionTitle,
                { color: "#70369C" },
            ]}>

                Change Password

            </Text>


            <PasswordField
                label="Current Password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                autoComplete="current-password"
                editable={!isSaving}
            />


            <PasswordField
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                autoComplete="new-password"
                editable={!isSaving}
            />


            <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoComplete="new-password"
                editable={!isSaving}
            />


            {/* Live password requirements */}

            <View style={styles.passwordRequirements}>

                <Text style={styles.passwordRequirementsTitle}>

                    Password Requirements

                </Text>

                {passwordRequirements.map((requirement) => (

                    <View
                        key={requirement.label}
                        style={styles.requirementRow}
                    >

                        <Text style={[
                            styles.requirementText,

                            requirement.valid &&
                                styles.requirementMet,
                        ]}>

                            {requirement.valid ? "✓" : "○"}

                            {" "}

                            {requirement.label}

                        </Text>

                    </View>

                ))}

            </View>


            {/* Backend integration notice */}

            {!PASSWORD_UPDATE_ENABLED && (

                <Text style={styles.previewNote}>

                    Preview mode. Password updates require
                    the updated backend. Use sample passwords
                    to test this form.

                </Text>

            )}


            {/* Update password button */}

            <Pressable

                style={[
                    styles.saveButton,
                    styles.securityButton,

                    !canSave &&
                        styles.disabledButton,
                ]}

                onPress={handleChangePassword}

                disabled={!canSave}

                accessibilityRole="button"

            >

                <Text style={styles.saveButtonText}>

                    {isSaving
                        ? "Updating..."
                        : "Update Password"}

                </Text>

            </Pressable>


            {/* Divider */}

            <View style={styles.securityDivider} />


            {/* Account session */}

            <Text style={styles.signOutTitle}>

                Sign Out

            </Text>

            <Text style={styles.signOutDescription}>

                Sign out of your Better Bite Orlando account
                on this device.

            </Text>


            <Pressable

                style={styles.signOutButton}

                onPress={onSignOut}

                disabled={isSaving}

                accessibilityRole="button"

            >

                <BBOIcon
                    name="logout"
                    size={22}
                    color="#A12626"
                />

                <Text style={styles.signOutButtonText}>

                    Sign Out

                </Text>

            </Pressable>

        </AccountModal>

    );

}