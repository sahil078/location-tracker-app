import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

const LOCATION_TASK_NAME = 'background-location-task';

let locationCallback = null;

export const requestPermissions = async () => {
  const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
  
  if (foregroundStatus === 'granted') {
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    
    if (backgroundStatus === 'granted') {
      return true;
    }
  }
  
  return false;
};

export const startLocationTracking = (callback) => {
  locationCallback = callback;
  
  Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.Balanced,
    timeInterval: 5000,
    distanceInterval: 10,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'Location Tracking',
      notificationBody: 'Tracking your location in the background',
      notificationColor: '#2196F3',
    },
  });
};

export const stopLocationTracking = () => {
  locationCallback = null;
  Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
};

TaskManager.defineTask(LOCATION_TASK_NAME, ({ data, error }) => {
  if (error) {
    console.error('Location tracking error:', error);
    return;
  }
  
  if (data && data.locations && data.locations.length > 0 && locationCallback) {
    const location = data.locations[0];
    locationCallback({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      altitude: location.coords.altitude,
      speed: location.coords.speed,
      time: location.timestamp
    });
  }
});

export const getCurrentLocation = async () => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      altitude: location.coords.altitude,
      speed: location.coords.speed,
      time: location.timestamp
    };
  } catch (error) {
    console.error('Error getting current location:', error);
    return null;
  }
};