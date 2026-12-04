import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme/colors";

type LoaderProps = { size?: "small" | "large"; label?: string; inverse?: boolean };

// Standard loading feedback. Use inverse on solid green buttons only.
export default function BBOLoader({ size = "large", label, inverse = false }: LoaderProps) {
    const color = inverse ? colors.white : colors.primary;
    return (
        <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={label || "Loading"} accessibilityState={{ busy: true }}>
            <ActivityIndicator size={size} color={color} accessible={false} />
            {!!label && <Text style={[styles.label, { color }]}>{label}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 8 },
    label: { fontSize: 13, lineHeight: 19, textAlign: "center", fontWeight: "600" },
});
