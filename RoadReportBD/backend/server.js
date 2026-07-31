const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const createRateLimiter = require('./middleware/rateLimiter');
const { rejectUnsafeInput } = require('./middleware/sanitize');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const adminPublicDir = path.join(__dirname, 'public', 'admin');

function parseOrigins(value) {
  if (!value || value === '*') return true;
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
}

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  next();
});

app.use(cors({
  origin: parseOrigins(process.env.CLIENT_ORIGIN || '*'),
  credentials: true,
}));

app.use(express.json({ limit: process.env.JSON_LIMIT || '1mb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.FORM_LIMIT || '1mb' }));
app.use(rejectUnsafeInput);

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
}));

app.use('/admin', express.static(adminPublicDir));
app.get('/admin', (_req, res) => res.sendFile(path.join(adminPublicDir, 'index.html')));
app.get(/^\/admin\/.*/, (_req, res) => res.sendFile(path.join(adminPublicDir, 'index.html')));

app.get('/', (_req, res) => {
  res.json({ message: 'RoadReport BD API is running', version: '2.0.0' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'roadreport-bd-api', version: '2.0.0' });
});

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/users', require('./routes/users'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  if (error.message && error.message.includes('Only JPG')) {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Image must be smaller than 5MB' });
  }
  const safeMessage = process.env.NODE_ENV === 'production' ? 'Internal server error' : (error.message || 'Internal server error');
  return res.status(500).json({ message: safeMessage });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
