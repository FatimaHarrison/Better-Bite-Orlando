import { useState } from "react";

import {
    View,
    Text,
    StyleSheet,
} from "react-native";

const distances = Array.from(
    { length: 20 },
    (_, index) => index + 1
);

const majorTicks = [1, 3, 5, 10, 15, 20];

interface DistanceRulerProps {

    value: number;
    onChange: (value: number) => void;
    disabled?: boolean;

}

export default function DistanceRuler({

    value,
    onChange,
    disabled = false,

}: DistanceRulerProps) {

    const [width, setWidth] = useState(0);

    const selectDistance = (position: number) => {

        if (disabled || width <= 0) return;

        const selected = Math.floor(
            (position / width) * 20
        ) + 1;

        onChange(
            Math.min(20, Math.max(1, selected))
        );

    };

    return (

        <View style={[
            styles.container,
            disabled && { opacity: 0.5 },
        ]}>

            {/* Selected distance */}

            <View style={styles.valueContainer}>

                <Text style={styles.value}>
                    {value}
                </Text>

                <Text style={styles.unit}>
                    {value === 1 ? "mile" : "miles"}
                </Text>

            </View>

            {/* Interactive ruler */}

            <View

                onLayout={(event) =>
                    setWidth(
                        event.nativeEvent.layout.width
                    )
                }

                onStartShouldSetResponder={() =>
                    !disabled
                }

                onResponderGrant={(event) =>
                    selectDistance(
                        event.nativeEvent.locationX
                    )
                }

                onResponderMove={(event) =>
                    selectDistance(
                        event.nativeEvent.locationX
                    )
                }

                onResponderTerminationRequest={() =>
                    false
                }

                accessible

                accessibilityRole="adjustable"

                accessibilityLabel="Search radius"

                accessibilityState={{ disabled }}

                accessibilityValue={{
                    min: 1,
                    max: 20,
                    now: value,
                    text: `${value} miles`,
                }}

                accessibilityActions={[
                    { name: "increment" },
                    { name: "decrement" },
                ]}

                onAccessibilityAction={(event) => {

                    if (disabled) return;

                    if (
                        event.nativeEvent.actionName
                            === "increment"
                    ) {
                        onChange(Math.min(20, value + 1));
                    }

                    if (
                        event.nativeEvent.actionName
                            === "decrement"
                    ) {
                        onChange(Math.max(1, value - 1));
                    }

                }}

            >

                <View
                    style={styles.ruler}
                    pointerEvents="none"
                >

                    {distances.map((miles) => {

                        const selected = value === miles;

                        const major =
                            majorTicks.includes(miles);

                        return (

                            <View
                                key={miles}
                                style={styles.tickContainer}
                            >

                                <View style={styles.tickArea}>

                                    <View style={[

                                        styles.tick,

                                        major &&
                                            styles.majorTick,

                                        miles <= value &&
                                            styles.activeTick,

                                        selected &&
                                            styles.selectedTick,

                                    ]}/>

                                </View>

                                <Text style={[
                                    styles.tickLabel,
                                    selected &&
                                        styles.selectedLabel,
                                ]}>

                                    {major ? miles : " "}

                                </Text>

                            </View>

                        );

                    })}

                </View>

            </View>

            <Text style={styles.description}>
                Tap or slide to adjust your search radius.
            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        backgroundColor: "#F5F7F2",
        borderRadius: 14,
        padding: 14,
        marginBottom: 24,
    },

    valueContainer: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "center",
        gap: 5,
        marginBottom: 8,
    },

    value: {
        fontSize: 32,
        fontWeight: "800",
        color: "#315A29",
    },

    unit: {
        fontSize: 14,
        fontWeight: "600",
        color: "#315A29",
    },

    ruler: {
        flexDirection: "row",
        paddingVertical: 8,
    },

    tickContainer: {
        flex: 1,
        alignItems: "center",
    },

    tickArea: {
        height: 36,
        justifyContent: "flex-end",
        alignItems: "center",
    },

    tick: {
        width: 2,
        height: 12,
        borderRadius: 2,
        backgroundColor: "#C8D1C4",
    },

    majorTick: {
        height: 23,
        width: 3,
    },

    activeTick: {
        backgroundColor: "#8DA781",
    },

    selectedTick: {
        width: 5,
        height: 36,
        backgroundColor: "#3D622C",
    },

    tickLabel: {
        width: 28,
        fontSize: 10,
        textAlign: "center",
        color: "#666666",
        marginTop: 7,
    },

    selectedLabel: {
        color: "#315A29",
        fontWeight: "800",
    },

    description: {
        fontSize: 11,
        color: "#666666",
        textAlign: "center",
        marginTop: 8,
    },

});