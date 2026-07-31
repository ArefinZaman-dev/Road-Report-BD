const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config();

function required(name, fallback = '') {
  const value = process.env[name] || fallback;
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function main() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/roadreportbd';
  const name = process.env.ADMIN_NAME || 'System Admin';
  const email = required('ADMIN_EMAIL', 'admin@roadreportbd.local').trim().toLowerCase();
  const phone = process.env.ADMIN_PHONE || '01000000000';
  const password = required('ADMIN_PASSWORD');

  if (password.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters for admin accounts');

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });

  let user = await User.findOne({ email }).select('+password');
  if (user) {
    user.name = name;
    user.phone = phone;
    user.role = 'admin';
    user.is_active = true;
    user.password = password;
    await user.save();
    console.log(`Updated admin account: ${email}`);
  } else {
    user = await User.create({ name, email, phone, password, role: 'admin', is_active: true });
    console.log(`Created admin account: ${email}`);
  }

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
