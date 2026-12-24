import * as React from 'react';
import { ArrowLeftIcon, CircleNotchIcon } from '@phosphor-icons/react';
import { Link } from 'wouter';

import { AccessoryCard } from 'components/accessoryCard/accessoryCard.tsx';
import { ErrorBanner } from 'components/errorBanner/errorBanner.tsx';
import { GroupCard } from 'components/groupCard/groupCard.tsx';
import { LightTile } from 'components/lightTile/lightTile.tsx';
import { SceneList } from 'components/sceneList/sceneList.tsx';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type Group } from 'types/hue.ts';
import { getGroupAccessories, getGroupLights, getGroupScenes } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  groupId: string;
}

/** One room or zone: its controls, scenes, every light, and the switches that act on it. */
export const GroupPage = (props: Props) => {
  const { groupId } = props;
  const resources = useBridgeStore((state) => state.resources);
  const hasLoadedResources = useBridgeStore((state) => state.hasLoadedResources);

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const resource = resources[groupId];
  const group = resource?.type === 'room' || resource?.type === 'zone' ? (resource as Group) : null;

  const backLink = (
    <Link href="/" className={styles.back}>
      <ArrowLeftIcon />
      All rooms
    </Link>
  );

  if (!hasLoadedResources) {
    return (
      <main className={styles.page}>
        {backLink}
        <div className={styles.message}>
          <CircleNotchIcon className={styles.spinner} />
          Loading…
        </div>
      </main>
    );
  }

  if (!group) {
    return (
      <main className={styles.page}>
        {backLink}
        <p className={styles.message}>This room or zone doesn’t exist any more.</p>
      </main>
    );
  }

  const scenes = getGroupScenes(resources, group);
  const lights = getGroupLights(resources, group);
  const accessories = getGroupAccessories(resources, group);

  return (
    <main className={styles.page}>
      <nav>{backLink}</nav>

      <GroupCard groupId={group.id} isPageHeader />

      <ErrorBanner />

      {scenes.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Scenes</h2>
          <SceneList scenes={scenes} isWrapped />
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Lights</h2>
        {lights.length ? (
          <div className={styles.tiles}>
            {lights.map((light) => (
              <LightTile key={light.id} lightId={light.id} />
            ))}
          </div>
        ) : (
          <p className={styles.message}>No lights in this {group.type} yet.</p>
        )}
      </section>

      {accessories.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Switches</h2>
          <div className={styles.tiles}>
            {accessories.map((device) => (
              <AccessoryCard key={device.id} deviceId={device.id} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
