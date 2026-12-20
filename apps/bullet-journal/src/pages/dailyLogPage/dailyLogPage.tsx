import * as React from 'react';
import { Link, Redirect } from 'wouter';
import { signOut } from '@mono/firebase/auth';

import { EntryInput } from 'components/entryInput/entryInput.tsx';
import { EntryItem } from 'components/entryItem/entryItem.tsx';
import { subscribeToDay } from 'services/entries.ts';
import { useAuthStore } from 'stores/authStore.ts';
import { type Entry } from 'types/entry.ts';
import { formatDayTitle, isDateKey, shiftDateKey, todayKey } from 'utils/date.ts';

import styles from './styles.module.css';

interface DailyLogPageProps {
  date: string;
}

export const DailyLogPage = ({ date }: DailyLogPageProps) => {
  const userId = useAuthStore((state) => state.user?.uid);
  const [loadedDay, setLoadedDay] = React.useState<{ date: string; entries: Entry[] } | null>(null);

  React.useEffect(() => {
    if (!userId || !isDateKey(date)) return;

    return subscribeToDay(userId, date, (dayEntries) =>
      setLoadedDay({ date, entries: dayEntries }),
    );
  }, [userId, date]);

  // Entries from the previous day stay in state until the new day loads; don't show them.
  const entries = loadedDay?.date === date ? loadedDay.entries : null;

  if (!isDateKey(date)) return <Redirect to={`/day/${todayKey()}`} replace />;
  if (!userId) return null;

  const isToday = date === todayKey();

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <nav className={styles.dayNav}>
          <Link href={`/day/${shiftDateKey(date, -1)}`} aria-label="Previous day">
            ‹
          </Link>
          <div className={styles.title}>
            <h1>{formatDayTitle(date)}</h1>
            {!isToday && <Link href={`/day/${todayKey()}`}>Back to today</Link>}
          </div>
          <Link href={`/day/${shiftDateKey(date, 1)}`} aria-label="Next day">
            ›
          </Link>
        </nav>
        <button type="button" onClick={signOut} className={styles.signOut}>
          Sign out
        </button>
      </header>

      <EntryInput userId={userId} date={date} />

      {entries && entries.length === 0 && <p className={styles.empty}>Nothing logged yet.</p>}

      <ul className={styles.entries}>
        {entries?.map((entry) => (
          <EntryItem key={entry.id} userId={userId} entry={entry} />
        ))}
      </ul>
    </main>
  );
};
