import { create } from 'zustand';
import { User } from '../types/database';

export type UserTier = 'FREE' | 'PARENT_ESSENTIALS' | 'PARENT_PREMIUM' | 'THERAPIST_PRO';

export const TIER_LIMITS = {
  FREE: {
    insights_days: 7,
    max_reports: 1,
    voice_logging: false,
    unlimited_reports: false,
  },
  PARENT_ESSENTIALS: {
    insights_days: 30,
    max_reports: 12, // monthly reports
    voice_logging: false,
    unlimited_reports: false,
  },
  PARENT_PREMIUM: {
    insights_days: 30,
    max_reports: Infinity,
    voice_logging: true,
    unlimited_reports: true,
  },
  THERAPIST_PRO: {
    insights_days: 365,
    max_reports: Infinity,
    voice_logging: true,
    unlimited_reports: true,
    multi_child: true,
  },
};

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  currentTier: UserTier;
  
  // Development mode for tier testing
  isDevelopmentMode: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setTier: (tier: UserTier) => void;
  toggleDevelopmentMode: () => void;
  
  // Tier checking utilities
  canUseFeature: (feature: keyof typeof TIER_LIMITS.FREE) => boolean;
  getInsightsDays: () => number;
  getMaxReports: () => number;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  currentTier: 'FREE',
  isDevelopmentMode: __DEV__, // Enable in development by default
  
  setUser: (user) => set({ 
    user, 
    isAuthenticated: !!user,
    currentTier: user?.tier || 'FREE'
  }),
  
  setTier: (tier) => set({ currentTier: tier }),
  
  toggleDevelopmentMode: () => set((state) => ({ 
    isDevelopmentMode: !state.isDevelopmentMode 
  })),
  
  canUseFeature: (feature) => {
    const { currentTier } = get();
    const limits = TIER_LIMITS[currentTier];
    return limits[feature] === true;
  },
  
  getInsightsDays: () => {
    const { currentTier } = get();
    return TIER_LIMITS[currentTier].insights_days;
  },
  
  getMaxReports: () => {
    const { currentTier } = get();
    return TIER_LIMITS[currentTier].max_reports;
  },
}));