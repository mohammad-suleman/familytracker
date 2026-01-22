import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthService } from '../services/auth.service';
import { BackupService } from '../services/backup.service';
import { useAuthStore } from '../store';

export const SettingsScreen = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = React.useState(false);

  React.useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const biometric = await AuthService.isBiometricEnabled();
    setBiometricEnabled(biometric);
    setTwoFactorEnabled(user?.twoFactorEnabled || false);
  };

  const handleToggleBiometric = async (value: boolean) => {
    try {
      if (value) {
        await AuthService.enableBiometric();
        setBiometricEnabled(true);
        Alert.alert('Success', 'Biometric authentication enabled');
      } else {
        // Disable biometric
        setBiometricEnabled(false);
        Alert.alert('Success', 'Biometric authentication disabled');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleToggle2FA = async (value: boolean) => {
    if (!user) return;

    try {
      if (value) {
        await AuthService.enable2FA(user.uid);
        setTwoFactorEnabled(true);
        Alert.alert('Success', 'Two-factor authentication enabled');
      } else {
        await AuthService.disable2FA(user.uid);
        setTwoFactorEnabled(false);
        Alert.alert('Success', 'Two-factor authentication disabled');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleRemoteWipe = () => {
    Alert.alert(
      '⚠️ Remote Wipe',
      'This will DELETE ALL your backed up data from the cloud. This action cannot be undone. Are you absolutely sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Wipe Data',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;

            try {
              await BackupService.remoteWipeData(user.uid);
              Alert.alert('Success', 'All data has been wiped from cloud storage');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await AuthService.signOut();
            logout();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color="#6366f1" />
        </View>
        <Text style={styles.profileName}>{user?.displayName || 'User'}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
      </View>

      {/* Security Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="finger-print" size={24} color="#6366f1" />
            <Text style={styles.settingText}>Biometric Login</Text>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={handleToggleBiometric}
            trackColor={{ false: '#d1d5db', true: '#a5b4fc' }}
            thumbColor={biometricEnabled ? '#6366f1' : '#f3f4f6'}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="shield-checkmark" size={24} color="#6366f1" />
            <Text style={styles.settingText}>Two-Factor Auth</Text>
          </View>
          <Switch
            value={twoFactorEnabled}
            onValueChange={handleToggle2FA}
            trackColor={{ false: '#d1d5db', true: '#a5b4fc' }}
            thumbColor={twoFactorEnabled ? '#6366f1' : '#f3f4f6'}
          />
        </View>

        <TouchableOpacity style={styles.settingButton}>
          <Ionicons name="key" size={24} color="#6366f1" />
          <Text style={styles.settingText}>Change Password</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      {/* Data & Privacy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Privacy</Text>

        <TouchableOpacity
          style={styles.settingButton}
          onPress={() => navigation.navigate('Backup')}
        >
          <Ionicons name="cloud" size={24} color="#6366f1" />
          <Text style={styles.settingText}>Backup & Storage</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <Ionicons name="document-text" size={24} color="#6366f1" />
          <Text style={styles.settingText}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <Ionicons name="shield" size={24} color="#6366f1" />
          <Text style={styles.settingText}>GDPR Compliance</Text>
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      {/* Dangerous Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>

        <TouchableOpacity
          style={[styles.settingButton, styles.dangerButton]}
          onPress={handleRemoteWipe}
        >
          <Ionicons name="trash" size={24} color="#ef4444" />
          <Text style={[styles.settingText, styles.dangerText]}>
            Remote Wipe Data
          </Text>
          <Ionicons name="chevron-forward" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={24} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Family Shield v1.0.0</Text>
        <Text style={styles.footerSubtext}>Made with ❤️ for families</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  profileSection: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
    marginLeft: 4,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
    flex: 1,
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  dangerText: {
    color: '#ef4444',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginTop: 32,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#d1d5db',
    marginTop: 4,
  },
});
