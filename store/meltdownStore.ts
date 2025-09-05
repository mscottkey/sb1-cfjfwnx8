import { create } from 'zustand';
import { Meltdown, StructuredMeltdownData } from '../types/database';
import { createMeltdown, getMeltdownsByChild, updateMeltdown, addToQueue } from '../lib/database';
import { transcribeAudio, structureTranscript } from '../lib/api';

interface MeltdownState {
  meltdowns: Meltdown[];
  isLoading: boolean;
  isRecording: boolean;
  currentRecording: {
    uri?: string;
    duration?: number;
    transcript?: string;
    structuredData?: StructuredMeltdownData;
  } | null;
  
  // Actions
  loadMeltdowns: (childId: string) => Promise<void>;
  startRecording: () => void;
  stopRecording: (audioUri: string, duration: number) => void;
  processRecording: () => Promise<void>;
  createQuickMeltdown: (childId: string) => Promise<void>;
  saveMeltdown: (childId: string, data: Partial<Meltdown>) => Promise<void>;
  updateMeltdownData: (id: string, updates: Partial<Meltdown>) => Promise<void>;
  clearCurrentRecording: () => void;
}

export const useMeltdownStore = create<MeltdownState>((set, get) => ({
  meltdowns: [],
  isLoading: false,
  isRecording: false,
  currentRecording: null,
  
  loadMeltdowns: async (childId: string) => {
    set({ isLoading: true });
    try {
      const meltdowns = await getMeltdownsByChild(childId);
      set({ meltdowns, isLoading: false });
    } catch (error) {
      console.error('Failed to load meltdowns:', error);
      set({ isLoading: false });
    }
  },
  
  startRecording: () => {
    set({ 
      isRecording: true,
      currentRecording: {}
    });
  },
  
  stopRecording: (audioUri: string, duration: number) => {
    set({ 
      isRecording: false,
      currentRecording: { uri: audioUri, duration }
    });
  },
  
  processRecording: async () => {
    const { currentRecording } = get();
    if (!currentRecording?.uri) return;
    
    try {
      // Add to transcription queue for offline support
      await addToQueue({
        type: 'transcribe',
        payload: { uri: currentRecording.uri },
        status: 'pending',
      });
      
      // Try immediate transcription if online
      const transcriptResult = await transcribeAudio(currentRecording.uri);
      
      if (transcriptResult.success && transcriptResult.transcript) {
        const structureResult = await structureTranscript(transcriptResult.transcript);
        
        set({
          currentRecording: {
            ...currentRecording,
            transcript: transcriptResult.transcript,
            structuredData: structureResult.success ? structureResult : undefined,
          }
        });
      }
    } catch (error) {
      console.error('Failed to process recording:', error);
    }
  },
  
  createQuickMeltdown: async (childId: string) => {
    try {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const occurred_at = new Date().toISOString();
      
      const newMeltdown = await createMeltdown({
        id,
        child_id: childId,
        occurred_at,
      });
      
      const { meltdowns } = get();
      set({ meltdowns: [newMeltdown, ...meltdowns] });
    } catch (error) {
      console.error('Failed to create quick meltdown:', error);
      throw error;
    }
  },
  
  saveMeltdown: async (childId: string, data: Partial<Meltdown>) => {
    try {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const occurred_at = data.occurred_at || new Date().toISOString();
      
      const newMeltdown = await createMeltdown({
        id,
        child_id: childId,
        occurred_at,
        ...data,
      });
      
      const { meltdowns } = get();
      set({ 
        meltdowns: [newMeltdown, ...meltdowns],
        currentRecording: null,
      });
    } catch (error) {
      console.error('Failed to save meltdown:', error);
      throw error;
    }
  },
  
  updateMeltdownData: async (id: string, updates: Partial<Meltdown>) => {
    try {
      await updateMeltdown(id, updates);
      
      const { meltdowns } = get();
      const updatedMeltdowns = meltdowns.map(m => 
        m.id === id ? { ...m, ...updates } : m
      );
      set({ meltdowns: updatedMeltdowns });
    } catch (error) {
      console.error('Failed to update meltdown:', error);
      throw error;
    }
  },
  
  clearCurrentRecording: () => {
    set({ currentRecording: null });
  },
}));