export const calculateDistance = (lat1, lon1, lat2, lon2) => {
    // Haversine formula to calculate distance between two points
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in meters
  };
  
  export const calculateSpeedStats = (locations) => {
    if (locations.length < 2) {
      return { maxSpeed: 0, avgSpeed: 0 };
    }
    
    let maxSpeed = 0;
    let totalSpeed = 0;
    let validSpeedCount = 0;
    
    locations.forEach(location => {
      if (location.speed !== null && location.speed !== undefined && location.speed > 0) {
        const speedMps = location.speed; // m/s
        const speedKph = speedMps * 3.6; // Convert to km/h
        
        if (speedKph > maxSpeed) {
          maxSpeed = speedKph;
        }
        
        totalSpeed += speedKph;
        validSpeedCount++;
      }
    });
    
    const avgSpeed = validSpeedCount > 0 ? totalSpeed / validSpeedCount : 0;
    
    return { maxSpeed, avgSpeed };
  };
  
  export const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${meters.toFixed(0)} m`;
    } else {
      return `${(meters / 1000).toFixed(2)} km`;
    }
  };
  
  export const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`;
    } else if (mins > 0) {
      return `${mins}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };
  
  export const formatSpeed = (kph) => {
    return `${kph.toFixed(1)} km/h`;
  };