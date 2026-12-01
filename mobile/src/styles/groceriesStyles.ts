import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#FAF6F1",
    },

    content: {
        padding: 20,
        paddingBottom: 35,
    },

    pageTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#3D622C",
        marginBottom: 10,
    },

    pageDescription: {
        fontSize: 14,
        color: "#666666",
        lineHeight: 21,
        marginBottom: 25,
    },

    searchCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        marginBottom: 25,
        elevation: 2,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#3D622C",
        marginBottom: 12,
    },

    categoryRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 24,
    },

    categoryButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F7F7F7",
        borderColor: "#E5E5E5",
        borderWidth: 2,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 6,
    },

    categoryIcon: {
        fontSize: 26,
        marginBottom: 8,
    },

    categoryLabel: {
        fontSize: 12,
        fontWeight: "700",
        textAlign: "center",
        color: "#315A29",
    },

    input: {
        backgroundColor: "#F5F5F5",
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: "#333333",
        marginBottom: 24,
    },

    distanceRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 24,
    },

    distanceButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: "center",
        backgroundColor: "#F4F4F4",
        borderRadius: 10,
    },

    distanceSelected: {
        backgroundColor: "#3D622C",
    },

    distanceText: {
        color: "#555555",
        fontWeight: "600",
    },

    distanceTextSelected: {
        color: "#FFFFFF",
    },

    searchButton: {
        backgroundColor: "#3D622C",
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
    },

    searchButtonText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    emptyCard: {
        backgroundColor: "#F4ECE5",
        borderRadius: 18,
        padding: 28,
        alignItems: "center",
    },

    emptyIcon: {
        fontSize: 40,
        marginBottom: 15,
    },

    emptyText: {
        color: "#666666",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 10,
    },

    errorMessage: {
        color: "#B33A3A",
        fontSize: 14,
        marginBottom: 20,
    },

    resultsCount: {
        fontSize: 15,
        fontWeight: "700",
        color: "#666666",
        marginBottom: 15,
    },

    resultCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E0E5DC",
        padding: 18,
        marginBottom: 15,
        elevation: 2,
    },

    resultName: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#3D622C",
    },

    badge: {
        alignSelf: "flex-start",
        fontSize: 12,
        fontWeight: "700",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginBottom: 12,
    },

    groceryBadge: {
        backgroundColor: "#DDF5DF",
        color: "#315A29",
    },

    marketBadge: {
        backgroundColor: "#FFE1CC",
        color: "#984A15",
    },

    pantryBadge: {
        backgroundColor: "#EEDBF5",
        color: "#70369C",
    },

    address: {
        fontSize: 14,
        lineHeight: 21,
        color: "#666666",
    },

    distanceLabel: {
        fontSize: 13,
        fontWeight: "700",
        color: "#3D622C",
        marginTop: 12,
    },


    // Favorite button

resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
},

favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FCE8E8",
    alignItems: "center",
    justifyContent: "center",
},

favoriteIcon: {
    fontSize: 28,
    color: "#C64040",
},

// Directions button

directionsButton: {
    backgroundColor: "#3D622C",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    alignItems: "center",
},

directionsButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
},



});