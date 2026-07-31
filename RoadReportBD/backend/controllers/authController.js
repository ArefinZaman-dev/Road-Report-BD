const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/auth');
const { presentUser } = require('../utils/presenters');

function generateToken(id) {
  return jwt.sign({ id }, getJwtSecret(), { expiresIn: process.env.JWT_EXPIRES_IN || '30d' });
}

function normalizeText(value) {
  return String(value || '').trim();
}

const register = async (req, res) => {
  try {
    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();
    const phone = normalizeText(req.body.phone);
    const password = String(req.body.password || '');

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(409).json({ message: existingUser.email === email ? 'Email already registered' : 'Phone already registered' });
    }

    const user = await User.create({ name, email, phone, password, role: 'citizen' });
    return res.status(201).json({ token: generateToken(user._id), user: presentUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email or phone already registered' });
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Registration failed' : error.message });
  }
};

const login = async (req, res) => {
  try {
    const identifier = normalizeText(req.body.email || req.body.phone).toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { phone: identifier }],
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email/phone or password' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'This account is disabled' });
    }

    user.last_login_at = new Date();
    await user.save();

    return res.json({ token: generateToken(user._id), user: presentUser(user) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Login failed' : error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: presentUser(user) });
  } catch (error) {
    return res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Unable to load profile' : error.message });
  }
};

module.exports = { register, login, getProfile };
