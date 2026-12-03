import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#FAF6F1" },
    content: { padding: 20, paddingBottom: 100 },
    pageTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
    pageTitle: { flex: 1, fontSize: 28, fontWeight: "800", color: "#315A29" },
    pageDescription: { fontSize: 14, lineHeight: 21, color: "#666666", marginBottom: 22 },

    // Compact and responsive category tabs
    categoryRow: { flexDirection: "row", gap: 8, marginBottom: 24 },
    categoryTab: {
        flex: 1, minWidth: 0, minHeight: 92, alignItems: "center", justifyContent: "center",
        backgroundColor: "#FFFFFF", borderWidth: 1.5, borderColor: "#DCE5D8", borderRadius: 14,
        paddingVertical: 10, paddingHorizontal: 4, gap: 5,
    },
    categoryLabel: { fontSize: 11, fontWeight: "700", color: "#315A29", textAlign: "center" },
    categoryCount: { fontSize: 17, fontWeight: "800", textAlign: "center" },

    // Empty, loading and error states
    emptyCard: {
        backgroundColor: "#F4ECE5", borderRadius: 18, padding: 24,
        alignItems: "center", justifyContent: "center", minHeight: 220, gap: 12,
    },
    emptyTitle: { fontSize: 18, fontWeight: "700", color: "#315A29", textAlign: "center" },
    emptyDescription: { fontSize: 13, lineHeight: 20, color: "#666666", textAlign: "center" },
    errorMessage: { fontSize: 14, lineHeight: 20, color: "#B33A3A", textAlign: "center" },
    exploreButton: {
        backgroundColor: "#3D622C", borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12,
        minHeight: 46, justifyContent: "center", alignItems: "center",
    },
    exploreButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700", textAlign: "center" },

    // Saved item cards
    resultsCount: { fontSize: 15, fontWeight: "700", color: "#315A29", marginBottom: 14 },
    favoriteCard: {
        backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#DCE5D8", borderRadius: 18,
        padding: 16, marginBottom: 16, elevation: 2,
        shadowColor: "#000000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4,
    },
    favoriteHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
    favoriteName: { flex: 1, minWidth: 0, fontSize: 18, lineHeight: 24, fontWeight: "700", color: "#315A29" },
    locationIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
    removeButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FCE8E8", alignItems: "center", justifyContent: "center" },
    favoriteBadge: {
        alignSelf: "flex-start", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10,
        fontSize: 12, fontWeight: "700", marginBottom: 10,
    },
    addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 4 },
    favoriteAddress: { flex: 1, minWidth: 0, fontSize: 14, lineHeight: 21, color: "#555555" },

    // Saved recipe photos
    recipeImage: { width: "100%", height: 185, borderRadius: 12, backgroundColor: "#EEDBF5", marginBottom: 14 },
    recipePlaceholder: { height: 130, borderRadius: 12, backgroundColor: "#EEDBF5", alignItems: "center", justifyContent: "center", marginBottom: 14 },

    // Actions
    detailsButton: {
        minHeight: 48, borderRadius: 12, backgroundColor: "#3D622C", marginTop: 12,
        flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 12,
    },
    detailsButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700", textAlign: "center", flexShrink: 1 },
    directionsButton: {
        minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: "#A5B99C", marginTop: 8,
        flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 10,
    },
    directionsButtonText: { color: "#315A29", fontSize: 13, fontWeight: "700", textAlign: "center", flexShrink: 1 },
    disabled: { opacity: 0.6 },
});
