import { GearSixIcon, LightbulbIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { type Connection, useBridgeStore } from 'stores/bridgeStore.ts';
import { getGroupedLight, getHome } from 'utils/resources.ts';

import styles from './styles.module.css';

const CONNECTION_LABELS: Record<Connection, string> = {
  connecting: 'Connecting',
  live: 'Live',
  offline: 'Offline',
};

interface Props {
  isSettingsOpen: boolean;
  onSettingsToggle: () => void;
}

export const Header = (props: Props) => {
  const { isSettingsOpen, onSettingsToggle } = props;

  const bridge = useBridgeStore((state) => state.bridge)!;
  const resources = useBridgeStore((state) => state.resources);
  const connection = useBridgeStore((state) => state.connection);

  const homeLights = getGroupedLight(resources, getHome(resources));

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.titles}>
          <h1 className={styles.heading}>Hearth</h1>
          <span
            title={`${bridge.name} · ${CONNECTION_LABELS[connection]}`}
            className={styles.connection}
          >
            <span className={styles.connectionText}>{bridge.name}</span>
            <span
              role="img"
              aria-label={CONNECTION_LABELS[connection]}
              className={classes(styles.dot, styles[connection])}
            />
          </span>
        </div>
      </div>

      <div className={styles.actions}>
        {homeLights && (
          // The whole chip is the click target: a label passes its clicks to the switch inside.
          <label className={styles.allLights}>
            <LightbulbIcon aria-hidden weight={homeLights.on?.on ? 'fill' : 'regular'} />
            <Toggle
              checked={Boolean(homeLights.on?.on)}
              label={`Turn all lights ${homeLights.on?.on ? 'off' : 'on'}`}
              onChange={(on) => updateResource('grouped_light', homeLights.id, { on: { on } })}
            />
          </label>
        )}

        <button
          type="button"
          aria-label="Bridge settings"
          aria-expanded={isSettingsOpen}
          onClick={onSettingsToggle}
          className={styles.iconButton}
        >
          <GearSixIcon />
        </button>
      </div>
    </header>
  );
};
