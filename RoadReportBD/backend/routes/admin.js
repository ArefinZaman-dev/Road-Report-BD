const express = require('express');
const {
  getStats,
  listReports,
  getAdminReport,
  updateAdminReportStatus,
  listUsers,
  updateUserRole,
  updateUserActiveState,
  getAuditLogs,
} = require('../controllers/adminController');
const { protect, adminOnly, ownerAdminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/reports', listReports);
router.get('/reports/:id', getAdminReport);
router.patch('/reports/:id/status', updateAdminReportStatus);
router.get('/users', listUsers);
router.patch('/users/:id/role', ownerAdminOnly, updateUserRole);
router.patch('/users/:id/active', ownerAdminOnly, updateUserActiveState);
router.get('/audit-logs', ownerAdminOnly, getAuditLogs);

module.exports = router;
