const jwt = require('jsonwebtoken');
exports.requireAuth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: 'Please log in again.' }); }
};
exports.requireAdmin = (req, res, next) =>
  req.user?.role === 'admin' ? next()
  : res.status(403).json({ message: 'Administrators only.' });
  exports.verifyToken = exports.requireAuth;
  