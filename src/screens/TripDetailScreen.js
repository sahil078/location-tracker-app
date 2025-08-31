import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Share } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import { Button, Card, Divider } from 'react-native-paper';
import { getTrip, getLocationsForTrip, exportTripData } from '../services/database';
import { formatDistance, formatDuration, formatSpeed } from '../utils/locationUtils';
import StatCard from '../components/StatCard';
import { MaterialIcons } from '@expo/vector-icons';

const TripDetailScreen = ({ route, navigation }) => {
  const { tripId } = route.params;
  const [trip, setTrip] = useState(null);
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTripData();
  }, [tripId]);

  const loadTripData = async () => {
    try {
      setIsLoading(true);
      const tripData = await getTrip(tripId);
      const locationsData = await getLocationsForTrip(tripId);
      
      setTrip(tripData);
      setLocations(locationsData);
    } catch (error) {
      console.error('Error loading trip data:', error);
      Alert.alert('Error', 'Failed to load trip data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportTripData(tripId);
      
      // Create a JSON string of the data
      const jsonString = JSON.stringify(data, null, 2);
      
      // Share the data
      Share.share({
        title: `Export of ${trip.name || 'Trip'}`,
        message: jsonString,
      });
    } catch (error) {
      console.error('Error exporting trip:', error);
      Alert.alert('Error', 'Failed to export trip data');
    }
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

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading trip details...</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.center}>
        <Text>Trip not found</Text>
      </View>
    );
  }

  const startDate = new Date(trip.start_time);
  const endDate = trip.end_time ? new Date(trip.end_time) : null;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{trip.name || 'Unnamed Trip'}</Text>
      
      <MapView
        style={styles.map}
        region={regionFromLocations(locations)}
        scrollEnabled={true}
        zoomEnabled={true}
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
            coordinate={locations[0]}
            title="Start point"
            pinColor="green"
          />
        )}
        {locations.length > 0 && (
          <Marker
            coordinate={locations[locations.length - 1]}
            title="End point"
          />
        )}
      </MapView>
      
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Trip Information</Text>
          
          <View style={styles.infoRow}>
            <MaterialIcons name="calendar-today" size={20} color="#666" />
            <Text style={styles.infoText}>
              {startDate.toLocaleDateString()}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <MaterialIcons name="access-time" size={20} color="#666" />
            <Text style={styles.infoText}>
              {startDate.toLocaleTimeString()} - {endDate ? endDate.toLocaleTimeString() : 'Ongoing'}
            </Text>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.statsRow}>
            <StatCard
              title="Distance"
              value={formatDistance(trip.distance || 0).split(' ')[0]}
              unit={formatDistance(trip.distance || 0).split(' ')[1]}
              icon={<MaterialIcons name="distance" size={20} color="#2196F3" />}
            />
            <StatCard
              title="Duration"
              value={formatDuration(trip.duration || 0).split(' ')[0]}
              unit={formatDuration(trip.duration || 0).split(' ')[1]}
              icon={<MaterialIcons name="timer" size={20} color="#2196F3" />}
            />
          </View>
          
          <View style={styles.statsRow}>
            <StatCard
              title="Avg Speed"
              value={formatSpeed(trip.avg_speed || 0).split(' ')[0]}
              unit={formatSpeed(trip.avg_speed || 0).split(' ')[1]}
              icon={<MaterialIcons name="speed" size={20} color="#2196F3" />}
            />
            <StatCard
              title="Max Speed"
              value={formatSpeed(trip.max_speed || 0).split(' ')[0]}
              unit={formatSpeed(trip.max_speed || 0).split(' ')[1]}
              icon={<MaterialIcons name="fast-forward" size={20} color="#2196F3" />}
            />
          </View>
          
          <Button 
            mode="outlined" 
            onPress={handleExport}
            style={styles.exportButton}
            icon="export"
          >
            Export Trip Data
          </Button>
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Location Points</Text>
          <Text style={styles.pointsText}>
            {locations.length} points recorded
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    margin: 16,
  },
  map: {
    height: 300,
    margin: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  card: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 16,
  },
  divider: {
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  exportButton: {
    marginTop: 8,
  },
  pointsText: {
    fontSize: 16,
    color: 'gray',
  },
});

export default TripDetailScreen;