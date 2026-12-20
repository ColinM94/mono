import * as React from 'react';
import { classes } from '@mono/shared/utils';

import { entryTypeLabels, getSignifier } from 'constants/signifiers.ts';
import { addEntry } from 'services/entries.ts';
import { type EntryType } from 'types/entry.ts';

import styles from './styles.module.css';

const entryTypes = Object.keys(entryTypeLabels) as EntryType[];

interface EntryInputProps {
  userId: string;
  date: string;
}

export const EntryInput = ({ userId, date }: EntryInputProps) => {
  const [type, setType] = React.useState<EntryType>('task');
  const [text, setText] = React.useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedText = text.trim();
    if (!trimmedText) return;

    // Not awaited: the offline cache applies the write immediately and syncs later.
    void addEntry(userId, { date, type, text: trimmedText });
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div role="radiogroup" aria-label="Entry type" className={styles.types}>
        {entryTypes.map((entryType) => (
          <button
            key={entryType}
            type="button"
            role="radio"
            aria-checked={type === entryType}
            onClick={() => setType(entryType)}
            className={classes(styles.type, type === entryType && styles.selected)}
          >
            <span aria-hidden>{getSignifier(entryType, 'open')}</span>
            {entryTypeLabels[entryType]}
          </button>
        ))}
      </div>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={`Add a ${entryTypeLabels[type].toLowerCase()}…`}
        aria-label="Entry text"
        className={styles.input}
      />
    </form>
  );
};
