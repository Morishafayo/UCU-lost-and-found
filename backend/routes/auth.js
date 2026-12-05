const jwt = require('jsonwebtoken');

// Any logged-in user
exports.requireAuth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again.' });
  }
};

// Administrators only (always use after requireAuth)
exports.requireAdmin = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  res.status(403).json({ message: 'Administrators only.' });
};

// Old name, kept so nothing else breaks
exports.verifyToken = exports.requireAuth;