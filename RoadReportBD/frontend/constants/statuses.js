import COLORS from './colors';

export const STATUS_ALIASES = {
  approve: 'approved',
  approved: 'approved',
  pending_review: 'pending',
  pending: 'pending',
  reject: 'rejected',
  rejected: 'rejected',
  inprogress: 'in_progress',
  in_progress: 'in_progress',
  progress: 'in_progress',
  resolved: 'resolved',
  complete: 'resolved',
  completed: 'resolved',
};

export function normalizeStatus(status) {
  const key = String(status || 'pending').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return STATUS_ALIASES[key] || key || 'pending';
}

export const STATUS_CONFIG = {
  pending: { label: 'Pending Review', shortLabel: 'Pending', bg: COLORS.pendingBg, color: COLORS.pending },
  approved: { label: 'Approved', shortLabel: 'Approved', bg: COLORS.approvedBg, color: COLORS.approved },
  rejected: { label: 'Rejected', shortLabel: 'Rejected', bg: COLORS.rejectedBg, color: COLORS.rejected },
  in_progress: { label: 'In Progress', shortLabel: 'In Progress', bg: COLORS.inProgressBg, color: COLORS.inProgress },
  resolved: { label: 'Resolved ✓', shortLabel: 'Resolved', bg: COLORS.resolvedBg, color: COLORS.resolved },
};

export const STATUS_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Rejected', value: 'rejected' },
];

export function getStatusConfig(status) {
  const normalized = normalizeStatus(status);
  return STATUS_CONFIG[normalized] || STATUS_CONFIG.pending;
}
