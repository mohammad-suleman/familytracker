import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SubscriptionService } from '../services/subscription.service';
import { useAuthStore, useSubscriptionStore } from '../store';

export const SubscriptionScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { subscription, setSubscription } = useSubscriptionStore();
  const [loading, setLoading] = useState(true);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      storage: '20 GB',
      price: 0,
      features: ['20 GB Cloud Storage', 'Basic Family Tracking', 'SOS Alerts', 'Contact Backup'],
    },
    {
      id: '40gb',
      name: 'Basic',
      storage: '40 GB',
      price: 5,
      features: ['40 GB Cloud Storage', 'Advanced Tracking', 'SOS Alerts', 'Full Backup', 'Priority Support'],
    },
    {
      id: '60gb',
      name: 'Plus',
      storage: '60 GB',
      price: 7.5,
      features: ['60 GB Cloud Storage', 'Advanced Tracking', 'Geofencing', 'Full Backup', 'Priority Support', 'Location History'],
    },
    {
      id: '80gb',
      name: 'Premium',
      storage: '80 GB',
      price: 10,
      features: ['80 GB Cloud Storage', 'All Features', 'Unlimited History', 'Premium Support', 'Custom Geofences'],
      recommended: true,
    },
  ];

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    if (!user) return;

    try {
      const sub = await SubscriptionService.getUserSubscription(user.uid);
      setSubscription(sub);
    } catch (error: any) {
      console.error('Failed to load subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') {
      Alert.alert('Info', 'You are already on the free plan');
      return;
    }

    Alert.alert(
      'Subscribe',
      `Subscribe to ${plans.find(p => p.id === planId)?.name} plan?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: async () => {
            if (!user) return;

            try {
              await SubscriptionService.createSubscription(
                user.uid,
                planId as '40gb' | '60gb' | '80gb'
              );
              Alert.alert('Success', 'Subscription activated!');
              await loadSubscription();
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const handleCancelSubscription = async () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You will lose access to premium features at the end of the billing period.',
      [
        { text: 'Keep Subscription', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;

            try {
              await SubscriptionService.cancelSubscription(user.uid);
              Alert.alert('Success', 'Subscription cancelled');
              await loadSubscription();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Upgrade for more storage and premium features
        </Text>
      </View>

      {subscription && subscription.plan !== 'free' && (
        <View style={styles.currentPlanCard}>
          <Text style={styles.currentPlanTitle}>Current Plan</Text>
          <Text style={styles.currentPlanName}>
            {plans.find(p => p.id === subscription.plan)?.name}
          </Text>
          <Text style={styles.currentPlanPrice}>
            ${subscription.price}/month
          </Text>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancelSubscription}
          >
            <Text style={styles.cancelButtonText}>Cancel Subscription</Text>
          </TouchableOpacity>
        </View>
      )}

      {plans.map((plan) => {
        const isCurrentPlan = subscription?.plan === plan.id;

        return (
          <View
            key={plan.id}
            style={[
              styles.planCard,
              isCurrentPlan && styles.currentPlanBorder,
              plan.recommended && styles.recommendedPlanCard,
            ]}
          >
            {plan.recommended && (
              <View style={styles.recommendedBadge}>
                <Text style={styles.recommendedText}>RECOMMENDED</Text>
              </View>
            )}

            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planStorage}>{plan.storage}</Text>
            
            <View style={styles.priceContainer}>
              <Text style={styles.planPrice}>
                ${plan.price}
              </Text>
              {plan.price > 0 && (
                <Text style={styles.priceSubtext}>/month</Text>
              )}
            </View>

            <View style={styles.featuresContainer}>
              {plan.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {isCurrentPlan ? (
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>Current Plan</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.subscribeButton,
                  plan.recommended && styles.recommendedButton,
                ]}
                onPress={() => handleSubscribe(plan.id)}
              >
                <Text
                  style={[
                    styles.subscribeButtonText,
                    plan.recommended && styles.recommendedButtonText,
                  ]}
                >
                  {plan.price === 0 ? 'Current Plan' : 'Subscribe'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          • All plans include encrypted cloud backup
        </Text>
        <Text style={styles.footerText}>
          • Cancel anytime, no questions asked
        </Text>
        <Text style={styles.footerText}>
          • Secure payment via Stripe
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  currentPlanCard: {
    backgroundColor: '#eef2ff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  currentPlanTitle: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
    marginBottom: 8,
  },
  currentPlanName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
  },
  currentPlanPrice: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 4,
  },
  cancelButton: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#ef4444',
    fontWeight: '600',
  },
  planCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentPlanBorder: {
    borderColor: '#6366f1',
  },
  recommendedPlanCard: {
    borderColor: '#10b981',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recommendedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 4,
  },
  planStorage: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  planPrice: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  priceSubtext: {
    fontSize: 16,
    color: '#6b7280',
    marginLeft: 4,
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
  },
  subscribeButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  recommendedButton: {
    backgroundColor: '#10b981',
  },
  subscribeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  recommendedButtonText: {
    color: '#fff',
  },
  currentBadge: {
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  currentBadgeText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
});
