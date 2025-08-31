import React from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useTrips } from '../contexts/TripsContext';
import TripCard from '../components/TripCard';

const HistoryScreen = ({ navigation }) => {
  const { trips, isLoading, removeTrip } = useTrips();

  const handleDeleteTrip = (trip) => {
    Alert.alert(
      'Delete Trip',
      `Are you sure you want to delete "${trip.name || 'Unnamed Trip'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => removeTrip(trip.id)
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trip History</Text>
      
      {trips.length > 0 ? (
        <FlatList
          data={trips}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <TripCard
              trip={item}
              onPress={() => navigation.navigate('TripDetail', { tripId: item.id })}
              onDelete={() => handleDeleteTrip(item)}
            />
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No trips recorded yet</Text>
          <Text style={styles.emptySubtext}>Start tracking to see your trips here</Text>
        </View>
      )}
    </View>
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
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: 'gray',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'lightgray',
  },
});

export default HistoryScreen;