export function formatTime12h(date: Date, withSeconds = false): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: true,
  });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
}

export function formatWeekdayShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
  });
}

export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatLogDateLabel(date: Date): string {
  const monthDay = date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
  const weekday = date.toLocaleDateString('en-US', {
    weekday: 'short',
  });
  return `${monthDay} • ${weekday}`;
}

export function formatMonthYear(date: Date, short = false): string {
  return date.toLocaleDateString('en-US', {
    month: short ? 'short' : 'long',
    year: 'numeric',
  });
}

export function formatInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatElapsedDuration(
  startMs: number,
  endMs: number,
  includeSeconds = true,
): string {
  const totalSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (includeSeconds) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function daysAgoDate(daysAgo: number, baseDate = new Date()): Date {
  const d = new Date(baseDate);
  d.setDate(d.getDate() - daysAgo);
  return d;
}
