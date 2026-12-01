const jwt = require('jsonwebtoken');

// Checks the login token and puts the user's id and role on req.user
function requireLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Please log in first' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired, please log in again' });
  }
}

// Only lets in users with one of the given roles
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have access to this page' });
    }
    next();
  };
}

module.exports = { requireLogin, allowRoles };
