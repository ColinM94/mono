import * as React from 'react';
import { CircleNotchIcon, GearSixIcon, XIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { AccessoryCard } from 'components/accessoryCard/accessoryCard.tsx';
import { GroupCard } from 'components/groupCard/groupCard.tsx';
import { LightTile } from 'components/lightTile/lightTile.tsx';
import { Toggle } from 'components/toggle/toggle.tsx';
import {
  dismissError,
  forgetBridge,
  getErrorMessage,
  listenToEvents,
  updateResource,
  UNAUTHORISED_MESSAGE,
} from 'services/bridge.ts';
import { type Connection, useBridgeStore } from 'stores/bridgeStore.ts';
import {
  getAccessories,
  getGroupedLight,
  getGroups,
  getHome,
  getLightsWithoutRoom,
  getResourcesOfType,
} from 'utils/resources.ts';

import styles from './styles.module.css';

const CONNECTION_LABELS: Record<Connection, string> = {
  connecting: 'Connecting',
  live: 'Live',
  offline: 'Bridge offline',
};

export const HomePage = () => {
  const bridge = useBridgeStore((state) => state.bridge)!;
  const resources = useBridgeStore((state) => state.resources);
  const hasLoadedResources = useBridgeStore((state) => state.hasLoadedResources);
  const connection = useBridgeStore((state) => state.connection);
  const error = useBridgeStore((state) => state.error);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  React.useEffect(() => listenToEvents(), []);

  const handleForget = () => {
    if (
      !window.confirm(`Forget ${bridge.name}? You’ll need to press its link button to pair again.`)
    ) {
      return;
    }
    forgetBridge().catch((forgetError: unknown) =>
      useBridgeStore.setState({ error: getErrorMessage(forgetError) }),
    );
  };

  const lights = getResourcesOfType(resources, 'light');
  const lightsOn = lights.filter((light) => light.on.on).length;
  const homeLights = getGroupedLight(resources, getHome(resources));
  const rooms = getGroups(resources, 'room');
  const zones = getGroups(resources, 'zone');
  const loneLights = getLightsWithoutRoom(resources);
  const accessories = getAccessories(resources);

  let heading = 'All lights off';
  if (lightsOn === lights.length && lights.length) heading = 'All lights on';
  else if (lightsOn) heading = `${lightsOn} of ${lights.length} lights on`;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titles}>
          <span className={styles.bridgeName}>
            <span className={classes(styles.dot, styles[connection])} />
            {bridge.name} · {CONNECTION_LABELS[connection]}
          </span>
          <h1 className={styles.heading}>{hasLoadedResources ? heading : 'Hearth'}</h1>
        </div>

        <div className={styles.actions}>
          {homeLights && (
            <label className={styles.allLights}>
              <span>All</span>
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
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={styles.iconButton}
          >
            <GearSixIcon />
          </button>
        </div>
      </header>

      {isSettingsOpen && (
        <div className={styles.settings}>
          <div className={styles.settingsText}>
            <span className={styles.settingsName}>{bridge.name}</span>
            <span className={styles.settingsDetail}>
              {bridge.host} · {bridge.id}
            </span>
          </div>
          <button type="button" onClick={handleForget} className={styles.dangerButton}>
            Forget bridge
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className={styles.error}>
          <span>{error}</span>
          {error === UNAUTHORISED_MESSAGE ? (
            <button
              type="button"
              onClick={() => void forgetBridge()}
              className={styles.dangerButton}
            >
              Pair again
            </button>
          ) : (
            <button
              type="button"
              aria-label="Dismiss"
              onClick={dismissError}
              className={styles.iconButton}
            >
              <XIcon />
            </button>
          )}
        </div>
      )}

      {!hasLoadedResources ? (
        <div className={styles.loading}>
          <CircleNotchIcon className={styles.spinner} />
          <span>Connecting to {bridge.name}…</span>
        </div>
      ) : (
        <>
          {rooms.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionHeading}>Rooms</h2>
              <div className={styles.groups}>
                {rooms.map((room) => (
                  <GroupCard key={room.id} groupId={room.id} />
                ))}
              </div>
            </section>
          )}

          {zones.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionHeading}>Zones</h2>
              <div className={styles.groups}>
                {zones.map((zone) => (
                  <GroupCard key={zone.id} groupId={zone.id} />
                ))}
              </div>
            </section>
          )}

          {loneLights.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionHeading}>Not in a room</h2>
              <div className={styles.tiles}>
                {loneLights.map((light) => (
                  <LightTile key={light.id} lightId={light.id} />
                ))}
              </div>
            </section>
          )}

          {accessories.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionHeading}>Sensors and switches</h2>
              <div className={styles.tiles}>
                {accessories.map((device) => (
                  <AccessoryCard key={device.id} deviceId={device.id} />
                ))}
              </div>
            </section>
          )}

          {!lights.length && !accessories.length && (
            <p className={styles.empty}>
              This bridge has no lights yet. Add them in the Hue app, and they will show up here.
            </p>
          )}
        </>
      )}
    </main>
  );
};
