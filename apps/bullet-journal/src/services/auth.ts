import { onAuthStateChanged } from '@mono/firebase/auth';

import { useAuthStore } from 'stores/authStore.ts';

export const listenToAuth = () =>
  onAuthStateChanged((user) => {
    useAuthStore.setState({ user, isInitialised: true });
  });
