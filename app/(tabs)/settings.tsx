import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChildrenStore } from '../../store/childrenStore';
import { useUserStore, UserTier } from '../../store/userStore';

export default function Settings() {
  const { children, selectedChild, loadChildren, addChild, selectChild } = useChildrenStore();
  const { 
    currentTier, 
    isDevelopmentMode, 
    toggleDevelopmentMode, 
    setTier 
  } = useUserStore();

  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState('');
  const [childBirthdate, setChildBirthdate] = useState('');

  const handleAddChild = async () => {
    if (!childName.trim()) {
      Alert.alert('Error', 'Please enter a child name');
      return;
    }

    try {
      await addChild(childName.trim(), childBirthdate.trim() || undefined);
      setChildName('');
      setChildBirthdate('');
      setShowAddChild(false);
      Alert.alert('Success', 'Child added successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add child');
    }
  };

  const handleTierChange = (tier: UserTier) => {
    if (isDevelopmentMode) {
      setTier(tier);
      Alert.alert('Development Mode', `Tier changed to ${tier.replace('_', ' ')}`);
    } else {
      Alert.alert('Upgrade Required', 'In-app purchase functionality would trigger here');
    }
  };

  const tierPrices = {
    FREE: 'Free',
    PARENT_ESSENTIALS: '$9.99/month',
    PARENT_PREMIUM: '$19.99/month',
    THERAPIST_PRO: '$49.99/month',
  };

  const tierFeatures = {
    FREE: ['Manual logging', '7-day insights', '1 report total'],
    PARENT_ESSENTIALS: ['Unlimited manual logs', '30-day insights', 'Monthly reports'],
    PARENT_PREMIUM: ['Voice logging', 'Unlimited reports', 'Weekly digest'],
    THERAPIST_PRO: ['Multi-child dashboard', 'Professional tools', 'Advanced analytics'],
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>

        {/* Current Plan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Plan</Text>
          <View style={styles.planCard}>
            <View style={styles.planInfo}>
              <Text style={styles.planName}>
                {currentTier.replace('_', ' ')}
              </Text>
              <Text style={styles.planPrice}>
                {tierPrices[currentTier]}
              </Text>
            </View>
            <View style={styles.planFeatures}>
              {tierFeatures[currentTier].map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark" size={16} color="#7ED321" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Subscription Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription Plans</Text>
          
          {(['FREE', 'PARENT_ESSENTIALS', 'PARENT_PREMIUM', 'THERAPIST_PRO'] as UserTier[]).map((tier) => (
            <TouchableOpacity
              key={tier}
              style={[
                styles.tierOption,
                currentTier === tier && styles.tierOptionActive,
              ]}
              onPress={() => handleTierChange(tier)}
            >
              <View style={styles.tierInfo}>
                <Text style={[
                  styles.tierName,
                  currentTier === tier && styles.tierNameActive,
                ]}>
                  {tier.replace('_', ' ')}
                </Text>
                <Text style={styles.tierPrice}>{tierPrices[tier]}</Text>
              </View>
              {currentTier === tier && (
                <Ionicons name="checkmark-circle" size={24} color="#7ED321" />
              )}
            </TouchableOpacity>
          ))}

          {isDevelopmentMode && (
            <View style={styles.devModeNotice}>
              <Ionicons name="code-slash" size={16} color="#F59E0B" />
              <Text style={styles.devModeText}>
                Development Mode: Tier switching enabled
              </Text>
            </View>
          )}
        </View>

        {/* Child Management */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Children</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddChild(true)}
            >
              <Ionicons name="add" size={20} color="#4A90E2" />
              <Text style={styles.addButtonText}>Add Child</Text>
            </TouchableOpacity>
          </View>

          {children.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people" size={48} color="#94A3B8" />
              <Text style={styles.emptyStateTitle}>No children added</Text>
              <Text style={styles.emptyStateDescription}>
                Add a child to start tracking meltdowns
              </Text>
            </View>
          ) : (
            children.map((child) => (
              <TouchableOpacity
                key={child.id}
                style={[
                  styles.childItem,
                  selectedChild?.id === child.id && styles.childItemActive,
                ]}
                onPress={() => selectChild(child)}
              >
                <View style={styles.childInfo}>
                  <Text style={[
                    styles.childName,
                    selectedChild?.id === child.id && styles.childNameActive,
                  ]}>
                    {child.name}
                  </Text>
                  {child.birthdate && (
                    <Text style={styles.childBirthdate}>
                      Born: {new Date(child.birthdate).toLocaleDateString()}
                    </Text>
                  )}
                </View>
                {selectedChild?.id === child.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#7ED321" />
                )}
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="person" size={20} color="#64748B" />
              <Text style={styles.settingText}>Profile Settings</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={20} color="#64748B" />
              <Text style={styles.settingText}>Notifications</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="shield-checkmark" size={20} color="#64748B" />
              <Text style={styles.settingText}>Privacy & Data</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Developer Settings */}
        {__DEV__ && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Developer</Text>
            
            <TouchableOpacity
              style={styles.settingItem}
              onPress={toggleDevelopmentMode}
            >
              <View style={styles.settingInfo}>
                <Ionicons name="code-slash" size={20} color="#64748B" />
                <Text style={styles.settingText}>Development Mode</Text>
              </View>
              <View style={[
                styles.toggle,
                isDevelopmentMode && styles.toggleActive,
              ]}>
                <View style={[
                  styles.toggleDot,
                  isDevelopmentMode && styles.toggleDotActive,
                ]} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="help-circle" size={20} color="#64748B" />
              <Text style={styles.settingText}>Help & FAQ</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="mail" size={20} color="#64748B" />
              <Text style={styles.settingText}>Contact Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          
          <TouchableOpacity style={styles.dangerItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="trash" size={20} color="#EF4444" />
              <Text style={[styles.settingText, { color: '#EF4444' }]}>
                Delete Account & Data
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Add Child Modal */}
      <Modal
        visible={showAddChild}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddChild(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddChild(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Child</Text>
            <TouchableOpacity onPress={handleAddChild}>
              <Text style={styles.modalSaveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.textInput}
                value={childName}
                onChangeText={setChildName}
                placeholder="Enter child's name"
                autoFocus
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Birthdate (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={childBirthdate}
                onChangeText={setChildBirthdate}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  planInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  planPrice: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4A90E2',
  },
  planFeatures: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#64748B',
  },
  tierOption: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tierOptionActive: {
    borderColor: '#7ED321',
    backgroundColor: '#F0FDF4',
  },
  tierInfo: {
    flex: 1,
  },
  tierName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  tierNameActive: {
    color: '#166534',
  },
  tierPrice: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  devModeNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 6,
    marginTop: 12,
  },
  devModeText: {
    fontSize: 12,
    color: '#92400E',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginTop: 16,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  childItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  childItemActive: {
    borderColor: '#7ED321',
    backgroundColor: '#F0FDF4',
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  childNameActive: {
    color: '#166534',
  },
  childBirthdate: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  settingItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 16,
    color: '#1E293B',
  },
  toggle: {
    width: 48,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: '#7ED321',
  },
  toggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    transform: [{ translateX: 0 }],
  },
  toggleDotActive: {
    transform: [{ translateX: 24 }],
  },
  dangerSection: {
    marginBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#FEE2E2',
    paddingTop: 24,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 12,
  },
  dangerItem: {
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#64748B',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  modalSaveText: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '500',
  },
  modalContent: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
});