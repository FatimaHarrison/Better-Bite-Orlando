import { useState } from "react";

import {
    View,
    Text,
    Pressable,
} from "react-native";

import MapView, { Marker } from "react-native-maps";

import BBOIcon from "@/components/BBOIcon";

import { styles } from "@/styles/locationMapStyles";


// Shared location interface

export interface MapLocation {
    id: string | number | null;
    name: string | null;
    latitude: number | null;
    longitude: number | null;
    distanceMiles?: number;
}


// Map properties

export interface LocationMapProps<T extends MapLocation> {

    locations: T[];

    getColor: (location: T) => string;

    onSelect: (location: T) => void;

    legend?: {
        label: string;
        color: string;
    }[];

    isFavorite?: (location: T) => boolean;

    onToggleFavorite?: (location: T) => void;

    favoriteDisabled?: (location: T) => boolean;

}


export default function LocationMap<T extends MapLocation>({

    locations,
    getColor,
    onSelect,
    legend,
    isFavorite,
    onToggleFavorite,
    favoriteDisabled,

}: LocationMapProps<T>) {

    const [expanded, setExpanded] = useState(true);

    const [selected, setSelected] =
        useState<T | null>(null);


    // Validate location coordinates

    const markers = locations.flatMap((location, index) => {

        const { latitude, longitude } = location;

        if (
            typeof latitude !== "number" ||
            typeof longitude !== "number" ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180
        ) {
            return [];
        }

        return [{
            location,
            coordinate: { latitude, longitude },
            key: `${location.id}-${index}`,
        }];

    });


    if (markers.length === 0) return null;

    // Native maps require a configured Google Maps key
// in standalone Android builds.

if (
    process.env.EXPO_PUBLIC_ENABLE_NATIVE_MAPS === "false"
) {
    return null;
}



    // Calculate initial map region

    const latitudes = markers.map(
        (marker) => marker.coordinate.latitude
    );

    const longitudes = markers.map(
        (marker) => marker.coordinate.longitude
    );

    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);

    const minLon = Math.min(...longitudes);
    const maxLon = Math.max(...longitudes);

    const initialRegion = {

        latitude: (minLat + maxLat) / 2,

        longitude: (minLon + maxLon) / 2,

        latitudeDelta: Math.max(
            (maxLat - minLat) * 1.5,
            0.025
        ),

        longitudeDelta: Math.max(
            (maxLon - minLon) * 1.5,
            0.025
        ),

    };


    // Selected location

    const selectedLocation =
        selected && locations.includes(selected)
            ? selected
            : null;


    const saved = selectedLocation
        ? isFavorite?.(selectedLocation) ?? false
        : false;


    const heartDisabled = selectedLocation
        ? favoriteDisabled?.(selectedLocation) ?? false
        : true;


    return (

        <View style={styles.container}>

            {/* Map header */}

            <View style={styles.header}>

                <View style={styles.titleRow}>

                    <BBOIcon
                        name="location"
                        size={22}
                    />

                    <Text style={styles.title}>
                        Location Map
                    </Text>

                </View>

                <Pressable

                    style={styles.toggleButton}

                    onPress={() =>
                        setExpanded((previous) => !previous)
                    }

                    accessibilityRole="button"

                    accessibilityState={{ expanded }}

                >

                    <Text style={styles.toggleText}>
                        {expanded ? "Hide Map" : "Show Map"}
                    </Text>

                </Pressable>

            </View>


            {expanded && (

                <>

                    {/* Interactive map */}

                    <View style={styles.mapContainer}>

                        <MapView

                            style={styles.map}

                            initialRegion={initialRegion}

                            userInterfaceStyle="light"

                            moveOnMarkerPress={false}

                            zoomEnabled
                            zoomControlEnabled
                            scrollEnabled

                            rotateEnabled={false}
                            pitchEnabled={false}

                            showsCompass={false}
                            showsUserLocation={false}
                            toolbarEnabled={false}

                        >

                            {markers.map((marker) => (

                                <Marker

                                    key={marker.key}

                                    coordinate={marker.coordinate}

                                    anchor={{
                                        x: 0.5,
                                        y: 0.5,
                                    }}

                                    tracksViewChanges={false}

                                    title={
                                        marker.location.name ||
                                        "Unnamed Location"
                                    }

                                    onPress={() =>
                                        setSelected(marker.location)
                                    }

                                >

                                    <View

                                        collapsable={false}

                                        style={[
                                            styles.markerDot,
                                            {
                                                backgroundColor:
                                                    getColor(marker.location),
                                            },
                                        ]}

                                    />

                                </Marker>

                            ))}

                        </MapView>

                    </View>


                    {/* Map category legend */}

                    {legend && (

                        <View style={styles.legendRow}>

                            {legend.map((item) => (

                                <View
                                    key={item.label}
                                    style={styles.legendItem}
                                >

                                    <View
                                        style={[
                                            styles.legendDot,
                                            {
                                                backgroundColor:
                                                    item.color,
                                            },
                                        ]}
                                    />

                                    <Text style={styles.legendText}>
                                        {item.label}
                                    </Text>

                                </View>

                            ))}

                        </View>

                    )}


                    {/* Map information */}

                    <Text style={styles.mapNote}>

                        {markers.length} locations on map.
                        Tap a marker to explore.

                    </Text>


                    {/* Selected location preview */}

                    {selectedLocation && (

                        <View style={styles.preview}>

                            {/* Name and single favorite heart */}

                            <View style={styles.previewHeader}>

                                <Text style={styles.previewTitle}>

                                    {selectedLocation.name ||
                                        "Unnamed Location"}

                                </Text>

                                {onToggleFavorite && (

                                    <Pressable

                                        style={[
                                            styles.favoriteButton,
                                            heartDisabled && {
                                                opacity: 0.5,
                                            },
                                        ]}

                                        disabled={heartDisabled}

                                        onPress={() =>
                                            onToggleFavorite(
                                                selectedLocation
                                            )
                                        }

                                        accessibilityRole="button"

                                        accessibilityLabel={
                                            saved
                                                ? "Remove from favorites"
                                                : "Add to favorites"
                                        }

                                        accessibilityState={{
                                            selected: saved,
                                            disabled: heartDisabled,
                                        }}

                                    >

                                        <BBOIcon
                                            name={
                                                saved
                                                    ? "heartFill"
                                                    : "heart"
                                            }
                                            size={24}
                                            color="#C64040"
                                        />

                                    </Pressable>

                                )}

                            </View>


                            {/* Distance */}

                            {typeof selectedLocation.distanceMiles
                                === "number" && (

                                <Text style={styles.previewDistance}>

                                    {selectedLocation.distanceMiles.toFixed(1)}
                                    {" miles away"}

                                </Text>

                            )}


                            {/* View Full Details */}

                            <Pressable

                                style={styles.detailsButton}

                                onPress={() =>
                                    onSelect(selectedLocation)
                                }

                                accessibilityRole="button"

                            >

                                <BBOIcon
                                    name="info"
                                    size={18}
                                    color="#FFFFFF"
                                />

                                <Text style={styles.detailsText}>
                                    View Full Details
                                </Text>

                            </Pressable>

                        </View>

                    )}

                </>

            )}

        </View>

    );

}