import { fromLonLat } from 'ol/proj';
import { kenyanCounties } from '../data/kenyanCounties';

export interface Coordinates {
  longitude: number;
  latitude: number;
}

export interface CountyLocation {
  coordinates: Coordinates;
  boundingBox: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
}

export const DEFAULT_COORDINATES: Coordinates = {
  longitude: -98.5795,
  latitude: 39.8283
};

export const getCountyCoordinates = (countyName: string): CountyLocation | null => {
  const county = kenyanCounties.find(c => c.name === countyName);
  if (!county) return null;
  
  // Create a bounding box around the county coordinates
  // This is a simplified approach - in a real app you'd have actual county boundaries
  const { latitude, longitude } = county.coordinates;
  const buffer = 0.1; // Rough buffer around the center point
  
  return {
    coordinates: county.coordinates,
    boundingBox: [
      longitude - buffer, // minLon
      latitude - buffer,  // minLat
      longitude + buffer, // maxLon
      latitude + buffer   // maxLat
    ]
  };
};

export const getUserLocation = (): Promise<Coordinates> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        console.warn('Error getting location:', error.message);
        resolve(DEFAULT_COORDINATES);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  });
};