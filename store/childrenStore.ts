import { create } from 'zustand';
import { Child } from '../types/database';
import { createChild, getChildren } from '../lib/database';

interface ChildrenState {
  children: Child[];
  selectedChild: Child | null;
  isLoading: boolean;
  
  // Actions
  loadChildren: () => Promise<void>;
  addChild: (name: string, birthdate?: string) => Promise<void>;
  selectChild: (child: Child) => void;
}

export const useChildrenStore = create<ChildrenState>((set, get) => ({
  children: [],
  selectedChild: null,
  isLoading: false,
  
  loadChildren: async () => {
    set({ isLoading: true });
    try {
      const children = await getChildren();
      set({ children, isLoading: false });
      
      // Auto-select first child if none selected
      const { selectedChild } = get();
      if (!selectedChild && children.length > 0) {
        set({ selectedChild: children[0] });
      }
    } catch (error) {
      console.error('Failed to load children:', error);
      set({ isLoading: false });
    }
  },
  
  addChild: async (name: string, birthdate?: string) => {
    try {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const newChild = await createChild({ id, name, birthdate });
      
      const { children } = get();
      const updatedChildren = [...children, newChild];
      
      set({ 
        children: updatedChildren,
        selectedChild: newChild // Auto-select newly created child
      });
    } catch (error) {
      console.error('Failed to add child:', error);
      throw error;
    }
  },
  
  selectChild: (child: Child) => set({ selectedChild: child }),
}));