import { type User } from 'firebase/auth';
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  isInitialised: boolean;
}

export const useAuthStore = create<AuthState>(() => ({
  user: null,
  isInitialised: false,
}));
