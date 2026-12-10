const jwt = require('jsonwebtoken');
const dataStore = require('../services/dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'anajrakshak_dev_jwt_secret_2026';

async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication token required.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await dataStore.findUserById(decoded.id);
    if (!user || user.active === false) {
      return res.status(401).json({ message: 'Account not found or inactive.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' cannot perform this action.`,
      });
    }
    next();
  };
}

module.exports = { protect, authorizeRoles, JWT_SECRET };
