import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#FAF6F1",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F4ECE5",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#DDD8D2",
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#315A29",
    },

    closeButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },

    content: {
        padding: 20,
        paddingBottom: 35,
    },

    heroImage: {
        width: "100%",
        height: 230,
        borderRadius: 18,
        backgroundColor: "#EEDBF5",
        marginBottom: 18,
    },

    title: {
        fontSize: 25,
        fontWeight: "800",
        color: "#315A29",
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#315A29",
        marginBottom: 8,
    },

    secondaryText: {
        fontSize: 12,
        lineHeight: 18,
        color: "#666666",
    },

    servingsCard: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        backgroundColor: "#EEDBF5",
        borderRadius: 14,
        padding: 14,
        marginVertical: 16,
    },

    servingsControls: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    servingButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#70369C",
        alignItems: "center",
        justifyContent: "center",
    },

    servingButtonText: {
        fontSize: 24,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    servingValue: {
        minWidth: 24,
        fontSize: 20,
        fontWeight: "800",
        textAlign: "center",
        color: "#70369C",
    },

    disabled: {
        opacity: 0.4,
    },

    tabRow: {
        flexDirection: "row",
        gap: 5,
        marginVertical: 16,
        backgroundColor: "#EAEDE7",
        borderRadius: 12,
        padding: 5,
    },

    tab: {
        flex: 1,
        minWidth: 0,
        minHeight: 46,
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 3,
    },

    activeTab: {
        backgroundColor: "#3D622C",
    },

    tabText: {
        fontSize: 12,
        fontWeight: "700",
        textAlign: "center",
        color: "#315A29",
    },

    activeTabText: {
        color: "#FFFFFF",
    },

    detailCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#DDE5D8",
        padding: 18,
        marginBottom: 18,
    },

    ingredientRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE",
    },

    bodyText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 23,
        color: "#444444",
    },

    instructionRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        marginTop: 16,
    },

    stepNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#70369C",
        alignItems: "center",
        justifyContent: "center",
    },

    stepText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    nutrientRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE",
        gap: 10,
    },

    nutrientLabel: {
        flex: 1,
        fontSize: 14,
        color: "#555555",
    },

    nutrientValue: {
        fontSize: 15,
        fontWeight: "700",
        color: "#315A29",
    },

    source: {
        fontSize: 13,
        fontWeight: "600",
        color: "#315A29",
        marginBottom: 12,
    },

    disclaimer: {
        fontSize: 12,
        lineHeight: 19,
        color: "#666666",
    },

    titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
},

favoriteButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FCE8E8",
    justifyContent: "center",
    alignItems: "center",
},



});