import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Switch } from 'react-native';
import { Card, Button, List } from 'react-native-paper';
import { initDatabase } from '../services/database';
import { useTrips } from '../contexts/TripsContext';

const SettingsScreen = () => {
  const [highAccuracy, setHighAccuracy] = useState(false);
  const [batteryOptimization, setBatteryOptimization] = useState(true);
  const { loadTrips } = useTrips();

  const handleResetDatabase = () => {
    Alert.alert(
      'Reset Database',
      'This will delete all your trips and location data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: async () => {
            try {
              // This is a simplified approach - in a real app you'd want to 
              // properly handle database recreation
              Alert.alert('Info', 'Please restart the app to reset the database');
            } catch (error) {
              console.error('Error resetting database:', error);
              Alert.alert('Error', 'Failed to reset database');
            }
          }
        }
      ]
    );
  };

  const handleExportAllData = () => {
    Alert.alert('Info', 'This feature would export all your trip data in a real implementation');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Tracking Preferences</Text>
          
          <List.Item
            title="High Accuracy Mode"
            description="Uses more battery but provides more precise location data"
            right={() => (
              <Switch
                value={highAccuracy}
                onValueChange={setHighAccuracy}
              />
            )}
          />
          
          <List.Item
            title="Battery Optimization"
            description="Reduces location updates when device is stationary"
            right={() => (
              <Switch
                value={batteryOptimization}
                onValueChange={setBatteryOptimization}
              />
            )}
          />
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <Button 
            mode="outlined" 
            onPress={handleExportAllData}
            style={styles.button}
            icon="database-export"
          >
            Export All Data
          </Button>
          
          <Button 
            mode="outlined" 
            onPress={handleResetDatabase}
            style={styles.button}
            icon="database-remove"
            color="#f44336"
          >
            Reset All Data
          </Button>
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>
            Location Tracker v1.0.0
          </Text>
          <Text style={styles.aboutSubtext}>
            Built with React Native and Expo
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  button: {
    marginVertical: 8,
  },
  aboutText: {
    fontSize: 16,
    marginBottom: 4,
  },
  aboutSubtext: {
    fontSize: 14,
    color: 'gray',
  },
});

export default SettingsScreen;