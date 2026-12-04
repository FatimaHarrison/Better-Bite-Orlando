import { View, Image, StyleSheet } from "react-native";

type BotanicalVariant = "full" | "subtle" | "none";

export default function BotanicalBackground({ variant = "full" }: { variant?: BotanicalVariant }) {
    if (variant === "none") return null;
    const subtle = variant === "subtle";
    return (
        <View style={styles.background} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Image source={require("../../assets/images/leaf-top-left.png")} style={[styles.leafTopLeft, subtle && styles.subtleLeft]} resizeMode="contain" accessible={false} />
            <Image source={require("../../assets/images/leaf-top-right.png")} style={[styles.leafTopRight, subtle && styles.subtleRight]} resizeMode="contain" accessible={false} />
            {!subtle && <Image source={require("../../assets/images/leaf-mid-left.png")} style={styles.leafMidLeft} resizeMode="contain" accessible={false} />}
        </View>
    );
}

const styles = StyleSheet.create({
    background: { ...StyleSheet.absoluteFill, overflow: "hidden" },
    leafTopLeft: { position: "absolute", top: 35, left: -10, width: 85, height: 130, opacity: 0.5 },
    leafTopRight: { position: "absolute", top: 45, right: -10, width: 85, height: 130, opacity: 0.5 },
    leafMidLeft: { position: "absolute", top: 250, left: -15, width: 75, height: 120, opacity: 0.35 },
    subtleLeft: { top: 12, left: -24, width: 75, height: 115, opacity: 0.16 },
    subtleRight: { top: 65, right: -20, width: 80, height: 120, opacity: 0.16 },
});
