import { useState, useEffect, useRef } from 'react';
import { addLocation, addTrip, updateTrip } from '../services/database';
import { startLocationTracking, stopLocationTracking } from '../services/location';
import { calculateDistance, calculateSpeedStats } from '../utils/locationUtils';

export const useLocationTracking = () => {
    const [isTracking, setIsTracking] = useState(false);
    const [currentTripId, setCurrentTripId] = useState(null);
    const [locations, setLocations] = useState([]);
    const [stats, setStats] = useState({
        distance: 0,
        duration: 0,
        maxSpeed: 0,
        avgSpeed: 0
    });

    const trackingStartTime = useRef(null);
    const prevLocation = useRef(null);

    useEffect(() => {
        return () => {
            if (isTracking) {
                stopTracking();
            }
        };
    }, []);

    const startTracking = async (tripName = 'New Trip') => {
        try {
            const startTime = Date.now();
            trackingStartTime.current = startTime;
            const tripId = await addTrip(tripName, startTime);

            setCurrentTripId(tripId);
            setIsTracking(true);
            setLocations([]);
            setStats({
                distance: 0,
                duration: 0,
                maxSpeed: 0,
                avgSpeed: 0
            });

            startLocationTracking(async (newLocation) => {
                setLocations(prev => {
                    const updatedLocations = [...prev, newLocation];

                    // Calculate distance
                    let distance = stats.distance;
                    if (prev.length > 0) {
                        const lastLocation = prev[prev.length - 1];
                        const segmentDistance = calculateDistance(
                            lastLocation.latitude,
                            lastLocation.longitude,
                            newLocation.latitude,
                            newLocation.longitude
                        );
                        distance += segmentDistance;
                    }

                    // Calculate duration
                    const duration = (Date.now() - trackingStartTime.current) / 1000;

                    // Calculate speed stats
                    const speedStats = calculateSpeedStats([...updatedLocations]);

                    // Update stats
                    setStats({
                        distance,
                        duration,
                        maxSpeed: speedStats.maxSpeed,
                        avgSpeed: speedStats.avgSpeed
                    });

                    // Save location to database
                    addLocation(
                        tripId,
                        newLocation.latitude,
                        newLocation.longitude,
                        newLocation.accuracy,
                        newLocation.altitude,
                        newLocation.speed,
                        newLocation.time
                    ).catch(err => console.error('Error saving location:', err));

                    return updatedLocations;
                });

                console.log('New location received:', {
                    latitude: newLocation.latitude,
                    longitude: newLocation.longitude,
                    accuracy: newLocation.accuracy,
                    time: new Date(newLocation.time).toLocaleTimeString()
                  });
            });
        } catch (error) {
            console.error('Error starting tracking:', error);
        }
    };


    const stopTracking = async () => {
        try {
            stopLocationTracking();
            setIsTracking(false);

            if (currentTripId) {
                await updateTrip(
                    currentTripId,
                    Date.now(),
                    stats.distance,
                    stats.duration,
                    stats.maxSpeed,
                    stats.avgSpeed
                );
            }

            setCurrentTripId(null);
        } catch (error) {
            console.error('Error stopping tracking:', error);
        }
    };

    return {
        isTracking,
        locations,
        stats,
        startTracking,
        stopTracking
    };
};