const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return 'roadreportbd_development_secret_change_me';
}

async function attachUserFromToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;

  const token = header.split(' ')[1];
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret());
  return User.findById(decoded.id).select('-password');
}

const protect = async (req, res, next) => {
  try {
    const user = await attachUserFromToken(req);
    if (!user) return res.status(401).json({ message: 'Not authorized' });
    if (!user.is_active) return res.status(403).json({ message: 'Account is disabled' });
    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const optionalAuth = async (req, _res, next) => {
  try {
    const user = await attachUserFromToken(req);
    req.user = user && user.is_active ? user : null;
  } catch {
    req.user = null;
  }
  next();
};

const requireRoles = (roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) return next();
  return res.status(403).json({ message: 'Required role: ' + roles.join(' or ') });
};

const adminOnly = requireRoles(['admin', 'moderator']);
const ownerAdminOnly = requireRoles(['admin']);

module.exports = { protect, optionalAuth, requireRoles, adminOnly, ownerAdminOnly, getJwtSecret };
