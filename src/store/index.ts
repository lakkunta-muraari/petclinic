import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),
}));

// ─── App store ────────────────────────────────────────────────────────────────
interface AppState {
  isDarkMode: boolean;
  searchRadius: number;
  selectedCategory: string | null;
  toggleDarkMode: () => void;
  setSearchRadius: (radius: number) => void;
  setSelectedCategory: (cat: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isDarkMode: false,
  searchRadius: 10,
  selectedCategory: null,
  toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),
  setSearchRadius: (searchRadius) => set({ searchRadius }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
}));
