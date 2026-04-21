import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen({ navigation }) {
    const [busId, setBusId] = useState('');
    const [driverId, setDriverId] = useState('');
    const [busNumber, setBusNumber] = useState('');

    const handleLogin = () => {
        if (!busId.trim() || !driverId.trim() || !busNumber.trim()) {
            Alert.alert('Error', 'Please fill in all fields (Driver ID, Bus ID, Bus Number)');
            return;
        }
        // Pass all IDs to dashboard
        navigation.replace('Dashboard', {
            busId: busId.trim(),
            driverId: driverId.trim(),
            busNumber: busNumber.trim()
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.title}>Driver Login</Text>
                <Text style={styles.subtitle}>Enter trip details to start</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Driver ID (e.g. DRIVER_01)"
                    placeholderTextColor="#888"
                    value={driverId}
                    onChangeText={setDriverId}
                    autoCapitalize="characters"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Bus ID (System ID)"
                    placeholderTextColor="#888"
                    value={busId}
                    onChangeText={setBusId}
                    autoCapitalize="characters"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Bus Number (Public Plate No)"
                    placeholderTextColor="#888"
                    value={busNumber}
                    onChangeText={setBusNumber}
                    autoCapitalize="characters"
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Login</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212', // Dark theme background
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        alignItems: 'center', // Center content horizontally
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#bbbbbb',
        marginBottom: 40,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#1e1e1e',
        color: '#ffffff',
        padding: 15,
        borderRadius: 8,
        fontSize: 18,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    button: {
        backgroundColor: '#2196F3',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
