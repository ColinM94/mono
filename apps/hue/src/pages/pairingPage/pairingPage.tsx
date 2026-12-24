import * as React from 'react';
import { ArrowRightIcon, CircleNotchIcon } from '@phosphor-icons/react';

import { discoverBridges, getErrorMessage, pairBridge } from 'services/bridge.ts';
import { type BridgeSummary } from 'types/bridge.ts';

import styles from './styles.module.css';

/** The bridge only hands out a key for 30 seconds after its button is pressed. */
const PAIRING_WINDOW = 30_000;
const PAIRING_RETRY = 1500;

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const PairingPage = () => {
  const [bridges, setBridges] = React.useState<BridgeSummary[] | null>(null);
  const [manualHost, setManualHost] = React.useState('');
  const [pairingHost, setPairingHost] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    discoverBridges()
      .then(setBridges)
      .catch(() => setBridges([]));
  }, []);

  // Keep asking the bridge for a key until its link button is pressed or the window closes.
  React.useEffect(() => {
    if (!pairingHost) return;

    let isCancelled = false;
    const deadline = Date.now() + PAIRING_WINDOW;

    const tryPairing = async () => {
      while (!isCancelled && Date.now() < deadline) {
        try {
          if ((await pairBridge(pairingHost)) === 'paired') return;
        } catch (pairError) {
          if (isCancelled) return;
          setError(getErrorMessage(pairError));
          setPairingHost(null);
          return;
        }
        await wait(PAIRING_RETRY);
      }

      if (isCancelled) return;
      setError('The link button wasn’t pressed in time. Try again.');
      setPairingHost(null);
    };

    void tryPairing();

    return () => {
      isCancelled = true;
    };
  }, [pairingHost]);

  const startPairing = (host: string) => {
    setError(null);
    setPairingHost(host.trim());
  };

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <div aria-hidden className={styles.orb} />

        {pairingHost ? (
          <div className={styles.waiting}>
            <div aria-hidden className={styles.bridge}>
              <span className={styles.linkButton} />
            </div>
            <h1 className={styles.heading}>Press the link button</h1>
            <p className={styles.text}>
              It’s the large round button on top of your bridge at {pairingHost}.
            </p>
            <div className={styles.timer}>
              <span className={styles.timerFill} />
            </div>
            <button
              type="button"
              onClick={() => setPairingHost(null)}
              className={styles.secondaryButton}
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <div className={styles.intro}>
              <h1 className={styles.heading}>Connect your Hue Bridge</h1>
              <p className={styles.text}>
                Choose your bridge, then press the link button on it to let this app control your
                lights.
              </p>
            </div>

            <div className={styles.bridges}>
              {bridges === null && (
                <div className={styles.searching}>
                  <CircleNotchIcon className={styles.spinner} />
                  Looking for bridges on your network…
                </div>
              )}

              {bridges?.length === 0 && (
                <p className={styles.notFound}>
                  No bridge found automatically. Enter its IP address below.
                </p>
              )}

              {bridges?.map((bridge) => (
                <button
                  key={bridge.id}
                  type="button"
                  onClick={() => startPairing(bridge.host)}
                  className={styles.bridgeOption}
                >
                  <span className={styles.bridgeText}>
                    <span className={styles.bridgeName}>{bridge.name}</span>
                    <span className={styles.bridgeHost}>{bridge.host}</span>
                  </span>
                  <ArrowRightIcon />
                </button>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (manualHost.trim()) startPairing(manualHost);
              }}
              className={styles.manual}
            >
              <label htmlFor="bridge-host" className={styles.label}>
                Bridge IP address
              </label>
              <div className={styles.manualRow}>
                <input
                  id="bridge-host"
                  value={manualHost}
                  placeholder="192.168.1.20"
                  inputMode="decimal"
                  autoComplete="off"
                  onChange={(event) => setManualHost(event.target.value)}
                  className={styles.input}
                />
                <button
                  type="submit"
                  disabled={!manualHost.trim()}
                  className={styles.primaryButton}
                >
                  Connect
                </button>
              </div>
            </form>
          </>
        )}

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>
    </main>
  );
};
