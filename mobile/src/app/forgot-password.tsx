import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Keyboard } from "react-native";
import { Stack, Link, useRouter } from "expo-router";
import { useState, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BotanicalBackground from "@/components/BotanicalBackground";
import AuthHeader from "@/components/AuthHeader";
import { requestPasswordReset } from "@/services/authService";
import { colors } from "../theme/colors";

export default function ForgotPasswordScreen() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const lock = useRef(false);

    const handleForgotPassword = async () => {
        if (lock.current) return;
        setErrorMessage("");
        const address = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 100) {
            setErrorMessage("Please enter a valid email address.");
            return;
        }
        lock.current = true;
        setIsSending(true);
        Keyboard.dismiss();
        try {
            await requestPasswordReset(address);
            router.replace("/forgot-password-sent");
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Unable to request a reset. Please try again.");
        } finally {
            lock.current = false;
            setIsSending(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <Stack.Screen options={{ headerShown: false }} />
            <BotanicalBackground />
            <AuthHeader />
            <ScrollView contentContainerStyle={{ padding: 24, alignItems: "center", paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
                <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: "700", color: colors.primary }}>Forgot Password?</Text>
                <Text style={{ marginTop: 12, textAlign: "center", color: "#555555" }}>Enter your email address to receive a password reset link.</Text>
                <View style={{ width: "100%", marginTop: 30 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.primary, marginBottom: 10 }}>Email Address</Text>
                    <TextInput
                        style={{ backgroundColor: "#D7E3D5", borderRadius: 14, height: 52, paddingHorizontal: 15, fontSize: 14, color: "#333333" }}
                        placeholder="example@email.com" placeholderTextColor="#777777" keyboardType="email-address"
                        autoCapitalize="none" autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail}
                        editable={!isSending} accessibilityLabel="Email Address" maxLength={100}
                    />
                </View>
                {!!errorMessage && <Text accessibilityRole="alert" style={{ color: "#A52626", fontSize: 13, marginTop: 15, textAlign: "center" }}>{errorMessage}</Text>}
                <Pressable
                    style={({ pressed }) => ({ backgroundColor: colors.primary, borderRadius: 14, minHeight: 55, width: "100%", alignItems: "center", justifyContent: "center", marginTop: 25, opacity: pressed || isSending ? 0.65 : 1, flexDirection: "row", gap: 10 })}
                    onPress={handleForgotPassword} disabled={isSending} accessibilityRole="button" accessibilityState={{ disabled: isSending, busy: isSending }}
                >
                    {isSending && <ActivityIndicator color="#FFFFFF" />}
                    <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>{isSending ? "Sending..." : "Send Reset Link →"}</Text>
                </Pressable>
                <Link href="/sign-in" style={{ color: "#984A15", fontSize: 14, fontWeight: "600", textDecorationLine: "underline", marginTop: 25, textAlign: "center" }}>← Back to Sign In</Link>
                <Link href="/reset-password" style={{ color: "#315A29", fontSize: 14, fontWeight: "600", textDecorationLine: "underline", marginTop: 20, textAlign: "center" }}>Already have a reset link?</Link>
            </ScrollView>
        </SafeAreaView>
    );
}
