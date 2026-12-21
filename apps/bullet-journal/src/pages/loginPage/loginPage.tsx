import * as React from 'react';
import { sendSignInLinkToEmail, signInWithEmailLink } from '@mono/firebase/auth';

import styles from './styles.module.css';

type Status = 'idle' | 'completing' | 'sending' | 'sent';

export const LoginPage = () => {
  const [email, setEmail] = React.useState('');
  const [status, setStatus] = React.useState<Status>('completing');
  const [error, setError] = React.useState<string | null>(null);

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

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Bullet Journal</h1>
        <p>Logging for tasks, events and notes.</p>
      </header>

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
            {status === 'sending' ? 'Sending…' : 'Send sign-in link'}
          </button>
        </form>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </main>
  );
};
