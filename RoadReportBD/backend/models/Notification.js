const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  body: { type: String, required: true, trim: true, maxlength: 500 },
  type: {
    type: String,
    enum: ['submitted', 'approved', 'rejected', 'resolved', 'in_progress', 'badge', 'upvote'],
    default: 'submitted',
  },
  read: { type: Boolean, default: false, index: true },
  report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
}, { timestamps: true });

notificationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
