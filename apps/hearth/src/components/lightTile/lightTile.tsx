import * as React from 'react';
import { classes } from '@mono/shared/utils';

import { LightControls } from 'components/lightControls/lightControls.tsx';
import { Slider } from 'components/slider/slider.tsx';
import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type Light } from 'types/hue.ts';
import { getLightRgb, toCss } from 'utils/color.ts';
import { getLightIcon } from 'utils/icons.ts';
import { getDevice, isReachable } from 'utils/resources.ts';

import styles from './styles.module.css';

interface Props {
  lightId: string;
}

export const LightTile = (props: Props) => {
  const { lightId } = props;
  const resources = useBridgeStore((state) => state.resources);
  const [isExpanded, setIsExpanded] = React.useState(false);

  const light = resources[lightId] as Light | undefined;
  if (!light) return null;

  const isOn = light.on.on;
  const reachable = isReachable(resources, light);
  const brightness = light.dimming?.brightness ?? 100;
  const canChangeColor = Boolean(light.color || light.color_temperature);
  const color = toCss(getLightRgb(light));
  const product = getDevice(resources, light)?.product_data.product_name;
  const LightIcon = getLightIcon(light.metadata.archetype);

  let status = 'Off';
  if (!reachable) status = 'Unreachable';
  else if (isOn) status = light.dimming ? `${Math.round(brightness)}%` : 'On';

  return (
    <div
      style={{ '--light-color': color, '--brightness': brightness / 100 } as React.CSSProperties}
      className={classes(styles.tile, isOn && styles.on, !reachable && styles.unreachable)}
    >
      <div className={styles.header}>
        <button
          type="button"
          aria-label={`${isExpanded ? 'Hide' : 'Show'} colours for ${light.metadata.name}`}
          aria-expanded={isExpanded}
          disabled={!canChangeColor}
          onClick={() => setIsExpanded(!isExpanded)}
          className={styles.swatch}
        >
          <LightIcon weight={isOn ? 'fill' : 'regular'} />
        </button>

        <div className={styles.text}>
          <span className={styles.name}>{light.metadata.name}</span>
          <span className={styles.status}>
            {status}
            {product && <span className={styles.product}> · {product}</span>}
          </span>
        </div>

        <Toggle
          checked={isOn}
          label={`Turn ${light.metadata.name} ${isOn ? 'off' : 'on'}`}
          onChange={(on) => updateResource('light', light.id, { on: { on } })}
        />
      </div>

      {light.dimming && (
        <Slider
          value={brightness}
          min={Math.max(1, Math.ceil(light.dimming.min_dim_level ?? 1))}
          max={100}
          label={`${light.metadata.name} brightness`}
          valueText={`${Math.round(brightness)}%`}
          fillColor={isOn ? color : 'rgb(255 255 255 / 18%)'}
          onChange={(value) =>
            updateResource('light', light.id, {
              dimming: { brightness: value },
              ...(!isOn && { on: { on: true } }),
            })
          }
        />
      )}

      {isExpanded && <LightControls light={light} />}
    </div>
  );
};
