import { userDefault } from 'constants/defaults.ts';

import { createStore } from '@mono/zustand/utils';

import type { Toast } from 'types/toast.ts';
import type { User } from 'types/user.ts';

export type State = {
  user: User;
  toast: Toast | null;
};

export type Actions = {
  updateAppStore: (update: Partial<State>) => void;
  showToast: (text: string, type?: Toast['type']) => void;
  deleteToast: () => void;
};

export const useAppStore = createStore<State & Actions>(
  (set) => ({
    user: userDefault(),
    toast: null,
    showToast: (text, type) =>
      set({
        toast: {
          text,
          type,
          createdAt: Date.now(),
        },
      }),
    deleteToast: () => set({ toast: null }),
    updateAppStore: (update) => set(update),
  }),
  {
    name: 'app',
    partialize: (state) => ({ user: state.user }),
  }
);
