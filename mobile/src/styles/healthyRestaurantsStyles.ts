import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    // Dietary and cuisine filters

    filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 22,
    },

    filterButton: {
   flexBasis: "46%",
    flexGrow: 1,
    minWidth: 0,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#A5B99C",
    borderRadius: 12,

    paddingHorizontal: 8,
    paddingVertical: 13,
    minHeight: 48,

    gap: 6,
    },

    filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#315A29",
    textAlign: "center",
    flexShrink: 1,
    },
    fullWidthFilter: {
    flexBasis: "100%",
},


    filterTextSelected: {
        color: "#FFFFFF",
    },

    filterSelected: {
        backgroundColor: "#3D622C",
        borderColor: "#3D622C",
    },

    // Search button

    searchButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3D622C",
        borderRadius: 12,
        minHeight: 52,
        gap: 10,
    },

    disabledButton: {
        opacity: 0.6,
    },

    // Results

    resultsHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 15,
    },

    resultsTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#315A29",
    },

    sortButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#D4DED5",
        padding: 10,
        gap: 8,
    },

    sortText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#315A29",
    },

    restaurantBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#FFE1CC",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginBottom: 12,
    },

    restaurantBadgeText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#984A15",
    },

    dietaryTagRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginBottom: 12,
    },

    dietaryTag: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },

    dietaryTagText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    dietaryNote: {
        fontSize: 12,
        color: "#666666",
        lineHeight: 19,
        marginBottom: 16,
    },

    loadingContainer: {
        alignItems: "center",
        padding: 25,
        gap: 12,
    },

});