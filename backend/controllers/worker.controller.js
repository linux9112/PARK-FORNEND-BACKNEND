const prisma = require('../config/db');
const jwt = require('jsonwebtoken');

exports.workerLogin = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ error: "Phone number is required" });
    }

    const worker = await prisma.worker.findUnique({
      where: { workerPhone: phone }
    });

    if (!worker) {
      return res.status(404).json({ error: "Access Denied: Not a registered worker." });
    }

    if (!worker.activeStatus) {
      return res.status(403).json({ error: "Access Denied: Your worker account is disabled." });
    }

    // Generate token
    const token = jwt.sign(
      { id: worker.id, role: 'worker', workerId: worker.workerId },
      process.env.JWT_SECRET || 'supersecret_aquaxa_jwt_token_2026',
      { expiresIn: '30d' }
    );

    // Normally we'd use cookies, but we'll return it so frontend can save it like user token
    res.json({
      message: "Worker Login Successful",
      token,
      worker: {
        workerId: worker.workerId,
        workerName: worker.workerName
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const workerId = req.user.id;

    // Get worker details
    const worker = await prisma.worker.findUnique({ where: { id: workerId } });

    // Today's midnight
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const scannedTodayCount = await prisma.ticketScan.count({
      where: {
        workerId: workerId,
        scannedAt: { gte: startOfDay },
        status: 'SUCCESS'
      }
    });

    res.json({
      workerName: worker.workerName,
      scannedToday: scannedTodayCount,
      expired: 0 // Mocked for now or can implement logic
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    const ticket = await prisma.ticket.findUnique({
      where: { ticketId },
      include: {
        booking: {
          include: {
            user: true
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({ error: "Invalid ticket ID" });
    }

    // Check expiry: 7 days after booking date
    const currentDate = new Date();
    const expiryDate = new Date(ticket.createdAt);
    expiryDate.setDate(expiryDate.getDate() + 7);

    let displayStatus = 'Active';
    if (ticket.status === 'USED') {
      displayStatus = 'Used';
    } else if (currentDate > expiryDate) {
      displayStatus = 'Expired';
    }

    res.json({
      ticketId: ticket.ticketId,
      status: displayStatus,
      ticketType: ticket.ticketType,
      visitDate: ticket.visitDate,
      totalPersons: ticket.totalPersons,
      bookingDate: ticket.createdAt,
      userName: ticket.booking?.user?.fullName || 'Guest User',
      paymentStatus: ticket.paymentStatus
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.approveTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const workerId = req.user.id; // from auth middleware

    const ticket = await prisma.ticket.findUnique({ where: { ticketId } });
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    if (ticket.status === 'USED') return res.status(400).json({ error: "Ticket already used" });

    // Update ticket
    await prisma.ticket.update({
      where: { ticketId },
      data: {
        status: 'USED',
        usedAt: new Date()
      }
    });

    // Create scan log
    await prisma.ticketScan.create({
      data: {
        workerId,
        ticketId: ticket.id,
        status: 'SUCCESS'
      }
    });

    res.json({ message: "Entry Approved!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const workerId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;

    const history = await prisma.ticketScan.findMany({
      where: {
        workerId: workerId,
        status: 'SUCCESS'
      },
      orderBy: {
        scannedAt: 'desc'
      },
      take: limit,
      include: {
        ticket: {
          include: {
            booking: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    const formattedHistory = history.map(scan => ({
      id: scan.id,
      ticketId: scan.ticket.ticketId,
      ticketType: scan.ticket.ticketType,
      scannedAt: scan.scannedAt,
      userName: scan.ticket.booking?.user?.fullName || 'Guest User',
      totalPersons: scan.ticket.totalPersons,
      visitDate: scan.ticket.visitDate
    }));

    res.json(formattedHistory);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
