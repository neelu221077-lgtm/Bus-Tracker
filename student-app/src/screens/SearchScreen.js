import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function SearchScreen({ navigation }) {
    const [busNumber, setBusNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!busNumber.trim()) {
            Alert.alert('Error', 'Please enter a bus number');
            return;
        }

        setLoading(true);
        try {
            const q = query(
                collection(db, 'liveLocation'),
                where('busNumber', '==', busNumber.trim())
            );

            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                Alert.alert('Not Found', 'Bus not available or not running');
            } else {
                const busData = querySnapshot.docs[0].data();
                if (busData.status === 'running') {
                    // navigate with the actual Document ID (busData.busId) not the search input
                    navigation.navigate('Map', { busId: busData.busId });
                } else {
                    Alert.alert('Not Running', 'This bus is currently not in a trip.');
                }
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to search for bus.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.title}>Track Your Bus</Text>
                <Text style={styles.subtitle}>Enter Bus ID to start tracking</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Bus ID (e.g. BUS_23)"
                    placeholderTextColor="#888"
                    value={busNumber}
                    onChangeText={setBusNumber}
                    autoCapitalize="characters"
                />

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleSearch}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>SEARCH BUS</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        alignItems: 'center',
    },
    logo: {
        width: 140,
        height: 140,
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
    },
    input: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        fontSize: 18,
        borderWidth: 1,
        borderColor: '#ddd',
        marginBottom: 20,
        color: '#333',
    },
    button: {
        backgroundColor: '#4CAF50',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 2,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
