import { XIcon } from '@phosphor-icons/react';

import { dismissError, forgetBridge, UNAUTHORISED_MESSAGE } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';

import styles from './styles.module.css';

/** The latest bridge error, with a way to pair again when the bridge rejected the app. */
export const ErrorBanner = () => {
  const error = useBridgeStore((state) => state.error);

  if (!error) return null;

  return (
    <div role="alert" className={styles.banner}>
      <span>{error}</span>
      {error === UNAUTHORISED_MESSAGE ? (
        <button type="button" onClick={() => void forgetBridge()} className={styles.pairButton}>
          Pair again
        </button>
      ) : (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={dismissError}
          className={styles.dismissButton}
        >
          <XIcon />
        </button>
      )}
    </div>
  );
};
