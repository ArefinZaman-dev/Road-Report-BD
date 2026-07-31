const express = require('express');
const {
  getAllReports,
  getMyReports,
  submitReport,
  upvoteReport,
  updateStatus,
  getReportById,
} = require('../controllers/reportController');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, getAllReports);
router.get('/my', protect, getMyReports);
router.post('/', protect, upload.single('photo'), submitReport);
router.post('/:id/upvote', protect, upvoteReport);
router.put('/:id/status', protect, adminOnly, updateStatus);
router.get('/:id', optionalAuth, getReportById);

module.exports = router;
