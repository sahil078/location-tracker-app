import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTrips, deleteTrip } from '../services/database';

const TripsContext = createContext();

export const useTrips = () => {
  const context = useContext(TripsContext);
  if (!context) {
    throw new Error('useTrips must be used within a TripsProvider');
  }
  return context;
};

export const TripsProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrips = async () => {
    try {
      setIsLoading(true);
      const tripsData = await getTrips();
      setTrips(tripsData);
    } catch (error) {
      console.error('Error loading trips:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeTrip = async (id) => {
    try {
      await deleteTrip(id);
      await loadTrips(); // Reload trips after deletion
    } catch (error) {
      console.error('Error deleting trip:', error);
      throw error;
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);
  
  const value = {
    trips,
    isLoading,
    loadTrips,
    removeTrip
  };

  return (
    <TripsContext.Provider value={value}>
      {children}
    </TripsContext.Provider>
  );
};