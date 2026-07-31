const path = require('path');
const Report = require('../models/Report');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { getBadges, presentReport } = require('../utils/presenters');
const { PUBLIC_REPORT_STATUSES, isValidStatus, shouldAwardPoints } = require('../utils/status');

const CATEGORY_TITLES = {
  pothole: 'Pothole',
  waterlogging: 'Waterlogging',
  broken_pavement: 'Broken Pavement',
  road_divider: 'Road Divider Damage',
  other: 'Road Issue',
};

function parseCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function fileUrl(req, file) {
  if (!file) return '';
  const publicBaseUrl = String(process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
  const baseUrl = publicBaseUrl || `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${path.basename(file.filename)}`;
}

async function logAdminAction(req, action, entity, entityId, details = {}) {
  try {
    await AuditLog.create({
      actor: req.user?._id || null,
      action,
      entity,
      entity_id: entityId || null,
      details,
      ip_address: req.ip || '',
    });
  } catch {
    // Audit logging must not break the user-facing request.
  }
}

async function awardApprovalPoints(report) {
  if (!shouldAwardPoints(report.status) || report.points_awarded) return;
  report.points_awarded = true;
  await User.findByIdAndUpdate(report.user, {
    $inc: { points: 10, approved_reports: 1 },
  });
}

function buildStatusNotification(report, status, note) {
  const templates = {
    approved: {
      title: 'Report Approved',
      body: `Your ${report.title} report at ${report.location_name} has been approved for action.`,
      type: 'approved',
    },
    rejected: {
      title: 'Report Rejected',
      body: note ? `Your report was rejected: ${note}` : 'Your report was rejected after review.',
      type: 'rejected',
    },
    in_progress: {
      title: 'Work In Progress',
      body: `Your ${report.title} report at ${report.location_name} is being worked on.`,
      type: 'in_progress',
    },
    resolved: {
      title: 'Report Resolved!',
      body: `Your ${report.title} report at ${report.location_name} has been marked as resolved.`,
      type: 'resolved',
    },
  };
  return templates[status] || null;
}

async function applyReportStatus(req, report, status, note = '') {
  const oldStatus = report.status;
  report.status = status;
  report.admin_note = note;
  report.status_history.push({
    status,
    note,
    changed_by: req.user?._id || null,
    changed_at: new Date(),
  });

  const now = new Date();
  if (status === 'approved' && !report.approved_at) report.approved_at = now;
  if (status === 'resolved' && !report.resolved_at) report.resolved_at = now;
  if (status === 'rejected' && !report.rejected_at) report.rejected_at = now;

  await awardApprovalPoints(report);
  await report.save();

  const notification = buildStatusNotification(report, status, note);
  if (notification) {
    await Notification.create({
      user: report.user,
      title: notification.title,
      body: notification.body,
      type: notification.type,
      report: report._id,
    });
  }

  await logAdminAction(req, 'report_status_updated', 'Report', report._id, {
    old_status: oldStatus,
    new_status: status,
    note,
  });
}

const getAllReports = async (req, res) => {
  try {
    const query = { status: { $in: PUBLIC_REPORT_STATUSES } };
    const reports = await Report.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(300);

    return res.json({ reports: reports.map((report) => presentReport(report)) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load reports' : error.message });
  }
};

const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ reports: reports.map((report) => presentReport(report)) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load your reports' : error.message });
  }
};

const submitReport = async (req, res) => {
  try {
    const category = String(req.body.category || '').trim();
    const description = String(req.body.description || '').trim();
    const latitude = parseCoordinate(req.body.latitude);
    const longitude = parseCoordinate(req.body.longitude);
    const locationName = String(req.body.location_name || '').trim();

    if (!CATEGORY_TITLES[category]) {
      return res.status(400).json({ message: 'Invalid report category' });
    }
    if (latitude === null || latitude < -90 || latitude > 90 || longitude === null || longitude < -180 || longitude > 180) {
      return res.status(400).json({ message: 'Please provide valid latitude and longitude' });
    }
    if (!locationName) {
      return res.status(400).json({ message: 'Location name is required' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'A clear road-damage photo is required' });
    }

    const report = await Report.create({
      user: req.user._id,
      title: CATEGORY_TITLES[category],
      category,
      description,
      photo_url: fileUrl(req, req.file),
      latitude,
      longitude,
      location_name: locationName,
      status_history: [{ status: 'pending', note: 'Report submitted by citizen', changed_by: req.user._id }],
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { total_reports: 1 } },
      { new: true }
    );

    const badges = getBadges(updatedUser.total_reports);
    const newlyEarned = badges.filter((badge) => !updatedUser.badges.includes(badge));
    if (newlyEarned.length > 0) {
      updatedUser.badges = badges;
      await updatedUser.save();
      await Notification.create({
        user: updatedUser._id,
        title: 'Badge Earned!',
        body: `You earned: ${newlyEarned.join(', ')}`,
        type: 'badge',
        report: report._id,
      });
    }

    await Notification.create({
      user: updatedUser._id,
      title: 'Report Submitted',
      body: 'Your report is pending admin review.',
      type: 'submitted',
      report: report._id,
    });

    return res.status(201).json({ message: 'Report submitted successfully and is pending review.', report: presentReport(report) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Failed to submit report' : error.message });
  }
};

const upvoteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    if (!PUBLIC_REPORT_STATUSES.includes(report.status)) {
      return res.status(400).json({ message: 'Only approved public reports can be upvoted' });
    }

    if (report.user.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot upvote your own report' });
    }

    const alreadyUpvoted = report.upvoted_by.some((userId) => userId.toString() === req.user._id.toString());
    if (alreadyUpvoted) return res.status(400).json({ message: 'Already upvoted' });

    report.upvoted_by.push(req.user._id);
    report.upvotes = report.upvoted_by.length;
    await report.save();

    await User.findByIdAndUpdate(report.user, { $inc: { upvotes_received: 1, points: 2 } });
    await Notification.create({
      user: report.user,
      title: 'Your report got an upvote',
      body: `${req.user.name} supported your ${report.title} report at ${report.location_name}.`,
      type: 'upvote',
      report: report._id,
    });

    return res.json({ message: 'Upvoted!', upvotes: report.upvotes });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Failed to upvote report' : error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const status = String(req.body.status || '').trim();
    const note = String(req.body.note || req.body.admin_note || '').trim().slice(0, 500);

    if (!isValidStatus(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    if (status === 'rejected' && !note) {
      return res.status(400).json({ message: 'Rejection note is required' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    await applyReportStatus(req, report, status, note);
    await report.populate('user', 'name email phone');

    return res.json({ message: 'Status updated!', report: presentReport(report, { includeHistory: true }) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Failed to update report status' : error.message });
  }
};

const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('status_history.changed_by', 'name email');
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const isOwner = req.user?._id?.toString() === report.user?._id?.toString();
    const isAdmin = req.user && ['admin', 'moderator'].includes(req.user.role);
    if (!PUBLIC_REPORT_STATUSES.includes(report.status) && !isOwner && !isAdmin) {
      return res.status(404).json({ message: 'Report not found' });
    }

    return res.json({ report: presentReport(report, { includeHistory: isOwner || isAdmin }) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load report' : error.message });
  }
};

module.exports = {
  getAllReports,
  getMyReports,
  submitReport,
  upvoteReport,
  updateStatus,
  getReportById,
  applyReportStatus,
  logAdminAction,
};
