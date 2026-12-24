import * as React from 'react';
import { classes } from '@mono/shared/utils';

import { hsvToRgb, toCss } from 'utils/color.ts';

import styles from './styles.module.css';

interface Props {
  /** 0–360, clockwise from red at the top. */
  hue: number;
  /** 0 (white, centre) to 1 (edge). */
  saturation: number;
  onChange: (hue: number, saturation: number) => void;
  className?: string;
}

const KEY_STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-5, 0],
  ArrowRight: [5, 0],
  ArrowUp: [0, 0.05],
  ArrowDown: [0, -0.05],
};

export const ColorWheel = (props: Props) => {
  const { hue, saturation, onChange, className } = props;
  const [dragPoint, setDragPoint] = React.useState<{ hue: number; saturation: number } | null>(
    null,
  );

  const point = dragPoint ?? { hue, saturation };
  const angle = (point.hue * Math.PI) / 180;

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = rect.width / 2;
    const dx = event.clientX - rect.left - radius;
    const dy = event.clientY - rect.top - radius;

    const next = {
      hue: ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360,
      saturation: Math.min(Math.hypot(dx, dy) / radius, 1),
    };

    setDragPoint(next);
    onChange(next.hue, next.saturation);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Colour"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(point.hue)}
      aria-valuetext={`Hue ${Math.round(point.hue)}°, saturation ${Math.round(point.saturation * 100)}%`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
      onPointerUp={() => setDragPoint(null)}
      onPointerCancel={() => setDragPoint(null)}
      onKeyDown={(event) => {
        const step = KEY_STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        onChange((hue + step[0] + 360) % 360, Math.min(Math.max(saturation + step[1], 0), 1));
      }}
      className={classes(styles.wheel, className)}
    >
      <span
        style={{
          left: `${50 + Math.sin(angle) * point.saturation * 50}%`,
          top: `${50 - Math.cos(angle) * point.saturation * 50}%`,
          backgroundColor: toCss(hsvToRgb(point.hue, point.saturation)),
        }}
        className={styles.marker}
      />
    </div>
  );
};
