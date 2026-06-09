const jwt = require('jsonwebtoken');

const adminAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_aquaxa_jwt_token_2026');
    
    // Check if the user's phone matches the strict admin phone number from env
    // or if they somehow have an ADMIN role
    const adminPhone = process.env.ADMIN_PHONE || '+91 9708681014';
    const normalizedAdminPhone = adminPhone.replace(/\D/g, '').slice(-10);
    const normalizedUserPhone = decoded.phoneNumber.replace(/\D/g, '').slice(-10);

    if (normalizedUserPhone !== normalizedAdminPhone && decoded.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admin access strictly required' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error("Admin Auth Error:", error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

module.exports = adminAuth;
