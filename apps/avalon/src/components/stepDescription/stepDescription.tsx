import styles from "./styles.module.scss";
import type { Props } from "./types.ts";

export const StepDescription = ({ heading, description }: Props) => {
  return (
    <div className={styles.container}>
      <div className={styles.heading}>{heading}</div>
      <div className={styles.description}>{description}</div>
    </div>
  );
};
