import { 
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
} from "react-native";


import { useAuth } from "@/context/AuthContext";

import { Stack, Link, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import BotanicalBackground from "@/components/BotanicalBackground";
import { styles } from "../styles/signInStyles";

import AuthHeader from "@/components/AuthHeader";

export default function SignInScreen() {

    const router = useRouter();

    const { signIn, isLoading } = useAuth();


    const [email, setEmail ] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [errorMessage, setErrorMessage ] = useState("");

    // sign in loading state
    const [isSigningIn, setIsSigningIn] = useState(false);

    const handleSignIn = async () => {

    if (!email.trim() || !password) {
        setErrorMessage(
            "Please enter your email and password."
        );
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
        setErrorMessage(
            "Please enter a valid email address."
        );
        return;
    }

    if (isSigningIn) return;

    setErrorMessage("");
    setIsSigningIn(true);

    try {

            await signIn(email, password);

            setPassword("");

            router.replace("/");

    } catch (error) {

        setErrorMessage(
            error instanceof Error
                ? error.message
                : "Unable to sign in. Please try again."
        );

    } finally {

        setIsSigningIn(false);

    }
};


    return (
        <SafeAreaView style={styles.container}>
        
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark"/>

        {/* Reusable botanical background */}
        <BotanicalBackground />

        <AuthHeader />
        <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
        
        {/* Welcome Section */ }

        <View style={styles.welcomeSection}>
        
        <Text style={styles.welcomeTitle}>
            Welcome Back!
        </Text>

        <Text style={styles.welcomeDescription}>
            Continue your journey to healthier eating in Orlando.
        </Text>

        </View>


        {/* Sign in form container */}

        <View style={styles.signInCard}>
        
            <Text style={styles.signInTitle}>
                Sign In
            </Text>

            <Text style={styles.signInDescription}>
                Enter your account information to continue.
            </Text>

            {/* Email Address */ }

            <View style={styles.inputGroup}>

                <Text style={styles.inputLabel}>
                    Email Address
                </Text>

                <TextInput
                style={styles.textInput}
                placeholder="example@email.com"
                placeholderTextColor="#777777"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                accessibilityLabel="Email Address"
            />

        </View>


            {/* Password */ }

            <View style={styles.inputGroup}>

                <Text style={styles.inputLabel}>
                    Password
                </Text>

                <View style={styles.passwordContainer}>

                <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#777777"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                value={password}
                onChangeText={setPassword}
                accessibilityLabel="Password"
            />

        <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={
                showPassword ? "Hide password" : "Show Password"
                }
            >
        <Text style={styles.eyeIcon}>
            {showPassword ? "Hide" : "Show"}
        </Text>
    </Pressable>
        </View>
        </View>

        {/* Forgot Password Link */}

        <Link 
            href="/forgot-password"
            style={styles.forgotPasswordLink}
            >
                Forgot Password?
            </Link>

        {/* Validation Message */ }
        {errorMessage ? ( 
            <Text style={styles.errorMessage}>
                {errorMessage}
            </Text>  
        ) : null}

        {/* Sign In Button */}
        <Pressable
            style={({ pressed })=>[
                styles.signInButton,
                pressed && styles.signInButtonPressed,
            ]}
            onPress={handleSignIn}
            disabled={isSigningIn || isLoading}
            accessibilityRole="button"
        >
            <Text style={styles.signInButtonText}>
                {isSigningIn ? "Signing in..." : "Sign In →"}
            </Text>
            </Pressable>

            {/* Sign Up Navigation */}

            <View style={styles.signUpContainer}>


                <Text style={styles.signUpText}>
                    Don't have an account?{" "}
                </Text>

                <Link
                    href="/sign-up"
                    style={styles.signUpLink}
                >
                    Sign Up
                </Link>

            </View>
        
        </View>

        </ScrollView>

        </SafeAreaView>
    );
}
