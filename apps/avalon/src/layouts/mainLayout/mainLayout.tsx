import { classes } from '@mono/shared/utils';

import { Header } from './components/header/header.tsx';

import styles from './styles.module.scss';
import type { Props } from './types.ts';

export const MainLayout = (props: Props) => {
  const { showHeader, showBackButton, heading, children, className } = props;

  return (
    <div className={styles.container}>
      {showHeader && <Header headingTitle={heading} showBackButton={showBackButton} />}

      <div className={classes(styles.content, className)}>{children}</div>
    </div>
  );
};
