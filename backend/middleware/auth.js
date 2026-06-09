const jwt = require('jsonwebtoken');

exports.requireAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Please login' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_aquaxa_jwt_token_2026');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized: Invalid session' });
  }
};
