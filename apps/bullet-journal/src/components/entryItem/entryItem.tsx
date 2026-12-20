import { classes } from '@mono/shared/utils';

import { getSignifier } from 'constants/signifiers.ts';
import { deleteEntry, migrateEntry, setEntryStatus } from 'services/entries.ts';
import { type Entry } from 'types/entry.ts';
import { shiftDateKey } from 'utils/date.ts';

import styles from './styles.module.css';

interface EntryItemProps {
  userId: string;
  entry: Entry;
}

export const EntryItem = ({ userId, entry }: EntryItemProps) => {
  const isTask = entry.type === 'task';
  const isOpenTask = isTask && entry.status === 'open';

  const toggleDone = () => {
    if (!isTask || entry.status === 'migrated') return;

    void setEntryStatus(userId, entry.id, entry.status === 'done' ? 'open' : 'done');
  };

  const toggleCancelled = () =>
    void setEntryStatus(userId, entry.id, entry.status === 'cancelled' ? 'open' : 'cancelled');

  return (
    <li
      className={classes(
        styles.entry,
        entry.status === 'done' && styles.done,
        entry.status === 'migrated' && styles.migrated,
        entry.status === 'cancelled' && styles.cancelled,
      )}
    >
      <button
        type="button"
        onClick={toggleDone}
        disabled={!isTask}
        aria-label={isTask ? 'Toggle done' : undefined}
        className={styles.signifier}
      >
        {getSignifier(entry.type, entry.status)}
      </button>
      <span className={styles.text}>{entry.text}</span>
      <div className={styles.actions}>
        {isOpenTask && (
          <button
            type="button"
            onClick={() => void migrateEntry(userId, entry, shiftDateKey(entry.date, 1))}
            title="Migrate to next day"
          >
            &gt;
          </button>
        )}
        {isTask && entry.status !== 'migrated' && entry.status !== 'done' && (
          <button
            type="button"
            onClick={toggleCancelled}
            title={entry.status === 'cancelled' ? 'Restore' : 'Cancel'}
          >
            {entry.status === 'cancelled' ? '↺' : '⊘'}
          </button>
        )}
        <button type="button" onClick={() => void deleteEntry(userId, entry.id)} title="Delete">
          ✕
        </button>
      </div>
    </li>
  );
};
