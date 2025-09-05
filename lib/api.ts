import { StructuredMeltdownData } from '../types/database';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export interface TranscriptionResponse {
  transcript: string;
  success: boolean;
  error?: string;
}

export interface StructureResponse extends StructuredMeltdownData {
  success: boolean;
  error?: string;
}

export interface ReportResponse {
  url: string;
  reportId: string;
  success: boolean;
  error?: string;
}

function maskPII(text: string): string {
  // Simple PII masking - replace common names and personal identifiers
  const commonNames = ['mom', 'dad', 'mommy', 'daddy', 'mama', 'papa'];
  let masked = text.toLowerCase();
  
  commonNames.forEach(name => {
    const regex = new RegExp(`\\b${name}\\b`, 'gi');
    masked = masked.replace(regex, '[PARENT]');
  });
  
  // Mask potential child names (words starting with capital letters that aren't common words)
  masked = masked.replace(/\b[A-Z][a-z]+\b/g, (match) => {
    const commonWords = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (commonWords.includes(match)) {
      return match;
    }
    return '[CHILD]';
  });
  
  return masked;
}

export async function transcribeAudio(audioUri: string): Promise<TranscriptionResponse> {
  try {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    } as any);

    const response = await fetch(`${API_BASE_URL}/api/transcribe`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Transcription failed');
    }

    return {
      transcript: data.transcript,
      success: true,
    };
  } catch (error) {
    console.error('Transcription error:', error);
    return {
      transcript: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function structureTranscript(transcript: string): Promise<StructureResponse> {
  try {
    const maskedTranscript = maskPII(transcript);
    
    const response = await fetch(`${API_BASE_URL}/api/structure`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ transcript: maskedTranscript }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Structure extraction failed');
    }

    return {
      ...data,
      success: true,
    };
  } catch (error) {
    console.error('Structure extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function generateReport(childId: string, rangeFrom: string, rangeTo: string): Promise<ReportResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reports/pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        childId,
        rangeFrom,
        rangeTo,
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Report generation failed');
    }

    return {
      url: data.url,
      reportId: data.reportId,
      success: true,
    };
  } catch (error) {
    console.error('Report generation error:', error);
    return {
      url: '',
      reportId: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}