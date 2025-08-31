import * as SQLite from 'expo-sqlite';

// Open database asynchronously
let db = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('locations.db');
    
    // Enable foreign key support
    await db.execAsync('PRAGMA foreign_keys = ON;');
    
    // Create trips table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        distance REAL DEFAULT 0,
        duration INTEGER DEFAULT 0,
        max_speed REAL DEFAULT 0,
        avg_speed REAL DEFAULT 0
      );
    `);
    
    // Create locations table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY NOT NULL,
        trip_id INTEGER,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        accuracy REAL,
        altitude REAL,
        speed REAL,
        time INTEGER NOT NULL,
        FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE
      );
    `);
    
    console.log('Database initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const addTrip = async (name, startTime) => {
  try {
    const result = await db.runAsync(
      'INSERT INTO trips (name, start_time) VALUES (?, ?);',
      [name, startTime]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding trip:', error);
    throw error;
  }
};

export const updateTrip = async (id, endTime, distance, duration, maxSpeed, avgSpeed) => {
  try {
    const result = await db.runAsync(
      `UPDATE trips 
       SET end_time = ?, distance = ?, duration = ?, max_speed = ?, avg_speed = ?
       WHERE id = ?;`,
      [endTime, distance, duration, maxSpeed, avgSpeed, id]
    );
    return result.changes;
  } catch (error) {
    console.error('Error updating trip:', error);
    throw error;
  }
};

export const addLocation = async (tripId, latitude, longitude, accuracy, altitude, speed, time) => {
  try {
    const result = await db.runAsync(
      `INSERT INTO locations (trip_id, latitude, longitude, accuracy, altitude, speed, time)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [tripId, latitude, longitude, accuracy, altitude, speed, time]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding location:', error);
    throw error;
  }
};

export const getTrips = async () => {
  try {
    const result = await db.getAllAsync('SELECT * FROM trips ORDER BY start_time DESC;');
    return result;
  } catch (error) {
    console.error('Error getting trips:', error);
    throw error;
  }
};

export const getTrip = async (id) => {
  try {
    const result = await db.getFirstAsync('SELECT * FROM trips WHERE id = ?;', [id]);
    return result;
  } catch (error) {
    console.error('Error getting trip:', error);
    throw error;
  }
};

export const getLocationsForTrip = async (tripId) => {
  try {
    const result = await db.getAllAsync(
      'SELECT * FROM locations WHERE trip_id = ? ORDER BY time;',
      [tripId]
    );
    return result;
  } catch (error) {
    console.error('Error getting locations:', error);
    throw error;
  }
};

export const deleteTrip = async (id) => {
  try {
    // First delete locations (cascade should handle this, but we'll do it explicitly)
    await db.runAsync('DELETE FROM locations WHERE trip_id = ?;', [id]);
    
    // Then delete the trip
    const result = await db.runAsync('DELETE FROM trips WHERE id = ?;', [id]);
    return result.changes;
  } catch (error) {
    console.error('Error deleting trip:', error);
    throw error;
  }
};

export const exportTripData = async (tripId) => {
  try {
    const trip = await getTrip(tripId);
    const locations = await getLocationsForTrip(tripId);
    
    return {
      trip,
      locations
    };
  } catch (error) {
    console.error('Error exporting trip data:', error);
    throw error;
  }
};