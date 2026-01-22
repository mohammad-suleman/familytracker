import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import MapboxGL from '@react-native-mapbox-gl/maps';
import { Ionicons } from '@expo/vector-icons';
import { LocationService } from '../services/location.service';
import { SOSService } from '../services/sos.service';
import { useAuthStore, useFamilyStore, useLocationStore } from '../store';
import config from '../config';

MapboxGL.setAccessToken(config.mapbox.accessToken);

const { width, height } = Dimensions.get('window');

export const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { familyMembers, memberLocations, updateMemberLocation } = useFamilyStore();
  const { currentLocation, setCurrentLocation } = useLocationStore();
  const [sosLoading, setSosLoading] = useState(false);

  useEffect(() => {
    initializeLocation();
    startLocationTracking();
  }, []);

  const initializeLocation = async () => {
    try {
      const hasPermission = await LocationService.requestPermissions();
      if (!hasPermission) {
        Alert.alert('Permission Required', 'Location permission is required for family tracking');
        return;
      }

      const location = await LocationService.getCurrentLocation();
      setCurrentLocation(location);

      if (user) {
        await LocationService.updateUserLocation(user.uid, location);
      }
    } catch (error: any) {
      console.error('Location initialization error:', error);
    }
  };

  const startLocationTracking = async () => {
    if (user && user.familyGroupId) {
      // Subscribe to family member locations
      LocationService.subscribeToFamilyLocations(
        user.familyGroupId,
        (userId, location) => {
          updateMemberLocation(userId, location);
        }
      );
    }
  };

  const handleSOSPress = async () => {
    if (!user || !user.familyGroupId) {
      Alert.alert('Error', 'You must be part of a family group to send SOS');
      return;
    }

    Alert.alert(
      'Send SOS Alert?',
      'This will immediately notify all family members of your emergency.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            setSosLoading(true);
            try {
              const location = await LocationService.getCurrentLocation();
              await SOSService.sendSOSAlert(
                user.uid,
                user.displayName || 'Family Member',
                user.familyGroupId!,
                location
              );
              Alert.alert('SOS Sent', 'Your family has been notified!');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            } finally {
              setSosLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <View style={styles.mapContainer}>
        {currentLocation && (
          <MapboxGL.MapView style={styles.map}>
            <MapboxGL.Camera
              zoomLevel={12}
              centerCoordinate={[
                currentLocation.longitude,
                currentLocation.latitude,
              ]}
            />
            
            {/* Current User Location */}
            <MapboxGL.PointAnnotation
              id="currentUser"
              coordinate={[currentLocation.longitude, currentLocation.latitude]}
            >
              <View style={styles.currentUserMarker}>
                <Ionicons name="person" size={20} color="#fff" />
              </View>
            </MapboxGL.PointAnnotation>

            {/* Family Member Locations */}
            {familyMembers.map((member) => {
              const location = memberLocations[member.uid];
              if (!location || member.uid === user?.uid) return null;

              return (
                <MapboxGL.PointAnnotation
                  key={member.uid}
                  id={member.uid}
                  coordinate={[location.longitude, location.latitude]}
                >
                  <View style={styles.familyMemberMarker}>
                    <Ionicons name="person-outline" size={16} color="#6366f1" />
                  </View>
                </MapboxGL.PointAnnotation>
              );
            })}
          </MapboxGL.MapView>
        )}

        {!currentLocation && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading map...</Text>
          </View>
        )}
      </View>

      {/* SOS Button */}
      <View style={styles.sosContainer}>
        <TouchableOpacity
          style={[styles.sosButton, sosLoading && styles.sosButtonDisabled]}
          onPress={handleSOSPress}
          disabled={sosLoading}
        >
          <Ionicons name="alert-circle" size={32} color="#fff" />
          <Text style={styles.sosButtonText}>SOS</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('FamilyMembers')}
          >
            <Ionicons name="people" size={24} color="#6366f1" />
            <Text style={styles.actionText}>Family</Text>
            <Text style={styles.actionCount}>{familyMembers.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Backup')}
          >
            <Ionicons name="cloud-upload" size={24} color="#6366f1" />
            <Text style={styles.actionText}>Backup</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Geofences')}
          >
            <Ionicons name="location" size={24} color="#6366f1" />
            <Text style={styles.actionText}>Zones</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Subscription')}
          >
            <Ionicons name="diamond" size={24} color="#6366f1" />
            <Text style={styles.actionText}>Premium</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  mapContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  currentUserMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  familyMemberMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  sosContainer: {
    position: 'absolute',
    bottom: 140,
    right: 20,
  },
  sosButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sosButtonDisabled: {
    opacity: 0.6,
  },
  sosButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  actionButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 12,
    color: '#374151',
    marginTop: 4,
    fontWeight: '500',
  },
  actionCount: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 2,
  },
});
