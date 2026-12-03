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

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FAF6F1",
    },

    pageTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 10,
    },

    pageTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#3D622C",
    },

    pageDescription: {
        fontSize: 14,
        color: "#555555",
        lineHeight: 21,
        marginBottom: 25,
    },


    // Account welcome card

    welcomeCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: "#D9E6D3",
    },

    welcomeTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: "#315A29",
        marginBottom: 8,
    },

    welcomeDescription: {
        fontSize: 14,
        color: "#555555",
        lineHeight: 21,
    },

    locationRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 15,
    },

    locationText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#315A29",
    },


    // Account cards

    accountCard: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 18,
        padding: 18,
        minHeight: 110,
        marginBottom: 16,
        borderLeftWidth: 5,
        gap: 15,
    },

    cardIconContainer: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: "rgba(255,255,255,0.6)",
        justifyContent: "center",
        alignItems: "center",
    },

    cardContent: {
        flex: 1,
    },

    cardTitle: {
        fontSize: 19,
        fontWeight: "800",
        marginBottom: 6,
    },

    cardDescription: {
        fontSize: 13,
        color: "#555555",
        lineHeight: 19,
    },


    // Guest view

    primaryButton: {
        backgroundColor: "#315A29",
        borderRadius: 12,
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20,
    },

    primaryButtonText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    registerLink: {
        color: "#984A15",
        fontWeight: "700",
        textAlign: "center",
        marginTop: 20,
    },

});