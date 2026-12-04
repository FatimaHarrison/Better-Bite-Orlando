import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#FAF6F1" },
    content: { padding: 18, paddingBottom: 86, width: "100%", maxWidth: 760, alignSelf: "center" },
    pageTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
    PageTitle: { flex: 1, fontSize: 28, fontWeight: "800", color: "#3D622C" },
    pageDescription: { fontSize: 14, lineHeight: 21, color: "#555F54", marginBottom: 18 },
    resourceSection: { marginBottom: 18, borderRadius: 20, padding: 14 },
    sectionHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
    sectionIconContainer: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    sectionCopy: { flex: 1, minWidth: 0 },
    sectionTitle: { fontSize: 20, fontWeight: "800", color: "#315A29", marginBottom: 4 },
    sectionDescription: { fontSize: 13, lineHeight: 19, color: "#555F54" },
    cardList: { gap: 10 },
    resourceCard: { backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#FFFFFF", overflow: "hidden" },
    pressed: { opacity: 0.72 },
    cardRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, minHeight: 78 },
    cardIconContainer: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    cardContent: { flex: 1, minWidth: 0 },
    cardTitle: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: "#315A29", marginBottom: 4 },
    cardDescription: { fontSize: 13, color: "#555F54", lineHeight: 19 },
});
