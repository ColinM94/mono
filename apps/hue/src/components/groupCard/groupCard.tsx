import * as React from 'react';
import { CaretDownIcon } from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { LightTile } from 'components/lightTile/lightTile.tsx';
import { SceneList } from 'components/sceneList/sceneList.tsx';
import { Slider } from 'components/slider/slider.tsx';
import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type Group } from 'types/hue.ts';
import { getLightRgb, type Rgb, toCss } from 'utils/color.ts';
import { getGroupIcon } from 'utils/icons.ts';
import { getGroupedLight, getGroupLights, getGroupScenes } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  groupId: string;
}

const averageColor = (colors: Rgb[]): Rgb => {
  const sum = colors.reduce<Rgb>(
    (total, color) => [total[0] + color[0], total[1] + color[1], total[2] + color[2]],
    [0, 0, 0],
  );
  return sum.map((value) => value / colors.length) as Rgb;
};

/** A room or zone: switch and dim it as a whole, or open it for scenes and single lights. */
export const GroupCard = (props: Props) => {
  const { groupId } = props;
  const resources = useBridgeStore((state) => state.resources);
  const [isExpanded, setIsExpanded] = React.useState(false);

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
      className={classes(styles.card, isOn && styles.on, isExpanded && styles.expanded)}
    >
      <div className={styles.header}>
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className={styles.title}
        >
          <span className={styles.icon}>
            <GroupIcon weight={isOn ? 'fill' : 'regular'} />
          </span>
          <span className={styles.text}>
            <span className={styles.name}>{name}</span>
            <span className={styles.summary}>{summary}</span>
          </span>
          <CaretDownIcon className={styles.caret} />
        </button>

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

      {isExpanded && (
        <div className={styles.details}>
          <SceneList scenes={getGroupScenes(resources, group)} />
          <div className={styles.lights}>
            {lights.map((light) => (
              <LightTile key={light.id} lightId={light.id} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
