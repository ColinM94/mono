import type * as React from 'react';
import { CaretRightIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';
import { Link } from 'wouter';

import { Slider } from 'components/slider/slider.tsx';
import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type Group } from 'types/hue.ts';
import { getLightRgb, type Rgb, toCss } from 'utils/color.ts';
import { getGroupIcon } from 'utils/icons.ts';
import { getGroupedLight, getGroupLights, getGroupPath } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  groupId: string;
  /** On the room's own page the card is its header, so it is not a link. */
  isPageHeader?: boolean;
}

const averageColor = (colors: Rgb[]): Rgb => {
  const sum = colors.reduce<Rgb>(
    (total, color) => [total[0] + color[0], total[1] + color[1], total[2] + color[2]],
    [0, 0, 0],
  );
  return sum.map((value) => value / colors.length) as Rgb;
};

/** A room or zone: switch and dim it as a whole, or open its page for scenes and single lights. */
export const GroupCard = (props: Props) => {
  const { groupId, isPageHeader } = props;
  const resources = useBridgeStore((state) => state.resources);

  const group = resources[groupId] as Group | undefined;
  if (!group) return null;

  const name = group.metadata?.name ?? 'Group';
  const groupedLight = getGroupedLight(resources, group);
  const lights = getGroupLights(resources, group);
  const lightsOn = lights.filter((light) => light.on.on);
  const isOn = groupedLight?.on?.on ?? lightsOn.length > 0;
  const brightness = groupedLight?.dimming?.brightness ?? 0;
  const canDim = lights.some((light) => light.dimming);

  const colors = lightsOn.map(getLightRgb);
  const firstColor = colors[0] ? toCss(colors[0]) : 'transparent';
  const lastColor = colors.length ? toCss(colors[colors.length - 1]) : 'transparent';
  const fillColor = colors.length ? toCss(averageColor(colors)) : 'rgb(255 255 255 / 18%)';
  const GroupIcon = getGroupIcon(group.metadata?.archetype);

  let summary = 'No lights';
  if (lights.length) {
    if (!lightsOn.length) summary = 'All off';
    else if (lightsOn.length === lights.length) summary = `All on · ${Math.round(brightness)}%`;
    else summary = `${lightsOn.length} of ${lights.length} on · ${Math.round(brightness)}%`;
  }

  const titleContent = (
    <>
      <span className={styles.icon}>
        <GroupIcon weight={isOn ? 'fill' : 'regular'} />
      </span>
      <span className={styles.text}>
        {isPageHeader ? (
          <h1 className={styles.name}>{name}</h1>
        ) : (
          <span className={styles.name}>{name}</span>
        )}
        <span className={styles.summary}>{summary}</span>
      </span>
    </>
  );

  const setGroup = (patch: { on?: { on: boolean }; dimming?: { brightness: number } }) => {
    if (groupedLight) updateResource('grouped_light', groupedLight.id, patch);
  };

  return (
    <section
      style={
        {
          '--glow-start': firstColor,
          '--glow-end': lastColor,
          '--glow-strength': isOn ? `${Math.round(18 + brightness * 0.3)}%` : '0%',
        } as React.CSSProperties
      }
      className={classes(styles.card, isOn && styles.on, isPageHeader && styles.pageHeader)}
    >
      <div className={styles.header}>
        {isPageHeader ? (
          <div className={styles.title}>{titleContent}</div>
        ) : (
          <Link href={getGroupPath(group)} className={styles.title}>
            {titleContent}
            <CaretRightIcon className={styles.caret} />
          </Link>
        )}

        <Toggle
          checked={isOn}
          label={`Turn ${name} ${isOn ? 'off' : 'on'}`}
          disabled={!groupedLight}
          onChange={(on) => setGroup({ on: { on } })}
        />
      </div>

      {canDim && (
        <Slider
          value={isOn ? brightness : 0}
          min={0}
          max={100}
          label={`${name} brightness`}
          valueText={`${Math.round(brightness)}%`}
          fillColor={fillColor}
          disabled={!groupedLight}
          onChange={(value) =>
            setGroup(
              value === 0
                ? { on: { on: false } }
                : { on: { on: true }, dimming: { brightness: value } },
            )
          }
        />
      )}
    </section>
  );
};
