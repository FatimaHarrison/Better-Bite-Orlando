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
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 22,
},

categoryButton: {
   flexBasis: "46%",
    flexGrow: 1,
    minWidth: 0,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: "#F5F5F5",

    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#DDDDDD",

    minHeight: 60,

    paddingHorizontal: 10,
    paddingVertical: 10,

    gap: 8,
},


categoryLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#315A29",
    textAlign: "center",
    flexShrink: 1,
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
      flex: 1,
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

// Directions button

directionsButton: {
    backgroundColor: "#3D622C",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
},

directionsButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
},


// Opening hours

hoursContainer: {
    backgroundColor: "#F5F7F2",
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
},

hoursTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3D622C",
},

hoursText: {
    fontSize: 13,
    color: "#666666",
    lineHeight: 20,
    marginTop: 6,
},

// Visit Website button

websiteButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#3D622C",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 10,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
},

websiteButtonText: {
    color: "#3D622C",
    fontSize: 14,
    fontWeight: "700",
},



iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
},

categoryIconContainer: {
    justifyContent: "center",
    alignItems: "center",
},

addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
},


pageTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
},


// Transportation options

directionsContainer: {
    marginTop: 16,
},

directionsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3D622C",
    marginBottom: 10,
},

transportationRow: {
    flexDirection: "row",
    gap: 8,
},

transportationButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3D622C",
    borderRadius: 10,
    paddingVertical: 13,
    gap: 6,
},

transportationText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
},


detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3D622C",
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 16,
    gap: 8,
},

detailsButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
},



});