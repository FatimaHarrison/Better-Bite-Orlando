import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Keyboard } from "react-native";
import { Stack, Link, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BotanicalBackground from "@/components/BotanicalBackground";
import AuthHeader from "@/components/AuthHeader";
import { resetPassword } from "@/services/authService";
import { styles } from "../styles/resetPasswordStyles";

// Accept a raw token or the token parameter in the emailed URL.
// Never navigate to, fetch, log, or persist the pasted link itself.
function extractToken(value: string): string | null {
    const input = value.trim();
    if (/^[a-f0-9]{64}$/.test(input)) return input;
    return input.match(/[?&]token=([a-f0-9]{64})(?=&|#|$)/)?.[1] ?? null;
}

export default function ResetPasswordScreen() {
    const router = useRouter();
    const { token } = useLocalSearchParams<{ token?: string }>();
    const routeToken = typeof token === "string" && /^[a-f0-9]{64}$/.test(token) ? token : null;
    const [resetLink, setResetLink] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isResetting, setIsResetting] = useState(false);
    const lock = useRef(false);

    const requirements = [
        { label: "At least 12 characters", valid: password.length >= 12 },
        { label: "Maximum 72 bytes", valid: new TextEncoder().encode(password).length <= 72 },
        { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
        { label: "One lowercase letter", valid: /[a-z]/.test(password) },
        { label: "One special character", valid: /[^A-Za-z0-9]/.test(password) },
    ];

    const handleResetPassword = async () => {
        if (lock.current) return;
        setErrorMessage("");
        const resetToken = routeToken ?? extractToken(resetLink);
        if (!resetToken) {
            setErrorMessage("Paste a valid password reset link from your email.");
            return;
        }
        if (!password || !confirmPassword) {
            setErrorMessage("Please complete both password fields.");
            return;
        }
        if (!requirements.every(({ valid }) => valid)) {
            setErrorMessage("Your password does not meet all the requirements.");
            return;
        }
        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }
        lock.current = true;
        setIsResetting(true);
        Keyboard.dismiss();
        try {
            await resetPassword(resetToken, password);
            setPassword("");
            setConfirmPassword("");
            setResetLink("");
            router.replace("/password-reset-success");
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Unable to reset your password. Please try again.");
        } finally {
            lock.current = false;
            setIsResetting(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#FAF6F1" }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />
            <BotanicalBackground />
            <AuthHeader />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 35, paddingBottom: 30 }}>
                <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: "800", color: "#315A29", textAlign: "center" }}>Reset Your Password</Text>
                <Text style={{ fontSize: 14, color: "#555555", textAlign: "center", marginTop: 15 }}>Create a new secure password for your account.</Text>

                {!routeToken && (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Password Reset Link</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput style={styles.passwordInput} placeholder="Paste link from email" placeholderTextColor="#777777" autoCapitalize="none" autoCorrect={false} value={resetLink} onChangeText={setResetLink} editable={!isResetting} secureTextEntry accessibilityLabel="Password reset link" />
                        </View>
                        <Text style={{ color: "#555555", fontSize: 12, lineHeight: 18, marginTop: 8 }}>Copy the link in your reset email and paste it here. Do not share it with anyone.</Text>
                    </View>
                )}

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>New Password</Text>
                    <View style={styles.passwordContainer}>
                        <TextInput style={styles.passwordInput} placeholder="Enter your new password" placeholderTextColor="#777777" secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" value={password} onChangeText={setPassword} editable={!isResetting} accessibilityLabel="New password" />
                        <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton} accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
                            <Text style={styles.eyeIcon}>{showPassword ? "Hide" : "Show"}</Text>
                        </Pressable>
                    </View>
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Confirm New Password</Text>
                    <View style={styles.passwordContainer}>
                        <TextInput style={styles.passwordInput} placeholder="Confirm your new password" placeholderTextColor="#777777" secureTextEntry={!showConfirmPassword} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" value={confirmPassword} onChangeText={setConfirmPassword} editable={!isResetting} accessibilityLabel="Confirm new password" />
                        <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton} accessibilityRole="button" accessibilityLabel={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}>
                            <Text style={styles.eyeIcon}>{showConfirmPassword ? "Hide" : "Show"}</Text>
                        </Pressable>
                    </View>
                </View>
                {confirmPassword.length > 0 && <Text style={[styles.requirementText, password === confirmPassword && styles.requirementMet]}>{password === confirmPassword ? "✓ Passwords match" : "○ Passwords do not match"}</Text>}
                <View style={styles.requirementsContainer}>
                    <Text style={styles.requirementsTitle}>Password Requirements</Text>
                    {requirements.map(({ label, valid }) => <Text key={label} style={[styles.requirementText, valid && styles.requirementMet]}>{valid ? "✓" : "○"} {label}</Text>)}
                </View>
                {!!errorMessage && <Text accessibilityRole="alert" style={styles.errorMessage}>{errorMessage}</Text>}
                <Pressable style={({ pressed }) => [styles.resetButton, { flexDirection: "row", gap: 10 }, (pressed || isResetting) && styles.resetButtonPressed]} onPress={handleResetPassword} disabled={isResetting} accessibilityRole="button" accessibilityState={{ disabled: isResetting, busy: isResetting }}>
                    {isResetting && <ActivityIndicator color="#FFFFFF" />}
                    <Text style={styles.resetButtonText}>{isResetting ? "Resetting Password..." : "Reset Password →"}</Text>
                </Pressable>
                <Link href="/forgot-password" style={{ color: "#984A15", fontWeight: "600", textDecorationLine: "underline", textAlign: "center" }}>Request a new reset link</Link>
            </ScrollView>
        </SafeAreaView>
    );
}
