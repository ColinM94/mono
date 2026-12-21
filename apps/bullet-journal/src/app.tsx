import * as React from 'react';

import { HomePage } from 'pages/homePage/homePage.tsx';
import { LoginPage } from 'pages/loginPage/loginPage.tsx';
import { listenToAuth } from 'services/auth.ts';
import { useAuthStore } from 'stores/authStore.ts';

export const App = () => {
  const user = useAuthStore((state) => state.user);
  const isInitialised = useAuthStore((state) => state.isInitialised);

  React.useEffect(() => listenToAuth(), []);

  if (!isInitialised) return null;
  if (!user) return <LoginPage />;

  return <HomePage />;
};
