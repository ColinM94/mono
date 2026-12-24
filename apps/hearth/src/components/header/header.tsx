import { GearSixIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { type Connection, useBridgeStore } from 'stores/bridgeStore.ts';
import { getGroupedLight, getHome, getResourcesOfType } from 'utils/resources.ts';

import styles from './styles.module.css';

const CONNECTION_LABELS: Record<Connection, string> = {
  connecting: 'Connecting',
  live: 'Live',
  offline: 'Bridge offline',
};

interface Props {
  isSettingsOpen: boolean;
  onSettingsToggle: () => void;
}

export const Header = (props: Props) => {
  const { isSettingsOpen, onSettingsToggle } = props;

  const bridge = useBridgeStore((state) => state.bridge)!;
  const resources = useBridgeStore((state) => state.resources);
  const hasLoadedResources = useBridgeStore((state) => state.hasLoadedResources);
  const connection = useBridgeStore((state) => state.connection);

  const lights = getResourcesOfType(resources, 'light');
  const lightsOn = lights.filter((light) => light.on.on).length;
  const homeLights = getGroupedLight(resources, getHome(resources));

  let heading = 'All lights off';
  if (lightsOn === lights.length && lights.length) heading = 'All lights on';
  else if (lightsOn) heading = `${lightsOn} of ${lights.length} lights on`;

  return (
    <header className={styles.header}>
      <div className={styles.titles}>
        {/* <span className={styles.bridgeName}>
          <span className={classes(styles.dot, styles[connection])} />
          {bridge.name} · {CONNECTION_LABELS[connection]}
        </span> */}
        <h1 className={styles.heading}>{hasLoadedResources ? heading : 'Hearth'}</h1>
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
