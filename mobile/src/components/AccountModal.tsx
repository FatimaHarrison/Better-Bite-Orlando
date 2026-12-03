import {
    Modal,
    View,
    Text,
    Pressable,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from "react-native";

import type { ReactNode } from "react";

import BBOIcon, {
    BBOIconName,
} from "@/components/BBOIcon";

import { styles } from "@/styles/accountModalStyles";

interface AccountModalProps {

    title: string;
    description: string;
    icon: BBOIconName;
    accentColor: string;
    backgroundColor: string;

    children: ReactNode;
    onClose: () => void;
    busy?: boolean;

}

export default function AccountModal({

    title,
    description,
    icon,
    accentColor,
    backgroundColor,
    children,
    onClose,
    busy = false,

}: AccountModalProps) {

    return (

        <Modal
            visible
            transparent
            animationType="slide"
            onRequestClose={() => {
                if (!busy) onClose();
            }}
        >

            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : undefined
                }
            >

                <View style={styles.modalCard}>

                    {/* Modal header */}

                    <View style={[
                        styles.header,
                        { backgroundColor },
                    ]}>

                        <BBOIcon
                            name={icon}
                            size={28}
                            color={accentColor}
                        />

                        <Text style={[
                            styles.title,
                            { color: accentColor },
                        ]}>
                            {title}
                        </Text>

                        <Pressable
                            style={styles.closeButton}
                            onPress={onClose}
                            disabled={busy}
                            accessibilityRole="button"
                            accessibilityLabel="Close"
                        >

                            <BBOIcon
                                name="close"
                                size={20}
                                color={accentColor}
                            />

                        </Pressable>

                    </View>

                    {/* Modal content */}

                    <ScrollView
                        contentContainerStyle={styles.content}
                        keyboardShouldPersistTaps="handled"
                    >

                        <Text style={styles.description}>
                            {description}
                        </Text>

                        {children}

                    </ScrollView>

                </View>

            </KeyboardAvoidingView>

        </Modal>

    );

}