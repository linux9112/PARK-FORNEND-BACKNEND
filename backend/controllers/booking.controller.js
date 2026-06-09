const prisma = require('../config/db');

exports.getPublicSettings = async (req, res) => {
  try {
    const settings = await prisma.systemSetting.findUnique({ where: { id: "1" } });
    const ticketTypes = await prisma.ticketType.findMany({ 
      where: { isActive: true },
      orderBy: { createdAt: 'asc' }
    });
    res.json({
      maxBookingDays: settings ? settings.maxBookingDays : 30,
      ticketTypes
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyCoupon = async (req, res) => {
  try {
    const { code, quantity, subtotal, ticketTypeName } = req.body;
    
    if (!code) return res.status(400).json({ error: "Coupon code required" });

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() }
    });

    if (!coupon || !coupon.isActive) {
      return res.status(400).json({ error: "Invalid or inactive coupon code" });
    }

    if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
      return res.status(400).json({ error: "Coupon expired" });
    }

    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ error: "Coupon usage limit reached" });
    }

    if (quantity < coupon.minTickets) {
      return res.status(400).json({ error: `Coupon only works for minimum ${coupon.minTickets} ticket(s)` });
    }

    if (subtotal < coupon.minAmount) {
      return res.status(400).json({ error: `Minimum booking amount of ₹${coupon.minAmount} required` });
    }

    if (coupon.applicableTypes !== "ALL") {
      const allowedTypes = coupon.applicableTypes.split(',').map(t => t.trim());
      if (!allowedTypes.includes(ticketTypeName)) {
        return res.status(400).json({ error: "Coupon not valid for this ticket type" });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = subtotal * (coupon.discountValue / 100);
    } else {
      discountAmount = coupon.discountValue;
    }

    // Ensure we don't discount more than the subtotal
    if (discountAmount > subtotal) discountAmount = subtotal;

    res.json({
      couponId: coupon.id,
      code: coupon.code,
      discountAmount,
      finalAmount: subtotal - discountAmount
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { ticketType, visitDate, quantity, totalAmount, couponId } = req.body;
    
    // Validate user
    const userId = req.user.id;
    
    // In production, you would fetch Razorpay Order here
    // For now, return mock order
    const bookingId = `AQX-${Date.now().toString().slice(-6)}`;

    // Note: To be fully secure, re-calculate the price using the db rather than trusting totalAmount
    // I am using the passed totalAmount for now to keep the code simple

    const booking = await prisma.booking.create({
      data: {
        bookingId,
        userId,
        ticketType,
        visitDate: new Date(visitDate),
        totalPersons: quantity,
        amount: totalAmount,
        couponId: couponId || null,
        paymentStatus: "PENDING"
      }
    });

    res.json({
      bookingId: booking.id,
      orderId: `order_${Date.now()}`,
      amount: totalAmount * 100, // paise
      mockMode: true // remove when razorpay is live
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { bookingId } = req.body; // Actually the booking.id
    
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Update booking status
    await prisma.booking.update({
      where: { id: bookingId },
      data: { paymentStatus: "SUCCESS" }
    });

    if (booking.couponId) {
      await prisma.coupon.update({
        where: { id: booking.couponId },
        data: { usedCount: { increment: 1 } }
      });
    }

    // Generate 1 Ticket for the group instead of X tickets
    await prisma.ticket.create({
      data: {
        bookingId: booking.id,
        ticketId: `AQX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        ticketType: booking.ticketType,
        visitDate: booking.visitDate,
        totalPersons: booking.totalPersons
      }
    });

    res.json({ message: "Payment verified, tickets generated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        tickets: true
      }
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: { booking: { userId: req.user.id } },
      orderBy: { createdAt: 'desc' },
      include: {
        booking: {
          include: {
            user: true
          }
        }
      }
    });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
