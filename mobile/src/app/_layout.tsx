import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
    Stack,
} from "expo-router";

import * as SplashScreen from "expo-splash-screen";

import { useColorScheme } from "react-native";

import { BBOStartupSplash } from "@/components/BBOStartupSplash";
import { View } from "react-native";

import { AuthProvider } from "@/context/AuthContext";


SplashScreen.preventAutoHideAsync();


export default function RootLayout() {

    const colorScheme = useColorScheme();

    return (

        <AuthProvider>

            <ThemeProvider
                value={
                    colorScheme === "dark"
                        ? DarkTheme
                        : DefaultTheme
                }
            >

                

                <View style={{ flex: 1 }}>
                <Stack>

                    {/* Main application tabs */}

                    <Stack.Screen
                        name="(tabs)"
                        options={{
                            headerShown: false,
                        }}
                    />

                </Stack>
                <BBOStartupSplash />
                </View>

            </ThemeProvider>

        </AuthProvider>

    );

}