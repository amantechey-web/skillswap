export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function formatShortDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatTimeOnly(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function formatRelativeTiming(isoString, nowMs = Date.now()) {
  const diffMs = new Date(isoString).getTime() - nowMs;
  const absMins = Math.round(Math.abs(diffMs) / 60000);

  if (diffMs <= 0) {
    if (absMins < 60) return `Started ${absMins}m ago`;
    const hrs = Math.round(absMins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }

  if (absMins < 60) return `In ${absMins}m`;
  const hrs = Math.floor(absMins / 60);
  const remMins = absMins % 60;
  if (hrs < 24) {
    return remMins > 0 ? `In ${hrs}h ${remMins}m` : `In ${hrs}h`;
  }
  const days = Math.floor(hrs / 24);
  const remHrs = hrs % 24;
  return remHrs > 0 ? `In ${days}d ${remHrs}h` : `In ${days}d`;
}

export function toDateTimeLocalValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function levelBadgeClass(level) {
  if (level === 'Beginner') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  }
  if (level === 'Intermediate') {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  }
  return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800';
}

export function statusBadgeClass(status) {
  if (status === 'Booked') {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
  }
  if (status === 'Completed') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
}
