const timeAgo = require('./timeAgo');
const { STATUS_LABELS } = require('./status');

function getBadges(totalReports = 0) {
  const badges = [];
  if (totalReports >= 1) badges.push('Starter');
  if (totalReports >= 5) badges.push('Active');
  if (totalReports >= 10) badges.push('Road Hero');
  if (totalReports >= 50) badges.push('Legend');
  return badges;
}

function presentUser(user) {
  if (!user) return null;
  const totalReports = user.total_reports || 0;
  return {
    id: user._id?.toString() || user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    is_active: user.is_active,
    points: user.points || 0,
    total_reports: totalReports,
    approved_reports: user.approved_reports || 0,
    upvotes_received: user.upvotes_received || 0,
    badges: user.badges?.length ? user.badges : getBadges(totalReports),
    last_login_at: user.last_login_at,
    createdAt: user.createdAt,
  };
}

function presentStatusHistoryItem(item) {
  if (!item) return null;
  const changedBy = item.changed_by && typeof item.changed_by === 'object'
    ? {
        id: item.changed_by._id?.toString() || item.changed_by.id,
        name: item.changed_by.name,
        email: item.changed_by.email,
      }
    : item.changed_by;

  return {
    status: item.status,
    status_label: STATUS_LABELS[item.status] || item.status,
    note: item.note || '',
    changed_by: changedBy,
    changed_at: item.changed_at,
    changed_at_human: item.changed_at ? timeAgo(item.changed_at) : '',
  };
}

function presentReport(report, options = {}) {
  if (!report) return null;
  const raw = typeof report.toObject === 'function' ? report.toObject({ virtuals: true }) : report;
  const user = raw.user && typeof raw.user === 'object'
    ? {
        id: raw.user._id?.toString() || raw.user.id,
        name: raw.user.name,
        email: raw.user.email,
        phone: raw.user.phone,
      }
    : raw.user;

  const presented = {
    id: raw._id?.toString() || raw.id,
    title: raw.title,
    category: raw.category,
    description: raw.description || '',
    photo_url: raw.photo_url || '',
    latitude: raw.latitude,
    longitude: raw.longitude,
    location_name: raw.location_name,
    status: raw.status,
    status_label: STATUS_LABELS[raw.status] || raw.status,
    admin_note: raw.admin_note || '',
    upvotes: raw.upvotes || 0,
    created_at: raw.createdAt ? timeAgo(raw.createdAt) : raw.created_at,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    approved_at: raw.approved_at,
    resolved_at: raw.resolved_at,
    rejected_at: raw.rejected_at,
    user,
  };

  if (options.includeHistory) {
    presented.status_history = (raw.status_history || []).map(presentStatusHistoryItem).filter(Boolean);
  }

  return presented;
}

module.exports = { getBadges, presentUser, presentReport, presentStatusHistoryItem };
