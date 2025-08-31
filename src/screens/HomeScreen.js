import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTrips } from '../contexts/TripsContext';
import StatCard from '../components/StatCard';
import TripCard from '../components/TripCard';
import { MaterialIcons } from '@expo/vector-icons';
import { formatDistance, formatDuration } from '../utils/locationUtils';

const HomeScreen = ({ navigation }) => {
  const { trips, isLoading } = useTrips();
  const [summary, setSummary] = useState({
    totalDistance: 0,
    totalDuration: 0,
    tripCount: 0,
    avgSpeed: 0
  });

  useEffect(() => {
    if (trips.length > 0) {
      const totalDistance = trips.reduce((sum, trip) => sum + (trip.distance || 0), 0);
      const totalDuration = trips.reduce((sum, trip) => sum + (trip.duration || 0), 0);
      const tripCount = trips.length;
      const avgSpeed = trips.reduce((sum, trip) => sum + (trip.avg_speed || 0), 0) / tripCount;

      setSummary({
        totalDistance,
        totalDuration,
        tripCount,
        avgSpeed: avgSpeed || 0
      });
    }
  }, [trips]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Tracking Summary</Text>
      
      <View style={styles.statsRow}>
        <StatCard
          title="Total Distance"
          value={formatDistance(summary.totalDistance).split(' ')[0]}
          unit={formatDistance(summary.totalDistance).split(' ')[1]}
          icon={<MaterialIcons name="distance" size={24} color="#2196F3" />}
        />
        <StatCard
          title="Total Trips"
          value={summary.tripCount.toString()}
          unit="trips"
          icon={<MaterialIcons name="list-alt" size={24} color="#2196F3" />}
        />
      </View>
      
      <View style={styles.statsRow}>
        <StatCard
          title="Total Time"
          value={formatDuration(summary.totalDuration).split(' ')[0]}
          unit={formatDuration(summary.totalDuration).split(' ')[1]}
          icon={<MaterialIcons name="timer" size={24} color="#2196F3" />}
        />
        <StatCard
          title="Avg Speed"
          value={summary.avgSpeed.toFixed(1)}
          unit="km/h"
          icon={<MaterialIcons name="speed" size={24} color="#2196F3" />}
        />
      </View>
      
      <Text style={styles.subtitle}>Recent Trips</Text>
      
      {trips.slice(0, 3).map(trip => (
        <TripCard
          key={trip.id}
          trip={trip}
          onPress={() => navigation.navigate('HistoryStack', { 
            screen: 'TripDetail', 
            params: { tripId: trip.id } 
          })}
        />
      ))}
      
      {trips.length === 0 && (
        <View style={styles.emptyState}>
          <MaterialIcons name="location-off" size={48} color="lightgray" />
          <Text style={styles.emptyText}>No trips recorded yet</Text>
          <Text style={styles.emptySubtext}>Start tracking to see your trips here</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: 'gray',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'lightgray',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default HomeScreen;