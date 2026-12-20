import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { classes } from '@mono/shared/utils';

import type { Props } from './types.ts';
import styles from './styles.module.scss';

export const Button = (props: Props) => {
  const {
    label,
    onClick,
    onClickDisabled,
    disabled,
    icon,
    labelClassName,
    iconClassName,
    className,
  } = props;

  const handleClick = () => {
    if (disabled) {
      onClickDisabled?.();
      return;
    }

    onClick();
  };

  return (
    <div
      onClick={handleClick}
      className={classes(
        className,
        styles.container,
        icon && styles.iconContainer,
        disabled && styles.disabled,
      )}
    >
      <div className={classes(styles.label, labelClassName)}>{label}</div>

      {icon && (
        <FontAwesomeIcon
          icon={icon}
          className={classes(styles.icon, iconClassName, disabled && styles.disabled)}
        />
      )}
    </div>
  );
};
