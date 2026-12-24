import * as React from 'react';

import { HomePage } from 'pages/homePage/homePage.tsx';
import { PairingPage } from 'pages/pairingPage/pairingPage.tsx';
import { loadStatus } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';

export const App = () => {
  const isInitialised = useBridgeStore((state) => state.isInitialised);
  const bridge = useBridgeStore((state) => state.bridge);

  React.useEffect(() => {
    void loadStatus();
  }, []);

  if (!isInitialised) return null;
  if (!bridge) return <PairingPage />;

  return <HomePage key={bridge.id} />;
};
