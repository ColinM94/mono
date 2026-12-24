import * as React from 'react';

import { PairingPage } from 'pages/pairingPage/pairingPage.tsx';
import { listenToEvents, loadStatus } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';

import { Router } from './router.tsx';

/** Stays mounted across pages, so the live connection to the bridge is not dropped on navigation. */
const PairedApp = () => {
  React.useEffect(() => listenToEvents(), []);

  return <Router />;
};

export const App = () => {
  const isInitialised = useBridgeStore((state) => state.isInitialised);
  const bridge = useBridgeStore((state) => state.bridge);

  React.useEffect(() => {
    void loadStatus();
  }, []);

  if (!isInitialised) return null;
  if (!bridge) return <PairingPage />;

  return <PairedApp key={bridge.id} />;
};
