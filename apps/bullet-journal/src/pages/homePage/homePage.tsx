import { signOut } from '@mono/firebase/auth';

import styles from './styles.module.css';

export const HomePage = () => (
  <main className={styles.page}>
    <button type="button" onClick={signOut} className={styles.signOut}>
      Sign out
    </button>
  </main>
);
