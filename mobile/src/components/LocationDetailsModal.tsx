import {
    Modal,
    View,
    Text,
    Pressable,
    ScrollView,
} from "react-native";

import BBOIcon, {
    BBOIconName,
} from "@/components/BBOIcon";

import { formatOpeningHours } from "@/utils/openingHoursFormatter";

import { styles } from "@/styles/locationDetailsStyles";


export type TravelMode =
    | "driving"
    | "transit"
    | "walking";


interface LocationDetailsProps {

    name: string;
    category: string;
    icon: BBOIconName;

    backgroundColor: string;
    accentColor: string;

    address: string;
    distanceMiles?: number;
    openingHours?: string | null;
    description?: string | null;

    onClose: () => void;

    onDirections?: (mode: TravelMode) => void;

    onWebsite?: () => void;

}


const transportationModes = [
    {
        label: "Drive",
        icon: "car",
        value: "driving",
    },
    {
        label: "Bus",
        icon: "bus",
        value: "transit",
    },
    {
        label: "Walk",
        icon: "walk",
        value: "walking",
    },
] as const;


export default function LocationDetailsModal({
    name,
    category,
    icon,
    backgroundColor,
    accentColor,
    address,
    distanceMiles,
    openingHours,
    description,
    onClose,
    onDirections,
    onWebsite,
}: LocationDetailsProps) {

    return (

        <Modal
            visible
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >

            <View style={styles.overlay}>

                <View
                    style={styles.modalContainer}
                    accessibilityViewIsModal
                >

                    {/* Modal header */}

                    <View style={styles.header}>

                        <Text
                            style={styles.title}
                            accessibilityRole="header"
                        >
                            {name}
                        </Text>

                        <Pressable
                            style={styles.closeButton}
                            onPress={onClose}
                            accessibilityRole="button"
                            accessibilityLabel="Close details"
                        >

                            <BBOIcon
                                name="close"
                                size={22}
                                color="#666666"
                            />

                        </Pressable>

                    </View>


                    <ScrollView
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                    >

                        {/* Category banner */}

                        <View style={[
                            styles.banner,
                            { backgroundColor },
                        ]}>

                            <BBOIcon
                                name={icon}
                                size={56}
                                color={accentColor}
                            />

                        </View>


                        {/* Category badge */}

                        <Text style={[
                            styles.badge,
                            {
                                backgroundColor,
                                color: accentColor,
                            },
                        ]}>

                            {category}

                        </Text>


                        {/* Address */}

                        <View style={styles.addressRow}>

                            <BBOIcon
                                name="location"
                                size={20}
                            />

                            <Text style={styles.address}>
                                {address}
                            </Text>

                        </View>


                        {/* Distance */}

                        {typeof distanceMiles === "number" && (

                            <Text style={styles.distance}>
                                {distanceMiles.toFixed(1)} miles away
                            </Text>

                        )}


                        {/* Description */}

                        {!!description?.trim() && (

                            <Text style={styles.description}>
                                {description}
                            </Text>

                        )}


                        {/* Opening hours */}

                        <View style={styles.hoursContainer}>

                            <View style={styles.iconRow}>

                                <BBOIcon
                                    name="clock"
                                    size={18}
                                />

                                <Text style={styles.sectionTitle}>
                                    Opening Hours
                                </Text>

                            </View>

                            <Text style={styles.hoursText}>

                                {openingHours?.trim()
                                    ? formatOpeningHours(openingHours)
                                    : "Opening hours unavailable."}

                            </Text>

                        </View>


                        {/* Transportation options */}

                        {onDirections && (

                            <View style={styles.directionsContainer}>

                                <Text style={styles.sectionTitle}>
                                    Get Directions
                                </Text>

                                <View style={styles.transportationRow}>

                                    {transportationModes.map((mode) => (

                                        <Pressable
                                            key={mode.value}
                                            style={styles.transportationButton}
                                            onPress={() =>
                                                onDirections(mode.value)
                                            }
                                            accessibilityRole="button"
                                            accessibilityLabel={
                                                `Get ${mode.label.toLowerCase()} directions`
                                            }
                                        >

                                            <BBOIcon
                                                name={mode.icon}
                                                size={18}
                                                color="#FFFFFF"
                                            />

                                            <Text style={styles.transportationText}>
                                                {mode.label}
                                            </Text>

                                        </Pressable>

                                    ))}

                                </View>

                            </View>

                        )}


                        {/* Website */}

                        {onWebsite ? (

                            <Pressable
                                style={styles.websiteButton}
                                onPress={onWebsite}
                                accessibilityRole="link"
                            >

                                <BBOIcon
                                    name="globe"
                                    size={18}
                                />

                                <Text style={styles.websiteText}>
                                    Visit Website
                                </Text>

                            </Pressable>

                        ) : (

                            <View style={styles.websiteUnavailable}>

                                <BBOIcon
                                    name="info"
                                    size={16}
                                />

                                <Text style={styles.unavailableText}>
                                    Website information is not
                                    available for this location.
                                </Text>

                            </View>

                        )}

                    </ScrollView>

                </View>

            </View>

        </Modal>

    );

}