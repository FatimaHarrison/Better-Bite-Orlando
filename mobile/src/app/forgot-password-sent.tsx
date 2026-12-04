import { View, Text, Pressable, ScrollView } from "react-native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import BotanicalBackground from "@/components/BotanicalBackground";
import BBOIcon from "@/components/BBOIcon";
import { styles } from "../styles/forgotPasswordSentStyles";

export default function ForgotPasswordSentScreen() {
    const router = useRouter();
    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />
            <BotanicalBackground />
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.headerSection}>
                    <Text accessibilityRole="header" style={styles.headerTitle}>Check Your Email</Text>
                    <Text style={styles.headerDescription}>If an account exists for that email address, you will receive a password reset link.</Text>
                </View>
                <View style={styles.emailSentCard}>
                    <View style={styles.messageContainer}>
                        <BBOIcon name="email" size={48} color="#315A29" />
                        <Text style={styles.successTitle}>Request Received</Text>
                        <Text style={styles.successDescription}>Check your inbox and spam folder. To reset in the app, copy the reset link from your email and paste it on the next screen.</Text>
                    </View>
                    <View style={[styles.expirationContainer, { marginTop: 20 }]}>
                        <Text style={styles.expirationText}>For your security, password reset links expire after 15 minutes.</Text>
                    </View>
                    <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]} onPress={() => router.push("/reset-password")} accessibilityRole="button">
                        <Text style={styles.backButtonText}>Reset in the App</Text>
                    </Pressable>
                    <Pressable style={({ pressed }) => [{ paddingVertical: 16, alignItems: "center" }, pressed && styles.buttonPressed]} onPress={() => router.replace("/sign-in")} accessibilityRole="button">
                        <Text style={{ color: "#315A29", fontSize: 15, fontWeight: "700", textDecorationLine: "underline" }}>Back to Sign In</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
