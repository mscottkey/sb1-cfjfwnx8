import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { VictoryChart, VictoryLine, VictoryArea, VictoryAxis, VictoryBar } from 'victory-native';
import { useChildrenStore } from '../../store/childrenStore';
import { useMeltdownStore } from '../../store/meltdownStore';
import { useUserStore } from '../../store/userStore';
import TierGate from '../../components/TierGate';

const screenWidth = Dimensions.get('window').width;

export default function Insights() {
  const { selectedChild } = useChildrenStore();
  const { meltdowns } = useMeltdownStore();
  const { getInsightsDays } = useUserStore();
  
  const [chartData, setChartData] = useState<any[]>([]);
  const [topTriggers, setTopTriggers] = useState<{ trigger: string; count: number }[]>([]);
  const [timeOfDayData, setTimeOfDayData] = useState<any[]>([]);

  useEffect(() => {
    if (selectedChild && meltdowns.length > 0) {
      generateInsights();
    }
  }, [selectedChild, meltdowns]);

  const generateInsights = () => {
    const daysToShow = getInsightsDays();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToShow);

    // Filter meltdowns within the allowed time range
    const recentMeltdowns = meltdowns.filter(m => 
      new Date(m.occurred_at) >= cutoffDate
    );

    // Generate daily count data
    const dailyData: { [key: string]: number } = {};
    const today = new Date();
    
    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData[dateStr] = 0;
    }

    recentMeltdowns.forEach(m => {
      const dateStr = m.occurred_at.split('T')[0];
      if (dailyData[dateStr] !== undefined) {
        dailyData[dateStr]++;
      }
    });

    const chartData = Object.entries(dailyData).map(([date, count], index) => ({
      x: index + 1,
      y: count,
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

    setChartData(chartData);

    // Generate top triggers
    const triggerCounts: { [key: string]: number } = {};
    recentMeltdowns.forEach(m => {
      if (m.trigger_tags) {
        m.trigger_tags.forEach(trigger => {
          triggerCounts[trigger] = (triggerCounts[trigger] || 0) + 1;
        });
      }
    });

    const topTriggers = Object.entries(triggerCounts)
      .map(([trigger, count]) => ({ trigger, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    setTopTriggers(topTriggers);

    // Generate time of day distribution
    const hourlyData: { [key: number]: number } = {};
    for (let i = 0; i < 24; i++) {
      hourlyData[i] = 0;
    }

    recentMeltdowns.forEach(m => {
      const hour = new Date(m.occurred_at).getHours();
      hourlyData[hour]++;
    });

    const timeOfDayData = Object.entries(hourlyData)
      .map(([hour, count]) => ({
        x: parseInt(hour),
        y: count,
        label: `${hour}:00`,
      }))
      .filter(d => d.y > 0); // Only show hours with meltdowns

    setTimeOfDayData(timeOfDayData);
  };

  if (!selectedChild) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataTitle}>No Child Selected</Text>
          <Text style={styles.noDataDescription}>
            Select a child in Settings to view insights.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <TierGate
      requiredTier="PARENT_ESSENTIALS"
      feature="Detailed insights and analytics"
      onUpgrade={() => {/* Handle upgrade */}}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Insights</Text>
            <Text style={styles.headerSubtitle}>
              {selectedChild.name} • Last {getInsightsDays()} days
            </Text>
          </View>

          {meltdowns.length === 0 ? (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataTitle}>No Data Available</Text>
              <Text style={styles.noDataDescription}>
                Start logging meltdowns to see insights and patterns.
              </Text>
            </View>
          ) : (
            <>
              {/* Summary Cards */}
              <View style={styles.summaryContainer}>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryNumber}>{meltdowns.length}</Text>
                  <Text style={styles.summaryLabel}>Total Meltdowns</Text>
                </View>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryNumber}>
                    {meltdowns.filter(m => m.duration_minutes).length > 0
                      ? Math.round(
                          meltdowns
                            .filter(m => m.duration_minutes)
                            .reduce((sum, m) => sum + (m.duration_minutes || 0), 0) /
                          meltdowns.filter(m => m.duration_minutes).length
                        )
                      : 0}min
                  </Text>
                  <Text style={styles.summaryLabel}>Avg Duration</Text>
                </View>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryNumber}>
                    {meltdowns.filter(m => m.severity).length > 0
                      ? (meltdowns
                          .filter(m => m.severity)
                          .reduce((sum, m) => sum + (m.severity || 0), 0) /
                        meltdowns.filter(m => m.severity).length).toFixed(1)
                      : '0'}
                  </Text>
                  <Text style={styles.summaryLabel}>Avg Severity</Text>
                </View>
              </View>

              {/* Daily Trend Chart */}
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Daily Meltdowns</Text>
                {chartData.length > 0 && (
                  <VictoryChart
                    width={screenWidth - 64}
                    height={200}
                    padding={{ left: 40, top: 20, right: 40, bottom: 40 }}
                  >
                    <VictoryArea
                      data={chartData}
                      style={{
                        data: { fill: '#4A90E2', fillOpacity: 0.3, stroke: '#4A90E2', strokeWidth: 2 },
                      }}
                      animate={{
                        duration: 1000,
                        onLoad: { duration: 500 },
                      }}
                    />
                    <VictoryAxis dependentAxis />
                    <VictoryAxis
                      tickFormat={(_t, i) => chartData[i]?.date || ''}
                      style={{
                        tickLabels: { fontSize: 10, padding: 5 },
                      }}
                    />
                  </VictoryChart>
                )}
              </View>

              {/* Top Triggers */}
              {topTriggers.length > 0 && (
                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>Common Triggers</Text>
                  <View style={styles.triggersList}>
                    {topTriggers.map((item, index) => (
                      <View key={item.trigger} style={styles.triggerItem}>
                        <View style={styles.triggerInfo}>
                          <Text style={styles.triggerName}>{item.trigger}</Text>
                          <Text style={styles.triggerCount}>{item.count} times</Text>
                        </View>
                        <View
                          style={[
                            styles.triggerBar,
                            {
                              width: `${(item.count / topTriggers[0].count) * 100}%`,
                            },
                          ]}
                        />
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Time of Day Pattern */}
              {timeOfDayData.length > 0 && (
                <View style={styles.chartCard}>
                  <Text style={styles.chartTitle}>Time of Day Pattern</Text>
                  <VictoryChart
                    width={screenWidth - 64}
                    height={200}
                    padding={{ left: 40, top: 20, right: 40, bottom: 40 }}
                    domain={{ x: [0, 23] }}
                  >
                    <VictoryBar
                      data={timeOfDayData}
                      style={{
                        data: { fill: '#7ED321' },
                      }}
                      animate={{
                        duration: 1000,
                        onLoad: { duration: 500 },
                      }}
                    />
                    <VictoryAxis dependentAxis />
                    <VictoryAxis
                      tickFormat={(t) => `${t}:00`}
                      style={{
                        tickLabels: { fontSize: 10, padding: 5 },
                      }}
                    />
                  </VictoryChart>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </TierGate>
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
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4A90E2',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 16,
  },
  triggersList: {
    gap: 16,
  },
  triggerItem: {
    position: 'relative',
  },
  triggerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  triggerName: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
  },
  triggerCount: {
    fontSize: 14,
    color: '#64748B',
  },
  triggerBar: {
    height: 6,
    backgroundColor: '#4A90E2',
    borderRadius: 3,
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
    marginBottom: 8,
  },
  noDataDescription: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
});