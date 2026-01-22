import { ref, set, get, update } from 'firebase/database';
import { database } from './firebase';
import { Subscription, StorageUsage } from '../types';

export class SubscriptionService {
  private static readonly PLANS = {
    free: { storage: 20, price: 0 },
    '40gb': { storage: 40, price: 5 },
    '60gb': { storage: 60, price: 7.5 },
    '80gb': { storage: 80, price: 10 },
  };

  // Get user subscription
  static async getUserSubscription(userId: string): Promise<Subscription | null> {
    try {
      const subRef = ref(database, `subscriptions/${userId}`);
      const snapshot = await get(subRef);

      if (!snapshot.exists()) {
        // Return default free plan
        return {
          userId,
          plan: 'free',
          status: 'active',
          storageLimit: 20 * 1024 * 1024 * 1024, // 20GB in bytes
          price: 0,
          startDate: Date.now(),
          endDate: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 year
          autoRenew: false,
        };
      }

      return snapshot.val() as Subscription;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get subscription');
    }
  }

  // Create or upgrade subscription
  static async createSubscription(
    userId: string,
    plan: '40gb' | '60gb' | '80gb',
    stripeSubscriptionId?: string
  ): Promise<Subscription> {
    try {
      const planDetails = this.PLANS[plan];

      if (!planDetails) {
        throw new Error('Invalid plan');
      }

      const subscription: Subscription = {
        userId,
        plan,
        status: 'active',
        storageLimit: planDetails.storage * 1024 * 1024 * 1024, // Convert GB to bytes
        price: planDetails.price,
        startDate: Date.now(),
        endDate: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
        autoRenew: true,
        stripeSubscriptionId,
      };

      await set(ref(database, `subscriptions/${userId}`), subscription);

      return subscription;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create subscription');
    }
  }

  // Cancel subscription
  static async cancelSubscription(userId: string): Promise<void> {
    try {
      const subscription = await this.getUserSubscription(userId);

      if (!subscription) {
        throw new Error('No subscription found');
      }

      await update(ref(database, `subscriptions/${userId}`), {
        status: 'cancelled',
        autoRenew: false,
      });

      // TODO: Cancel Stripe subscription if exists
      if (subscription.stripeSubscriptionId) {
        // Call Stripe API to cancel subscription
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to cancel subscription');
    }
  }

  // Renew subscription
  static async renewSubscription(userId: string): Promise<void> {
    try {
      const subscription = await this.getUserSubscription(userId);

      if (!subscription) {
        throw new Error('No subscription found');
      }

      const newEndDate = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days from now

      await update(ref(database, `subscriptions/${userId}`), {
        status: 'active',
        endDate: newEndDate,
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to renew subscription');
    }
  }

  // Check if subscription is expired
  static async checkSubscriptionStatus(userId: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);

      if (!subscription) {
        return false;
      }

      if (subscription.plan === 'free') {
        return true;
      }

      const isExpired = Date.now() > subscription.endDate;

      if (isExpired && subscription.status !== 'expired') {
        await update(ref(database, `subscriptions/${userId}`), {
          status: 'expired',
        });
      }

      return !isExpired;
    } catch (error: any) {
      console.error('Failed to check subscription status:', error);
      return false;
    }
  }

  // Get storage limit for user
  static async getStorageLimit(userId: string): Promise<number> {
    try {
      const subscription = await this.getUserSubscription(userId);
      return subscription?.storageLimit || 20 * 1024 * 1024 * 1024; // Default 20GB
    } catch (error: any) {
      return 20 * 1024 * 1024 * 1024; // Default 20GB
    }
  }

  // Check if user can upload (has storage space)
  static async canUpload(userId: string, fileSize: number): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      
      // Get current usage from BackupService
      const usageRef = ref(database, `storage/${userId}/usage`);
      const snapshot = await get(usageRef);
      
      const currentUsage = snapshot.exists() ? snapshot.val().totalUsed : 0;
      const limit = subscription?.storageLimit || 20 * 1024 * 1024 * 1024;

      return currentUsage + fileSize <= limit;
    } catch (error: any) {
      console.error('Failed to check upload capacity:', error);
      return false;
    }
  }
}
