import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useKeepAwake } from 'expo-keep-awake';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function DashboardScreen({ route, navigation }) {
    useKeepAwake(); // Keep screen on while on this screen
    const { busId, driverId, busNumber } = route.params; // Get new params
    const [isTracking, setIsTracking] = useState(false);
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const subscriptionRef = useRef(null);

    useEffect(() => {
        return () => {
            // Cleanup on unmount
            stopLocationUpdates();
        };
    }, []);

    const startTrip = async () => {
        try {
            const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
            if (foregroundStatus !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                Alert.alert('Permission Denied', 'Location permission is required to track the bus.');
                return;
            }

            // Optional: Request background permissions if needed for background tracking
            // const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();

            setIsTracking(true);
            setErrorMsg(null);

            subscriptionRef.current = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 5000, // Update every 5 seconds
                    distanceInterval: 10, // Update every 10 meters
                },
                (newLocation) => {
                    setLocation(newLocation);
                    updateFirebase(newLocation);
                }
            );
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Failed to start tracking: ' + err.message);
            setIsTracking(false);
        }
    };

    const stopTrip = async () => {
        stopLocationUpdates();
        setIsTracking(false);
        setLocation(null);

        // Update status to completed in Firebase
        try {
            await setDoc(doc(db, "liveLocation", busId), {
                busId: busId,
                status: "completed",
                lastUpdated: serverTimestamp()
            }, { merge: true });
            Alert.alert('Trip Ended', 'The trip has been marked as completed.');
        } catch (err) {
            console.error("Error updating status:", err);
            Alert.alert('Error', 'Failed to update trip status.');
        }
    };

    const stopLocationUpdates = () => {
        if (subscriptionRef.current) {
            subscriptionRef.current.remove();
            subscriptionRef.current = null;
        }
    };

    const updateFirebase = async (loc) => {
        try {
            const data = {
                busId: busId,
                busNumber: busNumber, // Use the passed Bus Number
                driverId: driverId,   // Add Driver ID
                lat: loc.coords.latitude,
                lng: loc.coords.longitude,
                speed: loc.coords.speed || 0, // Speed in m/s
                lastUpdated: serverTimestamp(),
                status: "running"
            };

            await setDoc(doc(db, "liveLocation", busId), data);
        } catch (err) {
            console.error("Firebase Update Error:", err);
        }
    };

    const handleLogout = () => {
        if (isTracking) {
            Alert.alert(
                'Trip in Progress',
                'Please stop the trip before logging out.',
                [{ text: 'OK' }]
            );
            return;
        }
        navigation.replace('Login');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.busIdText}>Bus: {busNumber}</Text>
                    <Text style={styles.driverIdText}>ID: {driverId}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: isTracking ? '#4CAF50' : '#F44336' }]}>
                    <Text style={styles.statusText}>{isTracking ? 'GPS ON' : 'GPS OFF'}</Text>
                </View>
            </View>

            <View style={styles.content}>
                {location && (
                    <View style={styles.infoContainer}>
                        <Text style={styles.infoText}>Lat: {location.coords.latitude.toFixed(4)}</Text>
                        <Text style={styles.infoText}>Lng: {location.coords.longitude.toFixed(4)}</Text>
                        <Text style={styles.infoText}>Speed: {(location.coords.speed || 0).toFixed(1)} m/s</Text>
                    </View>
                )}

                {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

                <View style={styles.buttonContainer}>
                    {!isTracking ? (
                        <TouchableOpacity style={[styles.button, styles.startButton]} onPress={startTrip}>
                            <Text style={styles.buttonText}>START TRIP</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={[styles.button, styles.stopButton]} onPress={stopTrip}>
                            <Text style={styles.buttonText}>STOP TRIP</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
                        <Text style={styles.buttonText}>LOGOUT</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    busIdText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    driverIdText: {
        fontSize: 14,
        color: '#bbb',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    statusText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    infoContainer: {
        marginBottom: 40,
        alignItems: 'center',
    },
    infoText: {
        color: '#bbb',
        fontSize: 18,
        marginBottom: 5,
    },
    errorText: {
        color: '#F44336',
        marginBottom: 20,
    },
    buttonContainer: {
        width: '100%',
        gap: 20,
    },
    button: {
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        width: '100%',
    },
    startButton: {
        backgroundColor: '#4CAF50',
    },
    stopButton: {
        backgroundColor: '#F44336',
    },
    logoutButton: {
        backgroundColor: '#555',
        marginTop: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
});
