import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMeltdownStore } from '../store/meltdownStore';
import { startRecording, stopRecording, requestAudioPermissions, getRecordingStatus } from '../lib/audio';

interface VoiceRecorderProps {
  onRecordingComplete?: () => void;
}

export default function VoiceRecorder({ onRecordingComplete }: VoiceRecorderProps) {
  const { isRecording, startRecording: startStoreRecording, stopRecording: stopStoreRecording } = useMeltdownStore();
  const [duration, setDuration] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    checkPermissions();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRecording) {
      // Start pulse animation
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      
      // Duration counter
      interval = setInterval(async () => {
        const status = await getRecordingStatus();
        if (status?.durationMillis) {
          setDuration(Math.floor(status.durationMillis / 1000));
        }
      }, 100);
    } else {
      pulseAnim.setValue(1);
      setDuration(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
      pulseAnim.stopAnimation();
    };
  }, [isRecording]);

  const checkPermissions = async () => {
    const granted = await requestAudioPermissions();
    setHasPermission(granted);
  };

  const handleStartRecording = async () => {
    if (!hasPermission) {
      const granted = await requestAudioPermissions();
      if (!granted) return;
      setHasPermission(true);
    }

    try {
      await startRecording();
      startStoreRecording();
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const handleStopRecording = async () => {
    try {
      const result = await stopRecording();
      if (result) {
        stopStoreRecording(result.uri, result.duration);
        onRecordingComplete?.();
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!hasPermission) {
    return (
      <View style={styles.permissionContainer}>
        <Ionicons name="mic-off" size={48} color="#94A3B8" />
        <Text style={styles.permissionText}>Microphone access required</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={checkPermissions}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.recordingInfo}>
        {isRecording && (
          <>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Recording</Text>
            <Text style={styles.duration}>{formatDuration(duration)}</Text>
          </>
        )}
        {!isRecording && duration === 0 && (
          <Text style={styles.instruction}>Tap to record meltdown details</Text>
        )}
      </View>
      
      <Animated.View style={[{ transform: [{ scale: pulseAnim }] }]}>
        <TouchableOpacity
          style={[
            styles.recordButton,
            isRecording && styles.recordButtonActive,
          ]}
          onPress={isRecording ? handleStopRecording : handleStartRecording}
        >
          <Ionicons
            name={isRecording ? 'stop' : 'mic'}
            size={32}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </Animated.View>
      
      {isRecording && (
        <Text style={styles.stopInstruction}>Tap to stop recording</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 24,
  },
  permissionContainer: {
    alignItems: 'center',
    padding: 32,
  },
  permissionText: {
    fontSize: 16,
    color: '#64748B',
    marginVertical: 16,
  },
  permissionButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  recordingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    minHeight: 24,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  recordingText: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '500',
    marginRight: 12,
  },
  duration: {
    fontSize: 18,
    color: '#1E293B',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  instruction: {
    fontSize: 16,
    color: '#64748B',
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  recordButtonActive: {
    backgroundColor: '#EF4444',
  },
  stopInstruction: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 16,
  },
});