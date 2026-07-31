function hasUnsafeKey(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasUnsafeKey);
  return Object.keys(value).some((key) => key.startsWith('$') || key.includes('.') || hasUnsafeKey(value[key]));
}

function rejectUnsafeInput(req, res, next) {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.query) || hasUnsafeKey(req.params)) {
    return res.status(400).json({ message: 'Invalid request payload' });
  }
  return next();
}

module.exports = { rejectUnsafeInput };
