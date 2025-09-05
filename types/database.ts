export interface Child {
  id: string;
  name: string;
  birthdate?: string;
  created_at: string;
}

export interface Meltdown {
  id: string;
  child_id: string;
  occurred_at: string;
  duration_minutes?: number;
  severity?: number; // 1-5 scale
  trigger_tags?: string[];
  behaviors?: string[];
  calming_actions?: string[];
  notes?: string;
  raw_transcript?: string;
  ai_version?: string;
  synced_at?: string;
  deleted?: number;
}

export interface Report {
  id: string;
  child_id: string;
  range_from: string;
  range_to: string;
  url?: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  tier: 'FREE' | 'PARENT_ESSENTIALS' | 'PARENT_PREMIUM' | 'THERAPIST_PRO';
  auth_provider: string;
  created_at: string;
}

export interface QueueItem {
  id: string;
  type: 'transcribe' | 'sync' | 'report';
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface StructuredMeltdownData {
  durationMinutes?: number;
  severity?: number;
  triggerTags?: string[];
  behaviors?: string[];
  calmingActions?: string[];
  notes?: string;
}