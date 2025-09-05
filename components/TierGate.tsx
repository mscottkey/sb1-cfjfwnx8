import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useUserStore, UserTier } from '../store/userStore';
import { Ionicons } from '@expo/vector-icons';

interface TierGateProps {
  requiredTier: UserTier;
  feature: string;
  children: React.ReactNode;
  onUpgrade?: () => void;
}

export default function TierGate({ requiredTier, feature, children, onUpgrade }: TierGateProps) {
  const { currentTier, isDevelopmentMode } = useUserStore();
  
  const tierHierarchy: UserTier[] = ['FREE', 'PARENT_ESSENTIALS', 'PARENT_PREMIUM', 'THERAPIST_PRO'];
  const currentTierIndex = tierHierarchy.indexOf(currentTier);
  const requiredTierIndex = tierHierarchy.indexOf(requiredTier);
  
  const hasAccess = currentTierIndex >= requiredTierIndex;
  
  if (hasAccess || isDevelopmentMode) {
    return <>{children}</>;
  }
  
  return (
    <View style={styles.gateContainer}>
      <View style={styles.lockIcon}>
        <Ionicons name="lock-closed" size={24} color="#94A3B8" />
      </View>
      <Text style={styles.gateTitle}>Premium Feature</Text>
      <Text style={styles.gateDescription}>
        {feature} requires {requiredTier.replace('_', ' ').toLowerCase()} subscription
      </Text>
      <TouchableOpacity style={styles.upgradeButton} onPress={onUpgrade}>
        <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  gateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#F8FAFC',
  },
  lockIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  gateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  gateDescription: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  upgradeButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});