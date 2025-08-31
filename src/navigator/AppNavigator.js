import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import TrackingScreen from '../screens/TrackingScreen';
import HistoryScreen from '../screens/HistoryScreen';
import TripDetailScreen from '../screens/TripDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function HistoryStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="TripDetail" 
        component={TripDetailScreen} 
        options={{ title: 'Trip Details' }}
      />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = 'home';
            } else if (route.name === 'Tracking') {
              iconName = 'my-location';
            } else if (route.name === 'HistoryStack') {
              iconName = 'history';
            } else if (route.name === 'Settings') {
              iconName = 'settings';
            }

            return <MaterialIcons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#2196F3',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Overview' }}
        />
        <Tab.Screen 
          name="Tracking" 
          component={TrackingScreen} 
          options={{ title: 'Track Trip' }}
        />
        <Tab.Screen 
          name="HistoryStack" 
          component={HistoryStack} 
          options={{ title: 'History', headerShown: false }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen} 
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;