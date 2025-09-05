import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Meltdown, StructuredMeltdownData } from '../types/database';

interface MeltdownFormProps {
  initialData?: Partial<Meltdown>;
  structuredData?: StructuredMeltdownData;
  onSave: (data: Partial<Meltdown>) => void;
  onCancel?: () => void;
}

const SEVERITY_LABELS = ['Very Mild', 'Mild', 'Moderate', 'Severe', 'Very Severe'];
const COMMON_TRIGGERS = ['Transitions', 'Loud Noises', 'Changes in Routine', 'Frustration', 'Sensory Overload', 'Fatigue'];
const COMMON_BEHAVIORS = ['Crying', 'Screaming', 'Hitting', 'Throwing', 'Self-harm', 'Withdrawal'];
const COMMON_CALMING = ['Deep Breathing', 'Quiet Space', 'Favorite Item', 'Physical Comfort', 'Distraction', 'Music'];

export default function MeltdownForm({ 
  initialData, 
  structuredData, 
  onSave, 
  onCancel 
}: MeltdownFormProps) {
  const [duration, setDuration] = useState(structuredData?.durationMinutes?.toString() || initialData?.duration_minutes?.toString() || '');
  const [severity, setSeverity] = useState(structuredData?.severity || initialData?.severity || 3);
  const [triggerTags, setTriggerTags] = useState<string[]>(structuredData?.triggerTags || initialData?.trigger_tags || []);
  const [behaviors, setBehaviors] = useState<string[]>(structuredData?.behaviors || initialData?.behaviors || []);
  const [calmingActions, setCalmingActions] = useState<string[]>(structuredData?.calmingActions || initialData?.calming_actions || []);
  const [notes, setNotes] = useState(structuredData?.notes || initialData?.notes || '');

  const toggleTag = (tag: string, currentTags: string[], setTags: (tags: string[]) => void) => {
    if (currentTags.includes(tag)) {
      setTags(currentTags.filter(t => t !== tag));
    } else {
      setTags([...currentTags, tag]);
    }
  };

  const handleSave = () => {
    const data: Partial<Meltdown> = {
      duration_minutes: duration ? parseInt(duration, 10) : undefined,
      severity,
      trigger_tags: triggerTags,
      behaviors,
      calming_actions: calmingActions,
      notes: notes.trim() || undefined,
    };

    onSave(data);
  };

  const TagSelector = ({ 
    title, 
    options, 
    selectedTags, 
    onToggle 
  }: {
    title: string;
    options: string[];
    selectedTags: string[];
    onToggle: (tag: string) => void;
  }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.tagContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.tag,
              selectedTags.includes(option) && styles.tagSelected,
            ]}
            onPress={() => onToggle(option)}
          >
            <Text style={[
              styles.tagText,
              selectedTags.includes(option) && styles.tagTextSelected,
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Duration Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Duration (minutes)</Text>
        <TextInput
          style={styles.durationInput}
          value={duration}
          onChangeText={setDuration}
          placeholder="e.g., 15"
          keyboardType="numeric"
          maxLength={3}
        />
      </View>

      {/* Severity Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Severity Level</Text>
        <View style={styles.severityContainer}>
          {[1, 2, 3, 4, 5].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.severityButton,
                severity === level && styles.severityButtonSelected,
              ]}
              onPress={() => setSeverity(level)}
            >
              <Text style={[
                styles.severityNumber,
                severity === level && styles.severityNumberSelected,
              ]}>
                {level}
              </Text>
              <Text style={[
                styles.severityLabel,
                severity === level && styles.severityLabelSelected,
              ]}>
                {SEVERITY_LABELS[level - 1]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Triggers */}
      <TagSelector
        title="Possible Triggers"
        options={COMMON_TRIGGERS}
        selectedTags={triggerTags}
        onToggle={(tag) => toggleTag(tag, triggerTags, setTriggerTags)}
      />

      {/* Behaviors */}
      <TagSelector
        title="Observed Behaviors"
        options={COMMON_BEHAVIORS}
        selectedTags={behaviors}
        onToggle={(tag) => toggleTag(tag, behaviors, setBehaviors)}
      />

      {/* Calming Actions */}
      <TagSelector
        title="What Helped"
        options={COMMON_CALMING}
        selectedTags={calmingActions}
        onToggle={(tag) => toggleTag(tag, calmingActions, setCalmingActions)}
      />

      {/* Notes Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Notes</Text>
        <TextInput
          style={styles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Any additional details or context..."
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>Save Meltdown</Text>
        </TouchableOpacity>
        
        {onCancel && (
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 12,
  },
  durationInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  severityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityButton: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  severityButtonSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  severityNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  severityNumberSelected: {
    color: '#FFFFFF',
  },
  severityLabel: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 2,
  },
  severityLabelSelected: {
    color: '#FFFFFF',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  tagSelected: {
    backgroundColor: '#7ED321',
    borderColor: '#7ED321',
  },
  tagText: {
    fontSize: 14,
    color: '#374151',
  },
  tagTextSelected: {
    color: '#FFFFFF',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    minHeight: 100,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 24,
    marginBottom: 32,
  },
  saveButton: {
    backgroundColor: '#4A90E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
  },
});