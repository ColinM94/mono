import * as React from 'react';
import { GearSixIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { type Connection, useBridgeStore } from 'stores/bridgeStore.ts';
import { getGroupedLight, getHome } from 'utils/resources.ts';

import styles from './styles.module.css';

const CONNECTION_LABELS: Record<Connection, string> = {
  connecting: 'Connecting',
  live: 'Live',
  offline: 'Bridge offline',
};

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const getGreeting = (date: Date) => {
  const hour = date.getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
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

  // Re-render each minute so the greeting and date roll over on their own.
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span aria-hidden className={styles.mark} />
        <div className={styles.titles}>
          {/* <span className={styles.bridgeName}>
            <span className={classes(styles.dot, styles[connection])} />
            {bridge.name} · {CONNECTION_LABELS[connection]}
          </span> */}
          <h1 className={styles.heading}>Hearth</h1>
          <span className={styles.greeting}>
            {getGreeting(now)} · {DATE_FORMAT.format(now)}
          </span>
        </div>
      </div>

      <div className={styles.actions}>
        {homeLights && (
          <label className={styles.allLights}>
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
