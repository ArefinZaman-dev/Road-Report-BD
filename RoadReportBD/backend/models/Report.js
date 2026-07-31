const mongoose = require('mongoose');
const { REPORT_STATUSES } = require('../utils/status');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, enum: REPORT_STATUSES, required: true },
  note: { type: String, default: '', trim: true, maxlength: 500 },
  changed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  changed_at: { type: Date, default: Date.now },
}, { _id: false });

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  category: {
    type: String,
    enum: ['pothole', 'waterlogging', 'broken_pavement', 'road_divider', 'other'],
    required: true,
    index: true,
  },
  description: { type: String, default: '', trim: true, maxlength: 1000 },
  photo_url: { type: String, default: '' },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  location_name: { type: String, required: true, trim: true, maxlength: 180 },
  status: {
    type: String,
    enum: REPORT_STATUSES,
    default: 'pending',
    index: true,
  },
  admin_note: { type: String, default: '', trim: true, maxlength: 500 },
  status_history: { type: [statusHistorySchema], default: [] },
  points_awarded: { type: Boolean, default: false },
  approved_at: { type: Date, default: null },
  resolved_at: { type: Date, default: null },
  rejected_at: { type: Date, default: null },
  upvotes: { type: Number, default: 0, min: 0 },
  upvoted_by: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

reportSchema.index({ createdAt: -1 });
reportSchema.index({ latitude: 1, longitude: 1 });
reportSchema.index({ category: 1, status: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
