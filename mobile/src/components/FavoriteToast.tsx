import { useState, useEffect, useCallback } from "react";

import {
    View,
    Text,
    Pressable,
} from "react-native";

import BBOIcon from "@/components/BBOIcon";

import { styles } from "@/styles/favoriteToastStyles";


interface ToastData {

    title: string;
    message: string;
    type: "added" | "removed";

}


// Reusable toast state and timer

export function useFavoriteToast() {

    const [toast, setToast] =
        useState<ToastData | null>(null);

    const dismissToast = useCallback(() => {

        setToast(null);

    }, []);

    useEffect(() => {

        if (!toast) return;

        const timer = setTimeout(() => {

            setToast(null);

        }, 3000);

        return () => clearTimeout(timer);

    }, [toast]);


    const showFavoriteToast = (
        type: "added" | "removed",
        name: string
    ) => {

        setToast({

            title: type === "added"
                ? "Added to Favorites"
                : "Removed from Favorites",

            message: name,

            type,

        });

    };

    return {
        toast,
        showFavoriteToast,
        dismissToast,
    };

}


// Toast component

interface FavoriteToastProps {

    toast: ToastData | null;
    onClose: () => void;

}


export default function FavoriteToast({

    toast,
    onClose,

}: FavoriteToastProps) {

    if (!toast) return null;

    const accentColor = toast.type === "added"
        ? "#3D622C"
        : "#984A15";


    return (

        <View
            style={styles.container}
            accessibilityLiveRegion="polite"
        >

            {/* Status icon */}

            <View style={[
                styles.iconContainer,
                { backgroundColor: accentColor },
            ]}>

                <Text style={styles.statusIcon}>
                    {toast.type === "added" ? "✓" : "−"}
                </Text>

            </View>


            {/* Notification information */}

            <View style={styles.content}>

                <Text style={[
                    styles.title,
                    { color: accentColor },
                ]}>

                    {toast.title}

                </Text>

                <Text
                    style={styles.message}
                    numberOfLines={2}
                >

                    {toast.message}

                </Text>

            </View>


            {/* Close notification */}

            <Pressable

                style={styles.closeButton}

                onPress={onClose}

                accessibilityRole="button"

                accessibilityLabel="Dismiss notification"

            >

                <BBOIcon
                    name="close"
                    size={17}
                    color="#666666"
                />

            </Pressable>

        </View>

    );

}