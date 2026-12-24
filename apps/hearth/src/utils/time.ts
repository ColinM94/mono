const UNITS: [limit: number, size: number, label: string][] = [
  [60, 1, 's'],
  [3600, 60, 'min'],
  [86_400, 3600, 'h'],
  [Infinity, 86_400, 'd'],
];

/** "just now", "5 min ago", "3 h ago"… */
export const formatTimeAgo = (isoDate: string, now = Date.now()) => {
  const seconds = Math.max(0, (now - new Date(isoDate).getTime()) / 1000);
  if (seconds < 45) return 'just now';

  const [, size, label] = UNITS.find(([limit]) => seconds < limit)!;
  return `${Math.round(seconds / size)} ${label} ago`;
};
