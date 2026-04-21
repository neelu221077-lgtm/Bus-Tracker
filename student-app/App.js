import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

import SearchScreen from './src/screens/SearchScreen';
import MapScreen from './src/screens/MapScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator initialRouteName="Search">
        <Stack.Screen
          name="Search"
          component={SearchScreen}
          options={{ title: 'Student Tracker' }}
        />
        <Stack.Screen
          name="Map"
          component={MapScreen}
          options={{ title: 'Live Location' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
