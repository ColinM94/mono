import {
  addDocument,
  deleteDocument,
  getDocumentsSnapshot,
  updateDocument,
} from '@mono/firebase/firestore';

import { type Entry, type NewEntry, type TaskStatus } from 'types/entry.ts';

const entriesCollection = (userId: string) => `users/${userId}/entries`;

export const subscribeToDay = (
  userId: string,
  date: string,
  onChange: (entries: Entry[]) => void,
) =>
  // Sorted on the client so the query needs no composite index.
  getDocumentsSnapshot<Entry>({
    collection: entriesCollection(userId),
    where: [['date', '==', date]],
    onData: (entries) =>
      onChange(entries.sort((first, second) => first.loggedAt - second.loggedAt)),
  });

export const addEntry = (userId: string, entry: NewEntry) =>
  addDocument<Entry>({
    collection: entriesCollection(userId),
    data: { ...entry, status: 'open', loggedAt: Date.now() },
  });

export const setEntryStatus = (userId: string, entryId: string, status: TaskStatus) =>
  updateDocument<Entry>({ collection: entriesCollection(userId), id: entryId, data: { status } });

export const deleteEntry = (userId: string, entryId: string) =>
  deleteDocument({ collection: entriesCollection(userId), id: entryId });

/** Marks a task as migrated and copies it, still open, to another day. */
export const migrateEntry = async (userId: string, entry: Entry, toDate: string) => {
  const result = await addEntry(userId, { date: toDate, type: entry.type, text: entry.text });
  if (!result.ok) return result;

  return setEntryStatus(userId, entry.id, 'migrated');
};
