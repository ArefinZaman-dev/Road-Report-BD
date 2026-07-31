const REPORT_STATUSES = ['pending', 'approved', 'rejected', 'in_progress', 'resolved'];
const PUBLIC_REPORT_STATUSES = ['approved', 'in_progress', 'resolved'];
const ACTIONABLE_STATUSES = ['approved', 'rejected', 'in_progress', 'resolved'];

const STATUS_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

function isValidStatus(status) {
  return REPORT_STATUSES.includes(status);
}

function isPublicStatus(status) {
  return PUBLIC_REPORT_STATUSES.includes(status);
}

function shouldAwardPoints(status) {
  return ['approved', 'in_progress', 'resolved'].includes(status);
}

module.exports = {
  REPORT_STATUSES,
  PUBLIC_REPORT_STATUSES,
  ACTIONABLE_STATUSES,
  STATUS_LABELS,
  isValidStatus,
  isPublicStatus,
  shouldAwardPoints,
};
