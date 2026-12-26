export const initialsFor = (name = '') => {
  const clean = String(name || '').trim();
  if (!clean) return '?';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const firstNameFor = (name = '') => String(name || '').trim().split(/\s+/)[0] || 'contact';

export function formatDuration(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatCost(cost) {
  if (typeof cost !== 'number' || Number.isNaN(cost)) return '—';
  return `$${cost.toFixed(4)}`;
}

export function formatAppointment(iso) {
  if (!iso) return 'Not set';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Not set';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function formatTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function relativeTime(iso) {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return formatTime(iso);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatTime(iso);
}

export function toDateTimeLocalValue(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function normalizePhone(phone = '') {
  return String(phone).replace(/\D/g, '');
}

export function isDemoPlaceholderPhone(phone = '') {
  return /^\+?91?\s*0{4,}/.test(String(phone).trim()) || String(phone).replace(/\D/g, '').includes('000000');
}

export const STATUS_LABELS = [
  'New',
  'Due',
  'Follow-up',
  'Contacted',
  'Confirmed',
  'Rescheduled',
  'No answer',
  'Closed'
];

export function statusTone(status) {
  switch (status) {
    case 'Confirmed':
    case 'Rescheduled':
      return 'success';
    case 'Contacted':
      return 'info';
    case 'No answer':
      return 'muted';
    case 'Closed':
      return 'dark';
    case 'Due':
    case 'Follow-up':
      return 'pending';
    default:
      return 'neutral';
  }
}
