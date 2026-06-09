const prisma = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers,
      totalBookings,
      totalWorkers,
      activeTickets,
      usedTickets,
      todayBookings,
      monthBookings
    ] = await Promise.all([
      prisma.user.count(),
      prisma.booking.count(),
      prisma.worker.count(),
      prisma.ticket.count({ where: { status: 'ACTIVE' } }),
      prisma.ticket.count({ where: { status: 'USED' } }),
      prisma.booking.findMany({ where: { createdAt: { gte: today }, paymentStatus: 'SUCCESS' } }),
      prisma.booking.findMany({ where: { createdAt: { gte: firstDayOfMonth }, paymentStatus: 'SUCCESS' } })
    ]);

    const revenueToday = todayBookings.reduce((sum, b) => sum + b.amount, 0);
    const revenueMonth = monthBookings.reduce((sum, b) => sum + b.amount, 0);

    res.json({
      totalUsers,
      totalBookings,
      totalWorkers,
      activeTickets,
      usedTickets,
      revenueToday,
      revenueMonth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- Users ---
exports.getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- Workers ---
exports.getWorkers = async (req, res) => {
  try {
    const workers = await prisma.worker.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(workers);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createWorker = async (req, res) => {
  try {
    const { workerName, workerPhone, workerId } = req.body;
    const worker = await prisma.worker.create({
      data: {
        workerName,
        workerPhone,
        workerId,
        createdByAdmin: req.user.id
      }
    });
    // Ensure worker exists as user
    const existingUser = await prisma.user.findUnique({ where: { phoneNumber: workerPhone } });
    if (!existingUser) {
      await prisma.user.create({
        data: { phoneNumber: workerPhone, fullName: workerName, role: 'WORKER' }
      });
    } else if (existingUser.role !== 'ADMIN') {
      await prisma.user.update({ where: { id: existingUser.id }, data: { role: 'WORKER' } });
    }
    res.json(worker);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.toggleWorkerStatus = async (req, res) => {
  try {
    const worker = await prisma.worker.findUnique({ where: { id: req.params.id } });
    const updated = await prisma.worker.update({
      where: { id: req.params.id },
      data: { activeStatus: !worker.activeStatus }
    });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- Bookings & Tickets ---
exports.getBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: { user: true, tickets: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(bookings);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getTickets = async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      include: { booking: { include: { user: true } }, scans: { include: { worker: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(tickets);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- Settings ---
exports.getSettings = async (req, res) => {
  try {
    let settings = await prisma.systemSetting.findUnique({ where: { id: "1" } });
    if (!settings) settings = await prisma.systemSetting.create({ data: { id: "1", maxBookingDays: 30 } });
    res.json(settings);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateSettings = async (req, res) => {
  try {
    const { maxBookingDays } = req.body;
    const settings = await prisma.systemSetting.upsert({
      where: { id: "1" },
      update: { maxBookingDays: parseInt(maxBookingDays) || 30 },
      create: { id: "1", maxBookingDays: parseInt(maxBookingDays) || 30 }
    });
    res.json(settings);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- Pricing (Ticket Types) ---
exports.getPricing = async (req, res) => {
  try {
    const ticketTypes = await prisma.ticketType.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(ticketTypes);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createPricing = async (req, res) => {
  try {
    const { name, price, description } = req.body;
    const ticketType = await prisma.ticketType.create({
      data: { name, price: parseFloat(price), description, updatedBy: req.user.id }
    });
    res.json(ticketType);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updatePricing = async (req, res) => {
  try {
    const { price, description } = req.body;
    const ticketType = await prisma.ticketType.update({
      where: { id: req.params.id },
      data: { price: parseFloat(price), description, updatedBy: req.user.id }
    });
    res.json(ticketType);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.togglePricingStatus = async (req, res) => {
  try {
    const ticketType = await prisma.ticketType.findUnique({ where: { id: req.params.id } });
    const updated = await prisma.ticketType.update({
      where: { id: req.params.id },
      data: { isActive: !ticketType.isActive, updatedBy: req.user.id }
    });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- Coupons ---
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(coupons);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createCoupon = async (req, res) => {
  try {
    const coupon = await prisma.coupon.create({ data: req.body });
    res.json(coupon);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.toggleCouponStatus = async (req, res) => {
  try {
    const coupon = await prisma.coupon.findUnique({ where: { id: req.params.id } });
    const updated = await prisma.coupon.update({
      where: { id: req.params.id },
      data: { isActive: !coupon.isActive }
    });
    res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
};
