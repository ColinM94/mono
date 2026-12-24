import { classes } from '@mono/shared/utils';

import styles from './styles.module.css';

interface Props {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export const Toggle = (props: Props) => {
  const { checked, label, onChange, disabled, className } = props;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={classes(styles.toggle, checked && styles.checked, className)}
    >
      <span className={styles.knob} />
    </button>
  );
};
