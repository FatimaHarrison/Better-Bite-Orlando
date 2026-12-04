import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";

// Native splash is held by the root layout; this overlay bridges to React UI.
export function BBOStartupSplash() {
    const [layoutReady, setLayoutReady] = useState(false);
    const [imageReady, setImageReady] = useState(false);
    const [visible, setVisible] = useState(true);
    const opacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const fallback = setTimeout(() => setImageReady(true), 1200);
        return () => clearTimeout(fallback);
    }, []);

    useEffect(() => {
        if (!layoutReady || !imageReady) return;
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let animation: Animated.CompositeAnimation | undefined;

        const reveal = async () => {
            try {
                await SplashScreen.hideAsync();
            } catch {
                // Expo Go or web may have already hidden its native splash.
            }
            if (cancelled) return;
            timer = setTimeout(() => {
                animation = Animated.timing(opacity, {
                    toValue: 0,
                    duration: 350,
                    useNativeDriver: true,
                });
                animation.start(({ finished }) => {
                    if (finished && !cancelled) setVisible(false);
                });
            }, 300);
        };
        void reveal();
        return () => {
            cancelled = true;
            if (timer !== undefined) clearTimeout(timer);
            animation?.stop();
        };
    }, [layoutReady, imageReady, opacity]);

    if (!visible) return null;

    return (
        <Animated.View
            onLayout={() => setLayoutReady(true)}
            style={[styles.overlay, { opacity }]}
            accessibilityViewIsModal
        >
            <View style={styles.center}>
                <Image
                    source={require("../../assets/images/bbo-splash-logo.png")}
                    style={styles.logo}
                    resizeMode="contain"
                    onLoadEnd={() => setImageReady(true)}
                    accessibilityLabel="Better Bite Orlando"
                />
                <Text style={styles.tagline}>Better Food. A Healthier Orlando.</Text>
                <ActivityIndicator size="small" color="#3D622C" style={styles.loader} accessibilityLabel="Loading Better Bite Orlando" />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "#FAF6F1",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
        elevation: 1000,
    },
    center: { width: "100%", paddingHorizontal: 24, alignItems: "center" },
    logo: { width: "78%", maxWidth: 280, height: 150 },
    tagline: { marginTop: 16, color: "#3D622C", fontSize: 15, fontWeight: "600", textAlign: "center" },
    loader: { marginTop: 30 },
});
