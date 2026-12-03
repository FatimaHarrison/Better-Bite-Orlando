import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    container: {

        position: "absolute",

        bottom: 16,
        left: 16,
        right: 16,

        flexDirection: "row",
        alignItems: "center",

        backgroundColor: "#FFFFFF",

        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#D4DED5",

        padding: 14,
        gap: 12,

        elevation: 10,
        zIndex: 100,

        shadowColor: "#000000",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.15,
        shadowRadius: 6,

    },

    iconContainer: {

        width: 32,
        height: 32,
        borderRadius: 16,

        justifyContent: "center",
        alignItems: "center",

    },

    statusIcon: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "700",
    },

    content: {
        flex: 1,
        minWidth: 0,
    },

    title: {
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 4,
    },

    message: {
        fontSize: 13,
        color: "#555555",
        lineHeight: 18,
    },

    closeButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },

});