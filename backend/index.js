require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:3000'].filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Routes Placeholder
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Aquaxa v2 API is running' });
});

// Import and use routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/worker', require('./routes/worker.routes'));
app.use('/api/bookings', require('./routes/booking.routes'));
// app.use('/api/payments', require('./routes/payment.routes'));

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Backend Error:", err);
  if (err.code === 'P1001') {
    return res.status(500).json({ error: 'Database Connection Error: Please configure DATABASE_URL in backend/.env and run npx prisma db push' });
  }
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful Shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
