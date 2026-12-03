import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    container: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#D9E3D4",
        padding: 14,
        marginBottom: 24,
        elevation: 2,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        marginBottom: 12,
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    title: {
        fontSize: 17,
        fontWeight: "800",
        color: "#315A29",
    },

    toggleButton: {
        backgroundColor: "#E8F0E4",
        borderRadius: 9,
        paddingHorizontal: 12,
        minHeight: 44,
        justifyContent: "center",
    },

    toggleText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#315A29",
    },

    mapContainer: {
        height: 260,
        borderRadius: 14,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#D4DED5",
    },

    map: {
        width: "100%",
        height: "100%",
    },

    mapNote: {
        fontSize: 12,
        color: "#666666",
        lineHeight: 18,
        marginTop: 10,
        textAlign: "center",
    },

    preview: {
        backgroundColor: "#F4F7F1",
        borderRadius: 12,
        padding: 14,
        marginTop: 14,
    },

 previewTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 17,
    fontWeight: "800",
    color: "#315A29",
},

    previewDistance: {
        fontSize: 13,
        color: "#666666",
        marginTop: 6,
    },

    detailsButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#3D622C",
        borderRadius: 10,
        minHeight: 44,
        marginTop: 12,
        gap: 8,
    },

    detailsText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    // Custom map markers

markerDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#FFFFFF",
},

legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 14,
},

legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
},

legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
},

legendText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#555555",
},


previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
},

favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FCE8E8",
    alignItems: "center",
    justifyContent: "center",
},




});