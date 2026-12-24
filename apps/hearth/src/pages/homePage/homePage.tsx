import * as React from 'react';
import { CircleNotchIcon } from '@phosphor-icons/react';

import { AccessoryCard } from 'components/accessoryCard/accessoryCard.tsx';
import { ErrorBanner } from 'components/errorBanner/errorBanner.tsx';
import { GroupCard } from 'components/groupCard/groupCard.tsx';
import { Header } from 'components/header/header.tsx';
import { LightTile } from 'components/lightTile/lightTile.tsx';
import { forgetBridge, getErrorMessage } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import {
  getAccessories,
  getGroups,
  getLightsWithoutRoom,
  getResourcesOfType,
} from 'utils/resources.ts';

import styles from './styles.module.css';

export const HomePage = () => {
  const bridge = useBridgeStore((state) => state.bridge)!;
  const resources = useBridgeStore((state) => state.resources);
  const hasLoadedResources = useBridgeStore((state) => state.hasLoadedResources);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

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
  const rooms = getGroups(resources, 'room');
  const zones = getGroups(resources, 'zone');
  const loneLights = getLightsWithoutRoom(resources);
  const accessories = getAccessories(resources);

  return (
    <main className={styles.page}>
      <Header
        isSettingsOpen={isSettingsOpen}
        onSettingsToggle={() => setIsSettingsOpen(!isSettingsOpen)}
      />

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

      <ErrorBanner />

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
