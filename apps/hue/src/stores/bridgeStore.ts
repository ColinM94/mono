import { create } from 'zustand';

import { type BridgeSummary } from 'types/bridge.ts';
import { type HueResource } from 'types/hue.ts';

/** `offline` means this server is up but has lost the bridge. */
export type Connection = 'connecting' | 'live' | 'offline';

interface BridgeState {
  isInitialised: boolean;
  bridge: BridgeSummary | null;
  resources: Record<string, HueResource>;
  hasLoadedResources: boolean;
  connection: Connection;
  error: string | null;
}

export const useBridgeStore = create<BridgeState>(() => ({
  isInitialised: false,
  bridge: null,
  resources: {},
  hasLoadedResources: false,
  connection: 'connecting',
  error: null,
}));
