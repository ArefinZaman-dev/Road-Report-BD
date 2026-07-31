const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  phone: { type: String, required: true, trim: true, minlength: 6, maxlength: 20 },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['citizen', 'admin', 'moderator'], default: 'citizen', index: true },
  is_active: { type: Boolean, default: true, index: true },
  points: { type: Number, default: 0, min: 0 },
  total_reports: { type: Number, default: 0, min: 0 },
  approved_reports: { type: Number, default: 0, min: 0 },
  upvotes_received: { type: Number, default: 0, min: 0 },
  badges: [{ type: String }],
  fcm_token: { type: String, default: '' },
  last_login_at: { type: Date, default: null },
}, { timestamps: true });

userSchema.index({ phone: 1 }, { unique: true });
userSchema.index({ points: -1, total_reports: -1 });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
