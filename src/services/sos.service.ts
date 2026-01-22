import { ref, set, get, push } from 'firebase/database';
import { database } from './firebase';
import { SOSAlert, Location } from '../types';
import * as Notifications from 'expo-notifications';

export class SOSService {
  // Initialize notifications
  static async initializeNotifications(): Promise<void> {
    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        throw new Error('Notification permission not granted');
      }

      // Configure notification handler
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
    } catch (error: any) {
      console.error('Notification setup error:', error);
    }
  }

  // Send SOS alert
  static async sendSOSAlert(
    userId: string,
    userName: string,
    familyGroupId: string,
    location: Location
  ): Promise<string> {
    try {
      const alertRef = ref(database, 'sosAlerts');
      const newAlertRef = push(alertRef);
      const alertId = newAlertRef.key!;

      const alert: SOSAlert = {
        id: alertId,
        userId,
        userName,
        location,
        timestamp: Date.now(),
        familyGroupId,
        acknowledged: false,
        acknowledgedBy: [],
      };

      await set(newAlertRef, alert);

      // Send push notifications to family members
      await this.notifyFamilyMembers(familyGroupId, userName, userId);

      return alertId;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send SOS alert');
    }
  }

  // Notify family members
  private static async notifyFamilyMembers(
    familyGroupId: string,
    userName: string,
    senderId: string
  ): Promise<void> {
    try {
      // Get family members
      const groupRef = ref(database, `familyGroups/${familyGroupId}`);
      const snapshot = await get(groupRef);

      if (!snapshot.exists()) {
        return;
      }

      const group = snapshot.val();
      const members = group.members as string[];

      // Send notification to each member (except sender)
      for (const memberId of members) {
        if (memberId !== senderId) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: '🚨 SOS Alert!',
              body: `${userName} has sent an emergency SOS alert!`,
              data: { type: 'sos', familyGroupId, senderId },
              sound: true,
              priority: Notifications.AndroidNotificationPriority.MAX,
            },
            trigger: null, // Send immediately
          });
        }
      }
    } catch (error: any) {
      console.error('Failed to notify family members:', error);
    }
  }

  // Acknowledge SOS alert
  static async acknowledgeAlert(
    alertId: string,
    userId: string
  ): Promise<void> {
    try {
      const alertRef = ref(database, `sosAlerts/${alertId}`);
      const snapshot = await get(alertRef);

      if (!snapshot.exists()) {
        throw new Error('Alert not found');
      }

      const alert = snapshot.val() as SOSAlert;
      const acknowledgedBy = alert.acknowledgedBy || [];

      if (!acknowledgedBy.includes(userId)) {
        acknowledgedBy.push(userId);
      }

      await set(alertRef, {
        ...alert,
        acknowledged: true,
        acknowledgedBy,
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to acknowledge alert');
    }
  }

  // Get active SOS alerts for family
  static async getActiveFamilyAlerts(
    familyGroupId: string
  ): Promise<SOSAlert[]> {
    try {
      const alertsRef = ref(database, 'sosAlerts');
      const snapshot = await get(alertsRef);

      if (!snapshot.exists()) {
        return [];
      }

      const alerts: SOSAlert[] = [];
      const cutoffTime = Date.now() - 24 * 60 * 60 * 1000; // Last 24 hours

      snapshot.forEach((child: any) => {
        const alert = child.val() as SOSAlert;
        if (
          alert.familyGroupId === familyGroupId &&
          alert.timestamp > cutoffTime
        ) {
          alerts.push(alert);
        }
      });

      return alerts.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get alerts');
    }
  }
}
