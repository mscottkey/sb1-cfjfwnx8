import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChildrenStore } from '../../store/childrenStore';
import { useUserStore } from '../../store/userStore';
import { generateReport } from '../../lib/api';
import TierGate from '../../components/TierGate';

export default function Reports() {
  const { selectedChild } = useChildrenStore();
  const { getMaxReports, currentTier } = useUserStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReports, setGeneratedReports] = useState<any[]>([]);

  const handleGenerateReport = async (rangeType: '7d' | '30d' | '90d') => {
    if (!selectedChild) {
      Alert.alert('No Child Selected', 'Please select a child first.');
      return;
    }

    const maxReports = getMaxReports();
    if (generatedReports.length >= maxReports) {
      Alert.alert(
        'Report Limit Reached',
        `You've reached your limit of ${maxReports} reports. Upgrade for unlimited reports.`,
        [
          { text: 'OK', style: 'cancel' },
          { text: 'Upgrade', onPress: () => {/* Handle upgrade */} },
        ]
      );
      return;
    }

    setIsGenerating(true);

    try {
      const endDate = new Date();
      const startDate = new Date();
      
      switch (rangeType) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(endDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(endDate.getDate() - 90);
          break;
      }

      const result = await generateReport(
        selectedChild.id,
        startDate.toISOString(),
        endDate.toISOString()
      );

      if (result.success) {
        const newReport = {
          id: result.reportId,
          range: rangeType,
          url: result.url,
          createdAt: new Date().toISOString(),
        };
        
        setGeneratedReports([newReport, ...generatedReports]);
        
        Alert.alert(
          'Report Generated',
          'Your report has been generated successfully!',
          [
            { text: 'View Report', onPress: () => openReport(result.url) },
            { text: 'OK', style: 'cancel' },
          ]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to generate report');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const openReport = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open report URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open report');
    }
  };

  const shareReport = async (url: string) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Meltdown Report',
          url: url,
        });
      } else {
        await Linking.openURL(`mailto:?subject=Meltdown Report&body=View the report here: ${url}`);
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  if (!selectedChild) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noDataContainer}>
          <Ionicons name="document-text" size={64} color="#94A3B8" />
          <Text style={styles.noDataTitle}>No Child Selected</Text>
          <Text style={styles.noDataDescription}>
            Select a child in Settings to generate reports.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reports</Text>
          <Text style={styles.headerSubtitle}>
            Generate therapist-ready reports for {selectedChild.name}
          </Text>
        </View>

        {/* Usage Info */}
        <View style={styles.usageCard}>
          <View style={styles.usageInfo}>
            <Text style={styles.usageLabel}>Reports Generated</Text>
            <Text style={styles.usageCount}>
              {generatedReports.length} / {getMaxReports() === Infinity ? '∞' : getMaxReports()}
            </Text>
          </View>
          {getMaxReports() !== Infinity && (
            <View style={styles.usageBar}>
              <View
                style={[
                  styles.usageProgress,
                  { width: `${Math.min((generatedReports.length / getMaxReports()) * 100, 100)}%` },
                ]}
              />
            </View>
          )}
        </View>

        {/* Generate New Report */}
        <View style={styles.generateSection}>
          <Text style={styles.sectionTitle}>Generate New Report</Text>
          <Text style={styles.sectionDescription}>
            Create a comprehensive report with meltdown patterns, triggers, and recommendations for therapists or IEP meetings.
          </Text>

          <View style={styles.reportOptions}>
            <TouchableOpacity
              style={styles.reportOption}
              onPress={() => handleGenerateReport('7d')}
              disabled={isGenerating}
            >
              <View style={styles.reportOptionContent}>
                <Ionicons name="calendar" size={24} color="#4A90E2" />
                <View style={styles.reportOptionText}>
                  <Text style={styles.reportOptionTitle}>Last 7 Days</Text>
                  <Text style={styles.reportOptionDescription}>
                    Recent patterns and behaviors
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <TierGate
              requiredTier="PARENT_ESSENTIALS"
              feature="Monthly reports"
              onUpgrade={() => {/* Handle upgrade */}}
            >
              <TouchableOpacity
                style={styles.reportOption}
                onPress={() => handleGenerateReport('30d')}
                disabled={isGenerating}
              >
                <View style={styles.reportOptionContent}>
                  <Ionicons name="calendar" size={24} color="#7ED321" />
                  <View style={styles.reportOptionText}>
                    <Text style={styles.reportOptionTitle}>Last 30 Days</Text>
                    <Text style={styles.reportOptionDescription}>
                      Monthly trends and insights
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </TierGate>

            <TierGate
              requiredTier="PARENT_PREMIUM"
              feature="Quarterly reports"
              onUpgrade={() => {/* Handle upgrade */}}
            >
              <TouchableOpacity
                style={styles.reportOption}
                onPress={() => handleGenerateReport('90d')}
                disabled={isGenerating}
              >
                <View style={styles.reportOptionContent}>
                  <Ionicons name="calendar" size={24} color="#F59E0B" />
                  <View style={styles.reportOptionText}>
                    <Text style={styles.reportOptionTitle}>Last 90 Days</Text>
                    <Text style={styles.reportOptionDescription}>
                      Comprehensive quarterly analysis
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </TierGate>
          </View>

          {isGenerating && (
            <View style={styles.generatingIndicator}>
              <Text style={styles.generatingText}>Generating report...</Text>
            </View>
          )}
        </View>

        {/* Previous Reports */}
        {generatedReports.length > 0 && (
          <View style={styles.previousSection}>
            <Text style={styles.sectionTitle}>Previous Reports</Text>
            
            {generatedReports.map((report) => (
              <View key={report.id} style={styles.reportCard}>
                <View style={styles.reportCardContent}>
                  <View style={styles.reportInfo}>
                    <Text style={styles.reportTitle}>
                      {report.range === '7d' ? 'Weekly' : report.range === '30d' ? 'Monthly' : 'Quarterly'} Report
                    </Text>
                    <Text style={styles.reportDate}>
                      Generated {new Date(report.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  
                  <View style={styles.reportActions}>
                    <TouchableOpacity
                      style={styles.reportActionButton}
                      onPress={() => openReport(report.url)}
                    >
                      <Ionicons name="eye" size={20} color="#4A90E2" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={styles.reportActionButton}
                      onPress={() => shareReport(report.url)}
                    >
                      <Ionicons name="share" size={20} color="#4A90E2" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Report Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>What's Included</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#7ED321" />
              <Text style={styles.featureText}>Comprehensive meltdown timeline</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#7ED321" />
              <Text style={styles.featureText}>Trigger pattern analysis</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#7ED321" />
              <Text style={styles.featureText}>Behavior frequency charts</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#7ED321" />
              <Text style={styles.featureText}>Effective calming strategies</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color="#7ED321" />
              <Text style={styles.featureText}>Professional recommendations</Text>
            </View>
          </View>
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
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 4,
  },
  usageCard: {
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
  usageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  usageLabel: {
    fontSize: 16,
    color: '#64748B',
  },
  usageCount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4A90E2',
  },
  usageBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
  },
  usageProgress: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 3,
  },
  generateSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 24,
    marginBottom: 20,
  },
  reportOptions: {
    gap: 12,
  },
  reportOption: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reportOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reportOptionText: {
    marginLeft: 12,
    flex: 1,
  },
  reportOptionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  reportOptionDescription: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  generatingIndicator: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  generatingText: {
    color: '#0369A1',
    fontWeight: '500',
  },
  previousSection: {
    marginBottom: 32,
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reportCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  reportDate: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 12,
  },
  reportActionButton: {
    padding: 8,
  },
  featuresSection: {
    marginBottom: 32,
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#1E293B',
  },
  noDataContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  noDataTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 16,
    marginBottom: 8,
  },
  noDataDescription: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
});