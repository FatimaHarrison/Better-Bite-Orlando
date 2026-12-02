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


    // Page header

    pageTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 10,
    },

    PageTitle: {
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


    // Resource sections

    resourceSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 16,
        marginBottom: 20,
        elevation: 2,
    },

    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
    },

    sectionIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },

    sectionTitle: {
        flex: 1,
        fontSize: 19,
        fontWeight: "700",
        color: "#3D622C",
    },

    sectionDescription: {
        fontSize: 13,
        lineHeight: 20,
        color: "#666666",
        marginBottom: 18,
    },


    // Resource cards

    resourceCard: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderLeftWidth: 4,
        padding: 14,
        marginBottom: 12,
        minHeight: 90,
        gap: 12,
    },

    cardIconContainer: {
        width: 42,
        height: 42,
        borderRadius: 10,
        backgroundColor: "rgba(255, 255, 255, 0.55)",
        justifyContent: "center",
        alignItems: "center",
    },

    cardContent: {
        flex: 1,
    },

    cardTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#3D622C",
        marginBottom: 5,
    },

    cardDescription: {
        fontSize: 12,
        color: "#555555",
        lineHeight: 18,
    },

});