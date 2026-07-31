const Report = require('../models/Report');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { presentReport, presentUser } = require('../utils/presenters');
const { REPORT_STATUSES } = require('../utils/status');
const { applyReportStatus, logAdminAction } = require('./reportController');

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePagination(req) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

const getStats = async (_req, res) => {
  try {
    const [reportCounts, totalUsers, activeUsers, totalUpvotes] = await Promise.all([
      Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.countDocuments(),
      User.countDocuments({ is_active: true }),
      Report.aggregate([{ $group: { _id: null, upvotes: { $sum: '$upvotes' } } }]),
    ]);

    const reports = REPORT_STATUSES.reduce((acc, status) => ({ ...acc, [status]: 0 }), {});
    reportCounts.forEach((row) => { reports[row._id] = row.count; });

    return res.json({
      reports,
      total_reports: Object.values(reports).reduce((sum, value) => sum + value, 0),
      total_users: totalUsers,
      active_users: activeUsers,
      total_upvotes: totalUpvotes[0]?.upvotes || 0,
    });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load admin stats' : error.message });
  }
};

const listReports = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req);
    const query = {};

    if (req.query.status && req.query.status !== 'all') query.status = req.query.status;
    if (req.query.category && req.query.category !== 'all') query.category = req.query.category;
    if (req.query.search) {
      const safe = escapeRegex(req.query.search);
      query.$or = [
        { title: new RegExp(safe, 'i') },
        { location_name: new RegExp(safe, 'i') },
        { description: new RegExp(safe, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      Report.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments(query),
    ]);

    return res.json({
      reports: items.map((report) => presentReport(report)),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load reports' : error.message });
  }
};

const getAdminReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('status_history.changed_by', 'name email');
    if (!report) return res.status(404).json({ message: 'Report not found' });
    return res.json({ report: presentReport(report, { includeHistory: true }) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load report' : error.message });
  }
};

const updateAdminReportStatus = async (req, res) => {
  try {
    const status = String(req.body.status || '').trim();
    const note = String(req.body.note || req.body.admin_note || '').trim().slice(0, 500);
    if (!REPORT_STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    if (status === 'rejected' && !note) return res.status(400).json({ message: 'Rejection note is required' });

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    await applyReportStatus(req, report, status, note);
    await report.populate('user', 'name email phone');
    await report.populate('status_history.changed_by', 'name email');

    return res.json({ message: 'Report status updated', report: presentReport(report, { includeHistory: true }) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to update status' : error.message });
  }
};

const listUsers = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req);
    const query = {};
    if (req.query.role && req.query.role !== 'all') query.role = req.query.role;
    if (req.query.search) {
      const safe = escapeRegex(req.query.search);
      query.$or = [
        { name: new RegExp(safe, 'i') },
        { email: new RegExp(safe, 'i') },
        { phone: new RegExp(safe, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    return res.json({
      users: items.map(presentUser),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load users' : error.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const role = String(req.body.role || '').trim();
    if (!['citizen', 'admin', 'moderator'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot remove your own admin role' });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();
    await logAdminAction(req, 'user_role_updated', 'User', user._id, { old_role: oldRole, new_role: role });

    return res.json({ message: 'User role updated', user: presentUser(user) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to update user role' : error.message });
  }
};

const updateUserActiveState = async (req, res) => {
  try {
    const isActive = Boolean(req.body.is_active);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user._id.toString() === req.user._id.toString() && !isActive) {
      return res.status(400).json({ message: 'You cannot disable your own account' });
    }

    const oldState = user.is_active;
    user.is_active = isActive;
    await user.save();
    await logAdminAction(req, 'user_active_state_updated', 'User', user._id, { old_state: oldState, new_state: isActive });

    return res.json({ message: 'User status updated', user: presentUser(user) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to update user' : error.message });
  }
};

const getAuditLogs = async (_req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ logs });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load audit logs' : error.message });
  }
};

module.exports = {
  getStats,
  listReports,
  getAdminReport,
  updateAdminReportStatus,
  listUsers,
  updateUserRole,
  updateUserActiveState,
  getAuditLogs,
};
