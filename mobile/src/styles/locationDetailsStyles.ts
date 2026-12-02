import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    modalContainer: {
        width: "100%",
        maxWidth: 550,
        maxHeight: "85%",
        backgroundColor: "#FAF8F5",
        borderRadius: 20,
        overflow: "hidden",
        elevation: 8,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F3F7F0",
        borderBottomWidth: 1,
        borderBottomColor: "#DCE5D7",
        padding: 18,
        gap: 12,
    },

    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: "700",
        color: "#3D622C",
    },

    closeButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },

    content: {
        padding: 18,
        paddingBottom: 25,
    },

    banner: {
        height: 110,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 15,
    },

    badge: {
        alignSelf: "flex-start",
        borderRadius: 8,
        paddingVertical: 7,
        paddingHorizontal: 12,
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 18,
    },

    addressRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
    },

    address: {
        flex: 1,
        fontSize: 14,
        lineHeight: 22,
        color: "#555555",
    },

    distance: {
        fontSize: 13,
        color: "#666666",
        marginTop: 12,
        marginLeft: 30,
    },

    description: {
        fontSize: 14,
        lineHeight: 22,
        color: "#555555",
        marginTop: 16,
    },

    hoursContainer: {
        backgroundColor: "#F0F5ED",
        borderRadius: 12,
        padding: 15,
        marginTop: 20,
    },

    iconRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    sectionTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#3D622C",
    },

    hoursText: {
        fontSize: 14,
        color: "#555555",
        lineHeight: 23,
        marginTop: 10,
    },

    directionsContainer: {
        marginTop: 22,
    },

    transportationRow: {
        flexDirection: "row",
        gap: 8,
        marginTop: 12,
    },

    transportationButton: {
        flex: 1,
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3D622C",
        borderRadius: 10,
        paddingVertical: 12,
        gap: 6,
    },

    transportationText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
    },

    websiteButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#3D622C",
        borderRadius: 10,
        padding: 14,
        marginTop: 20,
        gap: 8,
    },

    websiteText: {
        color: "#3D622C",
        fontSize: 14,
        fontWeight: "700",
    },

    websiteUnavailable: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 8,
        marginTop: 20,
    },

    unavailableText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: "#777777",
    },

});