import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({

    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 15,
    },

    modalCard: {
        width: "100%",
        maxWidth: 550,
        maxHeight: "85%",
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        overflow: "hidden",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 20,
        gap: 12,
    },

    title: {
        flex: 1,
        fontSize: 23,
        fontWeight: "800",
    },

    closeButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "rgba(255,255,255,0.6)",
        alignItems: "center",
        justifyContent: "center",
    },

    content: {
        padding: 20,
        paddingBottom: 30,
    },

    description: {
        fontSize: 14,
        color: "#555555",
        lineHeight: 21,
        marginBottom: 24,
    },

    // Form fields

    nameRow: {
        flexDirection: "row",
        gap: 12,
    },

    field: {
        marginBottom: 18,
    },

    halfField: {
        flex: 1,
        minWidth: 0,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#315A29",
        marginBottom: 8,
    },

    input: {
        minHeight: 48,
        borderWidth: 1,
        borderColor: "#B8C8B3",
        borderRadius: 12,
        paddingHorizontal: 14,
        backgroundColor: "#FFFFFF",
        fontSize: 14,
        color: "#333333",
    },

    readOnlyInput: {
        backgroundColor: "#EEEEEE",
        color: "#666666",
    },

    fieldNote: {
        fontSize: 12,
        color: "#666666",
        marginTop: 6,
    },

    // Dietary preferences

    sectionTitle: {
        fontSize: 19,
        fontWeight: "800",
        color: "#315A29",
        marginTop: 8,
        marginBottom: 18,
    },

    groupTitle: {
        fontSize: 13,
        fontWeight: "600",
        color: "#555555",
        marginBottom: 10,
    },

    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 20,
    },

    chip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 7,

    backgroundColor: "#E8EEEA",

    borderWidth: 1,
    borderColor: "#D4DED5",
    borderRadius: 999,

    minHeight: 44,

    paddingHorizontal: 14,
    paddingVertical: 8,
},

    chipSelected: {
        backgroundColor: "#3D622C",
        borderColor: "#3D622C",
    },

    chipText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#315A29",
    },

    chipTextSelected: {
        color: "#FFFFFF",
    },

    // Save button

    saveButton: {
        backgroundColor: "#3D622C",
        minHeight: 50,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 10,
    },

    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },

    disabledButton: {
        opacity: 0.5,
    },

    previewNote: {
        backgroundColor: "#FFF4E5",
        color: "#804510",
        padding: 12,
        borderRadius: 10,
        fontSize: 13,
        lineHeight: 20,
        marginBottom: 15,
    },



    // Notification Preferences

notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF5EC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F1D7C2",
    padding: 14,
    gap: 12,
    marginBottom: 12,
    minHeight: 90,
},

notificationIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFE1CC",
    justifyContent: "center",
    alignItems: "center",
},

notificationContent: {
    flex: 1,
    minWidth: 0,
},

notificationTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#984A15",
    marginBottom: 5,
},

notificationDescription: {
    fontSize: 12,
    color: "#555555",
    lineHeight: 18,
},

notificationSwitch: {
    flexShrink: 0,
},


// Security and password management

passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CDB8DE",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    minHeight: 50,
},

passwordInput: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 14,
    color: "#333333",
},

passwordVisibilityButton: {
    minWidth: 60,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
},

passwordVisibilityText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#70369C",
},

passwordRequirements: {
    backgroundColor: "#F5EEF9",
    borderWidth: 1,
    borderColor: "#E3D3EE",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
},

passwordRequirementsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#70369C",
    marginBottom: 12,
},

requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
},

requirementText: {
    flex: 1,
    fontSize: 13,
    color: "#666666",
},

requirementMet: {
    color: "#315A29",
    fontWeight: "600",
},

securityButton: {
    backgroundColor: "#70369C",
},

securityDivider: {
    height: 1,
    backgroundColor: "#E3D3EE",
    marginVertical: 25,
},

signOutTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#A12626",
    marginBottom: 8,
},

signOutDescription: {
    fontSize: 13,
    color: "#555555",
    lineHeight: 20,
    marginBottom: 15,
},

signOutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#B33A3A",
    backgroundColor: "#FFF1F1",
},

signOutButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#A12626",
},




});