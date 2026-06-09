const prisma = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

exports.requestOtp = async (req, res) => {
  try {
    const { phoneNumber, fullName, type } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Determine Login vs Signup
    let user = await prisma.user.findUnique({ where: { phoneNumber } });

    if (type === 'signup') {
      if (user) {
        return res.status(400).json({ error: 'User already exists. Please login.' });
      }
      if (!fullName) {
        return res.status(400).json({ error: 'Full name is required for signup' });
      }
    } else {
      if (!user) {
        return res.status(404).json({ error: 'User not found. Please sign up.' });
      }
    }

    // Rate Limiting on OTPs: Ensure they can't spam
    const recentOtp = await prisma.otpSession.findFirst({
      where: {
        phoneNumber,
        createdAt: { gte: new Date(Date.now() - 60000) } // 1 minute window
      }
    });

    if (recentOtp) {
      return res.status(429).json({ error: 'Please wait 60 seconds before requesting another OTP.' });
    }

    const otp = generateOtp();
    
    // Hash the OTP before saving to database for security
    const salt = await bcrypt.genSalt(10);
    const otpHash = await bcrypt.hash(otp, salt);

    // Expire OTP in 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60000);

    await prisma.otpSession.create({
      data: {
        phoneNumber,
        otp: otpHash,
        expiresAt,
      }
    });

    // Send OTP via Fast2SMS (Mocking or real if key exists)
    if (process.env.FAST2SMS_API_KEY) {
      await axios.post('https://www.fast2sms.com/dev/bulkV2', {
        variables_values: otp,
        route: 'otp',
        numbers: phoneNumber
      }, {
        headers: {
          'authorization': process.env.FAST2SMS_API_KEY,
          'Content-Type': 'application/json'
        }
      }).catch(err => {
        console.error("SMS Failed:", err.response?.data || err.message);
      });
    } else {
      console.log(`[DEV MODE] OTP for ${phoneNumber} is: ${otp}`);
    }

    res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error("OTP Request Error:", error);
    if (error.code === 'P1001') {
      return res.status(500).json({ error: 'Database Connection Error: Configure DATABASE_URL in backend/.env' });
    }
    if (error.code === 'P2021' || error.code === 'P1014') {
      return res.status(500).json({ error: 'Database Table Missing: Run npx prisma db push in backend/' });
    }
    res.status(500).json({ error: error.message || 'Failed to request OTP' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { phoneNumber, otp, fullName, type } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP are required' });
    }

    // Find the latest active OTP session
    const otpSession = await prisma.otpSession.findFirst({
      where: { phoneNumber, verified: false },
      orderBy: { createdAt: 'desc' }
    });

    if (!otpSession) {
      return res.status(400).json({ error: 'No active OTP request found' });
    }

    if (otpSession.expiresAt < new Date()) {
      return res.status(400).json({ error: 'OTP has expired' });
    }

    const isMatch = await bcrypt.compare(otp, otpSession.otp);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Mark as verified
    await prisma.otpSession.update({
      where: { id: otpSession.id },
      data: { verified: true }
    });

    // Handle User creation or fetch
    let user = await prisma.user.findUnique({ where: { phoneNumber } });

    if (!user && type === 'signup') {
      user = await prisma.user.create({
        data: {
          phoneNumber,
          fullName: fullName || '',
          role: 'USER'
        }
      });
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, phoneNumber: user.phoneNumber },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '30d' }
    );

    // Send JWT as a cookie
    res.cookie('token', token, {
      httpOnly: false, // Changed to false so frontend js-cookie can read it
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.status(200).json({ 
      message: 'Login successful',
      token, // Explicitly return token for frontend backward compatibility
      user: {
        id: user.id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role
      }
    });

  } catch (error) {
    console.error("OTP Verification Error:", error);
    if (error.code === 'P1001') {
      return res.status(500).json({ error: 'Database Connection Error: Configure DATABASE_URL in backend/.env' });
    }
    if (error.code === 'P2021' || error.code === 'P1014') {
      return res.status(500).json({ error: 'Database Table Missing: Run npx prisma db push in backend/' });
    }
    res.status(500).json({ error: error.message || 'Failed to verify OTP' });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out successfully' });
};
