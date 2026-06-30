import { format, differenceInDays } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const daysUntil = (date) => {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
};

export const expiryUrgency = (date) => {
  const days = daysUntil(date);
  if (days === null) return 'ok';
  if (days <= 7)  return 'urgent';
  if (days <= 30) return 'soon';
  return 'ok';
};

export const statusBadgeClass = (status) => ({
  active:     'badge-active',
  draft:      'badge-draft',
  review:     'badge-review',
  pending:    'badge-pending',
  expired:    'badge-expired',
  terminated: 'badge-expired',
}[status] || 'badge-draft');

export const roleBadgeClass = (role) => ({
  admin:    'badge-admin',
  manager:  'badge-manager',
  employee: 'badge-employee',
}[role] || 'badge-employee');

export const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

export const contractTypes = [
  'vendor','nda','license','services','lease','msa','sow','dpa','insurance','other'
];
