import { classes } from "@mono/shared/utils";

import type { Props } from "./types.ts";
import styles from "./styles.module.scss";

export const InputText = (props: Props) => {
  const {
    value,
    setValue,
    type = "text",
    placeholder,
    onEnterClick,
    disabled,
    maxLength,
    rightLabel,
    children,
    inputClassName,
    className,
  } = props;

  const classNames = classes(
    styles.container,
    className,
    disabled && styles.disabled,
    // disabled && styles.disabled
  );

  return (
    <div className={classNames}>
      <input
        type={type}
        value={value}
        inputMode={type === "text" ? "text" : "numeric"}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnterClick?.()}
        maxLength={maxLength}
        disabled={disabled}
        className={classes(styles.input, inputClassName)}
      />

      {rightLabel && <div className={styles.rightLabel}>{rightLabel}</div>}

      {children}
    </div>
  );
};
