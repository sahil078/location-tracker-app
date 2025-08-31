import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import { Button, Card, TextInput } from 'react-native-paper';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { requestPermissions } from '../services/location';
import { formatDistance, formatDuration, formatSpeed } from '../utils/locationUtils';
import StatCard from '../components/StatCard';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location'; // Import Expo Location API

const TrackingScreen = () => {
  const [tripName, setTripName] = useState('');
  const [hasPermissions, setHasPermissions] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [mapRegion, setMapRegion] = useState(null); // Initialize as null
  
  const { isTracking, locations, stats, startTracking, stopTracking } = useLocationTracking();

  useEffect(() => {
    checkPermissions();
    getCurrentLocation(); 
  }, []);

  const checkPermissions = async () => {
    const granted = await requestPermissions();
    setHasPermissions(granted);

    if (!granted) {
      Alert.alert(
        'Permissions Required',
        'This app needs location permissions to track your trips. Please enable them in settings.',
        [{ text: 'OK' }]
      );
        }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Location permission not granted');
        Alert.alert(
          'Permissions Required',
          'Location permissions are required for this app. Please enable them in settings.',
          [{ text: 'OK' }]
        );
        return;
      }

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest, // Use the highest accuracy for better results
      });

      console.log('Current Location:', coords.latitude, coords.longitude); // Log latitude and longitude

      setMapRegion({
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.error('Error fetching current location:', error);
    }
  };

  useEffect(() => {
    if (locations.length > 0) {
      const region = regionFromLocations(locations);
      setMapRegion(region);
    }
  }, [locations]);

  const handleStartTracking = async () => {
    if (!hasPermissions) {
      await checkPermissions();
      return;
    }
    
    if (tripName.trim()) {
      startTracking(tripName);
    } else {
      startTracking();
    }
    console.log('Started tracking with trip name:', tripName)

  };

  const handleStopTracking = () => {
    stopTracking();
    setTripName('');
  };

  const regionFromLocations = (locs) => {
    if (locs.length === 0) {
      return {
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
    }
    
    let minLat = locs[0].latitude;
    let maxLat = locs[0].latitude;
    let minLng = locs[0].longitude;
    let maxLng = locs[0].longitude;
    
    locs.forEach(loc => {
      minLat = Math.min(minLat, loc.latitude);
      maxLat = Math.max(maxLat, loc.latitude);
      minLng = Math.min(minLng, loc.longitude);
      maxLng = Math.max(maxLng, loc.longitude);
    });
    
    const latitude = (minLat + maxLat) / 2;
    const longitude = (minLng + maxLng) / 2;
    const latitudeDelta = (maxLat - minLat) * 1.5;
    const longitudeDelta = (maxLng - minLng) * 1.5;
    
    return {
      latitude,
      longitude,
      latitudeDelta: Math.max(0.01, latitudeDelta),
      longitudeDelta: Math.max(0.01, longitudeDelta),
    };
  };

  if (!hasPermissions) {
    return (
      <View style={styles.center}>
        <Text>Location permissions are required for this app.</Text>
        <Button mode="contained" onPress={checkPermissions} style={styles.button}>
          Request Permissions
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={mapRegion} // Use the updated mapRegion
        showsUserLocation={true}
        followsUserLocation={isTracking}
      >
        {locations.length > 0 && (
          <Polyline
            coordinates={locations}
            strokeColor="#2196F3"
            strokeWidth={4}
          />
        )}
        {locations.length > 0 && (
          <Marker
            coordinate={locations[locations.length - 1]}
            title="End point"
          />
        )}
      </MapView>
      
      <View style={styles.controls}>
        {!isTracking ? (
          <Card style={styles.card}>
            <Card.Content>
              <TextInput
                label="Trip Name (optional)"
                value={tripName}
                onChangeText={setTripName}
                style={styles.input}
              />
              <Button 
                mode="contained" 
                onPress={handleStartTracking}
                style={styles.button}
                icon="play"
              >
                Start Tracking
              </Button>
            </Card.Content>
          </Card>
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.trackingText}>Currently tracking...</Text>
              
              <View style={styles.statsRow}>
                <StatCard
                  title="Distance"
                  value={formatDistance(stats.distance).split(' ')[0]}
                  unit={formatDistance(stats.distance).split(' ')[1]}
                  icon={<MaterialIcons name="distance" size={20} color="#2196F3" />}
                />
                <StatCard
                  title="Duration"
                  value={formatDuration(stats.duration).split(' ')[0]}
                  unit={formatDuration(stats.duration).split(' ')[1]}
                  icon={<MaterialIcons name="timer" size={20} color="#2196F3" />}
                />
              </View>
              
              <View style={styles.statsRow}>
                <StatCard
                  title="Avg Speed"
                  value={formatSpeed(stats.avgSpeed).split(' ')[0]}
                  unit={formatSpeed(stats.avgSpeed).split(' ')[1]}
                  icon={<MaterialIcons name="speed" size={20} color="#2196F3" />}
                />
                <StatCard
                  title="Max Speed"
                  value={formatSpeed(stats.maxSpeed).split(' ')[0]}
                  unit={formatSpeed(stats.maxSpeed).split(' ')[1]}
                  icon={<MaterialIcons name="fast-forward" size={20} color="#2196F3" />}
                />
              </View>
              
              <Button 
                mode="contained" 
                onPress={handleStopTracking}
                style={styles.stopButton}
                icon="stop"
              >
                Stop Tracking
              </Button>
            </Card.Content>
          </Card>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  card: {
    padding: 8,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginTop: 8,
  },
  stopButton: {
    marginTop: 16,
    backgroundColor: '#f44336',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  trackingText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});

export default TrackingScreen;