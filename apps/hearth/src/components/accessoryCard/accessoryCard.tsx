import {
  BatteryFullIcon,
  BatteryLowIcon,
  BatteryMediumIcon,
  BatteryWarningIcon,
  HandTapIcon,
  type Icon,
  PersonSimpleWalkIcon,
  SunIcon,
  ThermometerSimpleIcon,
  ToggleRightIcon,
} from '@phosphor-icons/react';
import { classes } from '@mono/shared/utils';

import { Toggle } from 'components/toggle/toggle.tsx';
import { updateResource } from 'services/bridge.ts';
import { useBridgeStore } from 'stores/bridgeStore.ts';
import { type Button, type Device } from 'types/hue.ts';
import { getDeviceService, getDeviceTargets } from 'utils/resources.ts';
import { formatTimeAgo } from 'utils/time.ts';

import styles from './styles.module.css';

interface Props {
  deviceId: string;
}

interface Reading {
  icon: Icon;
  label: string;
  tone?: 'alert' | 'active';
}

const getBatteryIcon = (level: number) => {
  if (level > 70) return BatteryFullIcon;
  if (level > 30) return BatteryMediumIcon;
  if (level > 10) return BatteryLowIcon;
  return BatteryWarningIcon;
};

/** A sensor or switch: what it last reported, and the motion sensor's on/off switch. */
export const AccessoryCard = (props: Props) => {
  const { deviceId } = props;
  const resources = useBridgeStore((state) => state.resources);

  const device = resources[deviceId] as Device | undefined;
  if (!device) return null;

  const motion = getDeviceService(resources, device, 'motion');
  const temperature = getDeviceService(resources, device, 'temperature');
  const lightLevel = getDeviceService(resources, device, 'light_level');
  const power = getDeviceService(resources, device, 'device_power');
  const lastPress = device.services
    .map((service) => resources[service.rid])
    .filter((resource): resource is Button => resource?.type === 'button')
    .map((button) => button.button?.button_report?.updated)
    .filter(Boolean)
    .toSorted()
    .at(-1);

  const readings: Reading[] = [];

  if (motion) {
    const detected = motion.motion.motion_report?.motion ?? motion.motion.motion;
    readings.push({
      icon: PersonSimpleWalkIcon,
      label: !motion.enabled ? 'Sensor off' : detected ? 'Motion' : 'No motion',
      tone: motion.enabled && detected ? 'active' : undefined,
    });
  }

  const celsius =
    temperature?.temperature.temperature_report?.temperature ??
    temperature?.temperature.temperature;
  if (celsius !== undefined) {
    readings.push({ icon: ThermometerSimpleIcon, label: `${celsius.toFixed(1)} °C` });
  }

  const level = lightLevel?.light.light_level_report?.light_level ?? lightLevel?.light.light_level;
  if (level !== undefined) {
    readings.push({ icon: SunIcon, label: `${Math.round(10 ** ((level - 1) / 10_000))} lx` });
  }

  if (lastPress) readings.push({ icon: HandTapIcon, label: `Pressed ${formatTimeAgo(lastPress)}` });

  const battery = power?.power_state.battery_level;
  if (battery !== undefined) {
    readings.push({
      icon: getBatteryIcon(battery),
      label: `${battery}%`,
      tone: power?.power_state.battery_state === 'normal' ? undefined : 'alert',
    });
  }

  const DeviceIcon = motion ? PersonSimpleWalkIcon : ToggleRightIcon;
  const targets = getDeviceTargets(resources, device);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.icon}>
          <DeviceIcon />
        </span>
        <div className={styles.text}>
          <span className={styles.name}>{device.metadata.name}</span>
          <span className={styles.product}>{device.product_data.product_name}</span>
        </div>
        {motion && (
          <Toggle
            checked={motion.enabled}
            label={`${motion.enabled ? 'Disable' : 'Enable'} ${device.metadata.name}`}
            onChange={(enabled) => updateResource('motion', motion.id, { enabled })}
          />
        )}
      </div>

      {targets.places.length > 0 && (
        <p className={styles.targets}>
          Controls <span className={styles.targetNames}>{targets.places.join(', ')}</span>
          {targets.scenes.length > 0 && ` · ${targets.scenes.join(', ')}`}
        </p>
      )}

      {readings.length > 0 && (
        <div className={styles.readings}>
          {readings.map(({ icon: ReadingIcon, label, tone }) => (
            <span key={label} className={classes(styles.reading, tone && styles[tone])}>
              <ReadingIcon />
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
