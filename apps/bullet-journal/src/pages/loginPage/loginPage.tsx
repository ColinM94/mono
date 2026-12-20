import * as React from 'react';
import { signInWithGoogle } from '@mono/firebase/auth';

import styles from './styles.module.css';

export const LoginPage = () => {
  const [error, setError] = React.useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);

    const result = await signInWithGoogle();
    if (!result.ok) setError(result.error.message);
  };

  return (
    <main className={styles.page}>
      <h1>Bullet Journal</h1>
      <p>Rapid logging for tasks, events and notes.</p>
      <button type="button" onClick={handleSignIn} className={styles.button}>
        Sign in with Google
      </button>
      {error && <p className={styles.error}>{error}</p>}
    </main>
  );
};
