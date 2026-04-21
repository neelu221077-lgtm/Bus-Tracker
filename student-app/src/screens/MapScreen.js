import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Alert, ActivityIndicator, Image } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

const { width, height } = Dimensions.get('window');

// Haversine formula to calculate distance in KM
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

export default function MapScreen({ route, navigation }) {
    const { busId } = route.params;
    const [busData, setBusData] = useState(null);
    const [studentLocation, setStudentLocation] = useState(null);
    const [distance, setDistance] = useState(null);
    const [lastUpdatedText, setLastUpdatedText] = useState('Checking...');
    const [isOutdated, setIsOutdated] = useState(false);
    const mapRef = useRef(null);

    useEffect(() => {
        // 1. Get student location permission
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Location permission is required to show distance.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setStudentLocation(location);
        })();

        // 2. Subscribe to Firebase live data
        const unsub = onSnapshot(doc(db, 'liveLocation', busId), (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setBusData(data);
            } else {
                Alert.alert('Error', 'Bus location data not found.');
                navigation.goBack();
            }
        });

        return () => unsub();
    }, []);

    // Timer logic for "Last Updated" and 10s cutoff
    useEffect(() => {
        const interval = setInterval(() => {
            if (!busData || !busData.lastUpdated) return;

            const now = Date.now();
            const updatedTime = busData.lastUpdated.toMillis();
            const diffSeconds = Math.floor((now - updatedTime) / 1000);

            if (diffSeconds > 10) {
                setIsOutdated(true);
                setLastUpdatedText('Bus location outdated');
            } else {
                setIsOutdated(false);
                setLastUpdatedText(`Last updated: ${diffSeconds} seconds ago`);
            }

            // Calculate distance if both locations are available
            if (studentLocation && busData) {
                const dist = getDistance(
                    studentLocation.coords.latitude,
                    studentLocation.coords.longitude,
                    busData.lat,
                    busData.lng
                );
                setDistance(dist.toFixed(2));
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [busData, studentLocation]);

    if (!busData) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4CAF50" />
                <Text style={styles.loadingText}>Connecting to Bus GPS...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={{
                    latitude: busData.lat,
                    longitude: busData.lng,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }}
            >
                {!isOutdated && (
                    <Marker
                        coordinate={{ latitude: busData.lat, longitude: busData.lng }}
                        title={busId}
                        description="Live Bus Location"
                    >
                        <MaterialCommunityIcons name="bus" size={25} color="#E65100" />
                    </Marker>
                )}
            </MapView>

            <View style={styles.infoBox}>
                <Text style={styles.title}>Live Bus Map</Text>
                <Text style={[styles.status, isOutdated ? styles.outdated : styles.active]}>
                    {lastUpdatedText}
                </Text>

                {distance && (
                    <View style={styles.distanceRow}>
                        <Text style={styles.label}>Distance from Stop:</Text>
                        <Text style={styles.value}>{distance} KM</Text>
                    </View>
                )}

                {isOutdated && (
                    <View style={styles.errorOverlay}>
                        <Text style={styles.errorText}>No real-time signal from bus</Text>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    infoBox: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#333',
    },
    status: {
        fontSize: 14,
        marginBottom: 15,
    },
    active: {
        color: '#4CAF50',
    },
    outdated: {
        color: '#F44336',
        fontWeight: 'bold',
    },
    distanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    label: {
        fontSize: 16,
        color: '#666',
    },
    value: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2196F3',
    },
    errorOverlay: {
        marginTop: 10,
        backgroundColor: '#FFEBEE',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    errorText: {
        color: '#C62828',
        fontSize: 12,
    }
});
