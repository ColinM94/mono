/** Local date as YYYY-MM-DD (not UTC, so late-evening entries land on the right day). */
export const toDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const fromDateKey = (dateKey: string) => {
  const [year = 1970, month = 1, day = 1] = dateKey.split('-').map(Number);

  return new Date(year, month - 1, day);
};

export const todayKey = () => toDateKey(new Date());

export const shiftDateKey = (dateKey: string, days: number) => {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + days);

  return toDateKey(date);
};

export const isDateKey = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export const formatDayTitle = (dateKey: string) =>
  fromDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
