import * as React from 'react';
import { classes } from '@mono/shared/utils';

import styles from './styles.module.css';

interface Props {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  valueText?: string;
  onChange: (value: number) => void;
  /** Colour of the filled part of the bar. */
  fillColor?: string;
  /** A background for the whole bar, such as a gradient, in place of the fill. */
  track?: string;
  /** Ring colour of the handle; defaults to the fill colour. */
  thumbColor?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * A thick range slider. While dragging it shows its own value, so updates arriving from the
 * bridge mid-drag cannot make the handle jump back.
 */
export const Slider = (props: Props) => {
  const {
    value,
    min = 0,
    max = 100,
    step = 1,
    label,
    valueText,
    onChange,
    fillColor = 'var(--color-accent)',
    track,
    thumbColor,
    disabled,
    className,
  } = props;

  const [dragValue, setDragValue] = React.useState<number | null>(null);
  const shownValue = dragValue ?? value;
  const ratio = Math.min(Math.max((shownValue - min) / (max - min || 1), 0), 1);

  const startDrag = () => {
    setDragValue(value);
    window.addEventListener('pointerup', () => setDragValue(null), { once: true });
  };

  // The native input stays on top, invisible, for pointer, touch and keyboard input. The bar and
  // handle underneath are drawn from --ratio, which animates to new values (see the CSS).
  return (
    <div
      style={
        {
          '--ratio': ratio,
          '--fill-color': fillColor,
          '--thumb-color': thumbColor ?? fillColor,
          '--track': track,
        } as React.CSSProperties
      }
      className={classes(
        styles.slider,
        track && styles.customTrack,
        dragValue !== null && styles.dragging,
        disabled && styles.disabled,
        className,
      )}
    >
      <span className={styles.bar} />
      <span className={styles.thumb} />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={shownValue}
        aria-label={label}
        aria-valuetext={valueText}
        disabled={disabled}
        onPointerDown={startDrag}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (dragValue !== null) setDragValue(next);
          onChange(next);
        }}
        className={styles.input}
      />
    </div>
  );
};
