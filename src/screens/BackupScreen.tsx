import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackupService } from '../services/backup.service';
import { SubscriptionService } from '../services/subscription.service';
import { useAuthStore } from '../store';
import { StorageUsage } from '../types';

export const BackupScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [storageUsage, setStorageUsage] = useState<StorageUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState<string | null>(null);

  useEffect(() => {
    loadStorageUsage();
  }, []);

  const loadStorageUsage = async () => {
    if (!user) return;

    try {
      const usage = await BackupService.getStorageUsage(user.uid);
      setStorageUsage(usage);
    } catch (error: any) {
      console.error('Failed to load storage usage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackupContacts = async () => {
    if (!user) return;

    setBackingUp('contacts');
    try {
      await BackupService.backupContacts(user.uid);
      Alert.alert('Success', 'Contacts backed up successfully!');
      await loadStorageUsage();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setBackingUp(null);
    }
  };

  const handleBackupPhotos = async () => {
    if (!user) return;

    setBackingUp('photos');
    try {
      await BackupService.backupPhotos(user.uid, 50);
      Alert.alert('Success', 'Photos backed up successfully!');
      await loadStorageUsage();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setBackingUp(null);
    }
  };

  const handleRestoreData = async () => {
    Alert.alert(
      'Restore Data',
      'This will restore all your backed up data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            if (!user) return;
            
            try {
              await BackupService.restoreAllData(user.uid);
              Alert.alert('Success', 'Data restored successfully!');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getUsagePercentage = (): number => {
    if (!storageUsage) return 0;
    return (storageUsage.totalUsed / storageUsage.totalLimit) * 100;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Storage Usage Card */}
      <View style={styles.storageCard}>
        <Text style={styles.cardTitle}>Storage Usage</Text>
        
        <View style={styles.usageBar}>
          <View 
            style={[
              styles.usageFill, 
              { width: `${Math.min(getUsagePercentage(), 100)}%` }
            ]} 
          />
        </View>

        <View style={styles.usageDetails}>
          <Text style={styles.usageText}>
            {formatBytes(storageUsage?.totalUsed || 0)} / {formatBytes(storageUsage?.totalLimit || 0)}
          </Text>
          <Text style={styles.usagePercentage}>
            {Math.round(getUsagePercentage())}%
          </Text>
        </View>

        <TouchableOpacity
          style={styles.upgradeButton}
          onPress={() => navigation.navigate('Subscription')}
        >
          <Ionicons name="diamond" size={20} color="#6366f1" />
          <Text style={styles.upgradeText}>Upgrade Storage</Text>
        </TouchableOpacity>
      </View>

      {/* Backup Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Backup Data</Text>

        <TouchableOpacity
          style={styles.backupCard}
          onPress={handleBackupContacts}
          disabled={backingUp === 'contacts'}
        >
          <View style={styles.backupInfo}>
            <View style={styles.backupIcon}>
              <Ionicons name="people" size={24} color="#6366f1" />
            </View>
            <View style={styles.backupDetails}>
              <Text style={styles.backupTitle}>Contacts</Text>
              <Text style={styles.backupSize}>
                {formatBytes(storageUsage?.contactsSize || 0)}
              </Text>
            </View>
          </View>
          {backingUp === 'contacts' ? (
            <ActivityIndicator color="#6366f1" />
          ) : (
            <Ionicons name="cloud-upload-outline" size={24} color="#6b7280" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backupCard}
          onPress={handleBackupPhotos}
          disabled={backingUp === 'photos'}
        >
          <View style={styles.backupInfo}>
            <View style={styles.backupIcon}>
              <Ionicons name="images" size={24} color="#6366f1" />
            </View>
            <View style={styles.backupDetails}>
              <Text style={styles.backupTitle}>Photos</Text>
              <Text style={styles.backupSize}>
                {formatBytes(storageUsage?.photosSize || 0)}
              </Text>
            </View>
          </View>
          {backingUp === 'photos' ? (
            <ActivityIndicator color="#6366f1" />
          ) : (
            <Ionicons name="cloud-upload-outline" size={24} color="#6b7280" />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.backupCard} disabled>
          <View style={styles.backupInfo}>
            <View style={styles.backupIcon}>
              <Ionicons name="videocam" size={24} color="#9ca3af" />
            </View>
            <View style={styles.backupDetails}>
              <Text style={[styles.backupTitle, { color: '#9ca3af' }]}>
                Videos (Coming Soon)
              </Text>
              <Text style={styles.backupSize}>
                {formatBytes(storageUsage?.videosSize || 0)}
              </Text>
            </View>
          </View>
          <Ionicons name="cloud-upload-outline" size={24} color="#d1d5db" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.backupCard} disabled>
          <View style={styles.backupInfo}>
            <View style={styles.backupIcon}>
              <Ionicons name="document" size={24} color="#9ca3af" />
            </View>
            <View style={styles.backupDetails}>
              <Text style={[styles.backupTitle, { color: '#9ca3af' }]}>
                Files (Coming Soon)
              </Text>
              <Text style={styles.backupSize}>
                {formatBytes(storageUsage?.filesSize || 0)}
              </Text>
            </View>
          </View>
          <Ionicons name="cloud-upload-outline" size={24} color="#d1d5db" />
        </TouchableOpacity>
      </View>

      {/* Restore Data */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestoreData}
        >
          <Ionicons name="cloud-download" size={24} color="#fff" />
          <Text style={styles.restoreButtonText}>Restore All Data</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storageCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 16,
  },
  usageBar: {
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    overflow: 'hidden',
  },
  usageFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 6,
  },
  usageDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  usageText: {
    fontSize: 14,
    color: '#6b7280',
  },
  usagePercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef2ff',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  upgradeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366f1',
    marginLeft: 8,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
  },
  backupCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  backupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backupIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  backupDetails: {
    flex: 1,
  },
  backupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  backupSize: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  restoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 16,
  },
  restoreButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
});
