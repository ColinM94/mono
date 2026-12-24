import { classes } from '@mono/shared/utils';

import styles from './styles.module.css';

interface Props {
  className?: string;
}

/** A fireplace with a flame, drawn in lines: the app's mark. Phosphor has no fireplace icon. */
export const HearthIcon = (props: Props) => {
  const { className } = props;

  return (
    <svg aria-hidden viewBox="2 4 28 25" className={classes(styles.icon, className)}>
      <path d="M3 5H29 M6 5V28H26V5 M11 28V19A5 5 0 0 1 21 19V28" />
      <path
        d="M16 17C18.5 19.8 19.5 21.4 19.5 23.2A3.5 3.5 0 0 1 12.5 23.2C12.5 21.4 13.5 19.8 16 17Z"
        className={styles.flame}
      />
    </svg>
  );
};
