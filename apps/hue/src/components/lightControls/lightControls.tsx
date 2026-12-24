import type * as React from 'react';

import { ColorWheel } from 'components/colorWheel/colorWheel.tsx';
import { Slider } from 'components/slider/slider.tsx';
import { updateResource } from 'services/bridge.ts';
import { type Light } from 'types/hue.ts';
import {
  getLightRgb,
  hsvToRgb,
  mirekToRgb,
  rgbToHsv,
  rgbToXy,
  toCss,
  xyToRgb,
} from 'utils/color.ts';

import styles from './styles.module.css';

interface Props {
  light: Light;
}

const TRACK_STOPS = 8;

const toKelvin = (mirek: number) => Math.round(1_000_000 / mirek);

/** Colour wheel and white temperature for one light, as far as it supports them. */
export const LightControls = (props: Props) => {
  const { light } = props;
  const temperature = light.color_temperature;
  const turnOn = light.on.on ? {} : { on: { on: true } };

  const setColor = (hue: number, saturation: number) => {
    const xy = rgbToXy(hsvToRgb(hue, saturation));
    updateResource(
      'light',
      light.id,
      { ...turnOn, color: { xy } },
      { ...turnOn, color: { xy }, color_temperature: { mirek_valid: false } },
    );
  };

  const setKelvin = (kelvin: number) => {
    const mirek = Math.round(1_000_000 / kelvin);
    updateResource(
      'light',
      light.id,
      { ...turnOn, color_temperature: { mirek } },
      { ...turnOn, color_temperature: { mirek, mirek_valid: true } },
    );
  };

  const color = light.color && rgbToHsv(xyToRgb(light.color.xy));

  let temperatureSlider = null;
  if (temperature) {
    const { mirek_minimum, mirek_maximum } = temperature.mirek_schema;
    const warmest = toKelvin(mirek_maximum);
    const coolest = toKelvin(mirek_minimum);
    const mirek = temperature.mirek ?? 366;

    const stops = Array.from({ length: TRACK_STOPS }, (_, index) => {
      const kelvin = warmest + ((coolest - warmest) * index) / (TRACK_STOPS - 1);
      return toCss(mirekToRgb(1_000_000 / kelvin));
    });

    temperatureSlider = (
      <div className={styles.temperature}>
        <div className={styles.labelRow}>
          <span>White</span>
          <span className={styles.value}>
            {temperature.mirek_valid ? `${toKelvin(mirek)} K` : '—'}
          </span>
        </div>
        <Slider
          value={toKelvin(mirek)}
          min={warmest}
          max={coolest}
          step={50}
          label="Colour temperature"
          valueText={`${toKelvin(mirek)} kelvin`}
          onChange={setKelvin}
          track={`linear-gradient(to right, ${stops.join(', ')})`}
          thumbColor={toCss(mirekToRgb(mirek))}
        />
      </div>
    );
  }

  return (
    <div
      style={{ '--light-color': toCss(getLightRgb(light)) } as React.CSSProperties}
      className={styles.controls}
    >
      {color && (
        <ColorWheel
          hue={color.hue}
          saturation={temperature?.mirek_valid ? 0 : color.saturation}
          onChange={setColor}
          className={styles.wheel}
        />
      )}
      {temperatureSlider}
    </div>
  );
};
