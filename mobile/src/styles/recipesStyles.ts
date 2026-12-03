import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    recipeImage: {
        width: "100%",
        height: 190,
        borderRadius: 12,
        backgroundColor: "#EEDBF5",
        marginBottom: 15,
    },

    imagePlaceholder: {
        height: 130,
        borderRadius: 12,
        backgroundColor: "#EEDBF5",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 15,
    },

    metadataRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 15,
        marginVertical: 12,
    },

    metadataItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },

    metadataText: {
        fontSize: 13,
        color: "#555555",
        fontWeight: "600",
    },

    nutritionRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
    marginTop: 10,
    },

 
nutritionItem: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#F4F7F1",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
},


nutritionValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#315A29",
    textAlign: "center",
},

nutritionLabel: {
    fontSize: 11,
    color: "#666666",
    marginTop: 5,
    textAlign: "center",
},

    clearButton: {
        alignItems: "center",
        justifyContent: "center",
        minHeight: 44,
        marginTop: 8,
    },

    clearText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#70369C",
        textDecorationLine: "underline",
    },

    loadMore: {
        borderWidth: 1,
        borderColor: "#70369C",
        borderRadius: 12,
        padding: 14,
        alignItems: "center",
        marginVertical: 12,
    },

    loadMoreText: {
        color: "#70369C",
        fontWeight: "700",
        fontSize: 14,
    },

});
