const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  action: { type: String, required: true, trim: true, maxlength: 120, index: true },
  entity: { type: String, required: true, trim: true, maxlength: 80, index: true },
  entity_id: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  ip_address: { type: String, default: '' },
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
