import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChildrenStore } from '../../store/childrenStore';
import { useMeltdownStore } from '../../store/meltdownStore';
import { useUserStore } from '../../store/userStore';
import VoiceRecorder from '../../components/VoiceRecorder';
import MeltdownForm from '../../components/MeltdownForm';
import TierGate from '../../components/TierGate';

export default function Dashboard() {
  const { selectedChild, children, loadChildren } = useChildrenStore();
  const { 
    meltdowns, 
    loadMeltdowns, 
    createQuickMeltdown, 
    saveMeltdown,
    currentRecording,
    processRecording,
    clearCurrentRecording,
  } = useMeltdownStore();
  const { currentTier, canUseFeature } = useUserStore();

  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showMeltdownForm, setShowMeltdownForm] = useState(false);

  useEffect(() => {
    loadChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      loadMeltdowns(selectedChild.id);
    }
  }, [selectedChild]);

  const handleQuickLog = async () => {
    if (!selectedChild) {
      Alert.alert('No Child Selected', 'Please select a child first.');
      return;
    }

    try {
      await createQuickMeltdown(selectedChild.id);
      Alert.alert('Success', 'Meltdown logged successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to log meltdown. Please try again.');
    }
  };

  const handleVoiceRecordingComplete = async () => {
    await processRecording();
    setShowVoiceRecorder(false);
    setShowMeltdownForm(true);
  };

  const handleFormSave = async (data: any) => {
    if (!selectedChild) return;

    try {
      await saveMeltdown(selectedChild.id, data);
      setShowMeltdownForm(false);
      Alert.alert('Success', 'Meltdown saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save meltdown. Please try again.');
    }
  };

  const handleFormCancel = () => {
    setShowMeltdownForm(false);
    clearCurrentRecording();
  };

  if (!selectedChild) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noChildContainer}>
          <Ionicons name="person-add" size={64} color="#94A3B8" />
          <Text style={styles.noChildTitle}>No Child Selected</Text>
          <Text style={styles.noChildDescription}>
            Go to Settings to add and select a child to start tracking.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showMeltdownForm) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Log Meltdown Details</Text>
        </View>
        <MeltdownForm
          structuredData={currentRecording?.structuredData}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      </SafeAreaView>
    );
  }

  if (showVoiceRecorder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowVoiceRecorder(false)}
          >
            <Ionicons name="arrow-back" size={24} color="#4A90E2" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Voice Recording</Text>
        </View>
        
        <View style={styles.voiceRecorderContainer}>
          <View style={styles.privacyNotice}>
            <Ionicons name="shield-checkmark" size={24} color="#7ED321" />
            <Text style={styles.privacyText}>
              We mask names before AI analysis. No ads. You control your data.
            </Text>
          </View>
          
          <VoiceRecorder onRecordingComplete={handleVoiceRecordingComplete} />
        </View>
      </SafeAreaView>
    );
  }

  const recentMeltdowns = meltdowns.slice(0, 3);
  const todaysMeltdowns = meltdowns.filter(m => {
    const today = new Date().toDateString();
    const meltdownDate = new Date(m.occurred_at).toDateString();
    return today === meltdownDate;
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello! 👋</Text>
            <Text style={styles.childName}>{selectedChild.name}</Text>
          </View>
          <View style={styles.tierBadge}>
            <Text style={styles.tierText}>{currentTier.replace('_', ' ')}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickLogButton}
            onPress={handleQuickLog}
          >
            <Ionicons name="add-circle" size={24} color="#FFFFFF" />
            <Text style={styles.quickLogText}>Quick Log</Text>
          </TouchableOpacity>

          <TierGate
            requiredTier="PARENT_PREMIUM"
            feature="Voice logging"
            onUpgrade={() => {/* Handle upgrade */}}
          >
            <TouchableOpacity
              style={styles.voiceLogButton}
              onPress={() => setShowVoiceRecorder(true)}
            >
              <Ionicons name="mic" size={24} color="#FFFFFF" />
              <Text style={styles.voiceLogText}>Voice Log</Text>
            </TouchableOpacity>
          </TierGate>
        </View>

        {/* Today's Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Today's Summary</Text>
          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{todaysMeltdowns.length}</Text>
              <Text style={styles.statLabel}>Meltdowns</Text>
            </View>
            {todaysMeltdowns.length > 0 && (
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {Math.round(
                    todaysMeltdowns.reduce((sum, m) => sum + (m.duration_minutes || 0), 0) / todaysMeltdowns.length
                  )}min
                </Text>
                <Text style={styles.statLabel}>Avg Duration</Text>
              </View>
            )}
          </View>
        </View>

        {/* Recent Meltdowns */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Meltdowns</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentMeltdowns.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar" size={48} color="#94A3B8" />
              <Text style={styles.emptyStateTitle}>No meltdowns logged yet</Text>
              <Text style={styles.emptyStateDescription}>
                Use Quick Log or Voice Log to start tracking.
              </Text>
            </View>
          ) : (
            recentMeltdowns.map((meltdown) => (
              <View key={meltdown.id} style={styles.meltdownCard}>
                <View style={styles.meltdownHeader}>
                  <Text style={styles.meltdownDate}>
                    {new Date(meltdown.occurred_at).toLocaleDateString()}
                  </Text>
                  <Text style={styles.meltdownTime}>
                    {new Date(meltdown.occurred_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={styles.meltdownDetails}>
                  {meltdown.severity && (
                    <View style={styles.severityBadge}>
                      <Text style={styles.severityText}>
                        Severity: {meltdown.severity}/5
                      </Text>
                    </View>
                  )}
                  {meltdown.duration_minutes && (
                    <Text style={styles.durationText}>
                      Duration: {meltdown.duration_minutes}min
                    </Text>
                  )}
                </View>
                {meltdown.trigger_tags && meltdown.trigger_tags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {meltdown.trigger_tags.slice(0, 3).map((tag, index) => (
                      <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#64748B',
  },
  childName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1E293B',
  },
  tierBadge: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tierText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickLogButton: {
    flex: 1,
    backgroundColor: '#7ED321',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  quickLogText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  voiceLogButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  voiceLogText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 16,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 32,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4A90E2',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  recentSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  seeAllText: {
    fontSize: 14,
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
  meltdownCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  meltdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  meltdownDate: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  meltdownTime: {
    fontSize: 14,
    color: '#64748B',
  },
  meltdownDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  severityBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  severityText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  durationText: {
    fontSize: 14,
    color: '#64748B',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#0369A1',
  },
  noChildContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  noChildTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 16,
    marginBottom: 8,
  },
  noChildDescription: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
    flex: 1,
  },
  backButton: {
    padding: 8,
  },
  voiceRecorderContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    gap: 12,
  },
  privacyText: {
    flex: 1,
    fontSize: 14,
    color: '#166534',
    lineHeight: 20,
  },
});