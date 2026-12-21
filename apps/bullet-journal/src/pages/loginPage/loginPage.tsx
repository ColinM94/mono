import * as React from 'react';
import { sendSignInLinkToEmail, signInWithEmailLink, signInWithGoogle } from '@mono/firebase/auth';

import styles from './styles.module.css';

type Status = 'idle' | 'completing' | 'sending' | 'sent';

export const LoginPage = () => {
  const [email, setEmail] = React.useState('');
  const [status, setStatus] = React.useState<Status>('completing');
  const [error, setError] = React.useState<string | null>(null);

  // If the page was opened from an emailed sign-in link, finish signing in.
  // On success the auth listener swaps this page out for the app.
  React.useEffect(() => {
    void signInWithEmailLink().then((result) => {
      if (!result.ok) setError(result.error.message);
      if (!result.ok || !result.data.handled) setStatus('idle');
    });
  }, []);

  const handleSendLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setStatus('sending');

    const result = await sendSignInLinkToEmail(email.trim());
    if (!result.ok) {
      setError(result.error.message);
      setStatus('idle');
      return;
    }

    setStatus('sent');
  };

  const handleGoogleSignIn = async () => {
    setError(null);

    const result = await signInWithGoogle();
    if (!result.ok) setError(result.error.message);
  };

  return (
    <main className={styles.page}>
      <h1>Bullet Journal</h1>
      <p>Rapid logging for tasks, events and notes.</p>

      {status === 'completing' && <p>Signing you in…</p>}

      {status === 'sent' && (
        <>
          <p>
            Check <strong>{email.trim()}</strong> for a sign-in link.
          </p>
          <button type="button" onClick={() => setStatus('idle')} className={styles.link}>
            Use a different email
          </button>
        </>
      )}

      {(status === 'idle' || status === 'sending') && (
        <>
          <form onSubmit={handleSendLink} className={styles.form}>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={styles.input}
            />
            <button type="submit" disabled={status === 'sending'} className={styles.button}>
              {status === 'sending' ? 'Sending…' : 'Email me a sign-in link'}
            </button>
          </form>

          <p className={styles.divider}>or</p>

          <button type="button" onClick={handleGoogleSignIn} className={styles.secondary}>
            Sign in with Google
          </button>
        </>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </main>
  );
};
