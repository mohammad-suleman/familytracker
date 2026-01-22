import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { ref, set, get, push, query, orderByChild, limitToLast, onValue } from 'firebase/database';
import { database } from './firebase';
import { Location as LocationType, LocationHistory, Geofence } from '../types';

const LOCATION_TRACKING_TASK = 'background-location-tracking';

export class LocationService {
  // Request location permissions
  static async requestPermissions(): Promise<boolean> {
    try {
      const { status: foregroundStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (foregroundStatus !== 'granted') {
        return false;
      }

      const { status: backgroundStatus } =
        await Location.requestBackgroundPermissionsAsync();

      return backgroundStatus === 'granted';
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  }

  // Get current location
  static async getCurrentLocation(): Promise<LocationType> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || 0,
        altitude: location.coords.altitude || undefined,
        heading: location.coords.heading || undefined,
        speed: location.coords.speed || undefined,
        timestamp: location.timestamp,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get location');
    }
  }

  // Update user location in Firebase
  static async updateUserLocation(
    userId: string,
    location: LocationType
  ): Promise<void> {
    try {
      // Update current location
      await set(ref(database, `locations/${userId}/current`), location);

      // Add to location history
      const historyRef = ref(database, `locations/${userId}/history`);
      await push(historyRef, location);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update location');
    }
  }

  // Get user location history
  static async getLocationHistory(
    userId: string,
    days: number = 7
  ): Promise<LocationType[]> {
    try {
      const cutoffTime = Date.now() - days * 24 * 60 * 60 * 1000;
      const historyRef = query(
        ref(database, `locations/${userId}/history`),
        orderByChild('timestamp'),
        limitToLast(1000)
      );

      const snapshot = await get(historyRef);

      if (!snapshot.exists()) {
        return [];
      }

      const locations: LocationType[] = [];
      snapshot.forEach((child) => {
        const loc = child.val() as LocationType;
        if (loc.timestamp >= cutoffTime) {
          locations.push(loc);
        }
      });

      return locations.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get location history');
    }
  }

  // Start background location tracking
  static async startBackgroundTracking(userId: string): Promise<void> {
    try {
      // Define the background task
      TaskManager.defineTask(
        LOCATION_TRACKING_TASK,
        async ({ data, error }: any) => {
          if (error) {
            console.error('Background location error:', error);
            return;
          }

          if (data) {
            const { locations } = data;
            const location = locations[0];

            const locationData: LocationType = {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              accuracy: location.coords.accuracy,
              altitude: location.coords.altitude,
              heading: location.coords.heading,
              speed: location.coords.speed,
              timestamp: location.timestamp,
            };

            await this.updateUserLocation(userId, locationData);
          }
        }
      );

      // Start location updates
      await Location.startLocationUpdatesAsync(LOCATION_TRACKING_TASK, {
        accuracy: Location.Accuracy.High,
        timeInterval: 60000, // Update every minute
        distanceInterval: 50, // Update every 50 meters
        foregroundService: {
          notificationTitle: 'Family Shield',
          notificationBody: 'Tracking your location for family safety',
        },
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to start tracking');
    }
  }

  // Stop background location tracking
  static async stopBackgroundTracking(): Promise<void> {
    try {
      await Location.stopLocationUpdatesAsync(LOCATION_TRACKING_TASK);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to stop tracking');
    }
  }

  // Create geofence
  static async createGeofence(geofence: Omit<Geofence, 'id'>): Promise<string> {
    try {
      const geofenceRef = ref(database, 'geofences');
      const newGeofenceRef = push(geofenceRef);
      const geofenceId = newGeofenceRef.key!;

      const geofenceData: Geofence = {
        ...geofence,
        id: geofenceId,
      };

      await set(newGeofenceRef, geofenceData);
      return geofenceId;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create geofence');
    }
  }

  // Get family geofences
  static async getFamilyGeofences(familyGroupId: string): Promise<Geofence[]> {
    try {
      const geofencesRef = ref(database, 'geofences');
      const snapshot = await get(geofencesRef);

      if (!snapshot.exists()) {
        return [];
      }

      const geofences: Geofence[] = [];
      snapshot.forEach((child) => {
        const geofence = child.val() as Geofence;
        if (geofence.familyGroupId === familyGroupId && geofence.active) {
          geofences.push(geofence);
        }
      });

      return geofences;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get geofences');
    }
  }

  // Check if location is within geofence
  static isWithinGeofence(
    location: LocationType,
    geofence: Geofence
  ): boolean {
    const R = 6371e3; // Earth's radius in meters
    const lat1 = (location.latitude * Math.PI) / 180;
    const lat2 = (geofence.latitude * Math.PI) / 180;
    const deltaLat = ((geofence.latitude - location.latitude) * Math.PI) / 180;
    const deltaLon = ((geofence.longitude - location.longitude) * Math.PI) / 180;

    const a =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLon / 2) *
        Math.sin(deltaLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance <= geofence.radius;
  }

  // Listen to family member locations
  static subscribeToFamilyLocations(
    familyGroupId: string,
    callback: (userId: string, location: LocationType) => void
  ): () => void {
    try {
      // Get family members first
      const membersRef = ref(database, `familyGroups/${familyGroupId}/members`);
      
      get(membersRef).then((snapshot) => {
        if (snapshot.exists()) {
          const members = snapshot.val() as string[];
          
          members.forEach((userId) => {
            const locationRef = ref(database, `locations/${userId}/current`);
            onValue(locationRef, (snapshot) => {
              if (snapshot.exists()) {
                const location = snapshot.val() as LocationType;
                callback(userId, location);
              }
            });
          });
        }
      });

      // Return unsubscribe function
      return () => {
        // Cleanup would go here
      };
    } catch (error: any) {
      console.error('Failed to subscribe to locations:', error);
      return () => {};
    }
  }
}
