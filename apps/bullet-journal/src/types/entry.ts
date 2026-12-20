export type EntryType = 'task' | 'event' | 'note';

export type TaskStatus = 'open' | 'done' | 'migrated' | 'cancelled';

export interface Entry {
  id: string;
  /** Day the entry belongs to, as YYYY-MM-DD. */
  date: string;
  type: EntryType;
  text: string;
  /** Only meaningful for tasks; events and notes stay 'open'. */
  status: TaskStatus;
  /** Epoch ms when logged; orders entries within a day. */
  loggedAt: number;
}

export type NewEntry = Omit<Entry, 'id' | 'status' | 'loggedAt'>;
