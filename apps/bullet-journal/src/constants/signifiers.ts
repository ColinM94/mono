import { type EntryType, type TaskStatus } from 'types/entry.ts';

export const entryTypeLabels: Record<EntryType, string> = {
  task: 'Task',
  event: 'Event',
  note: 'Note',
};

/** Rapid-logging bullets: • task, × done, > migrated, ○ event, – note. */
export const getSignifier = (type: EntryType, status: TaskStatus) => {
  if (type === 'event') return '○';
  if (type === 'note') return '–';
  if (status === 'done') return '×';
  if (status === 'migrated') return '>';

  return '•';
};
