/** The paired bridge as the app sees it. The app key stays on the server. */
export interface BridgeSummary {
  /** IP address, or `address:port` when the bridge is not on 443. */
  host: string;
  id: string;
  name: string;
}

export type PairStatus = 'paired' | 'linkButtonNotPressed';
