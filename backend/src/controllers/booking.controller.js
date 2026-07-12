const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notify, logActivity } = require('../utils/notify');

// GET /api/bookings?resourceId=&date=
const listBookings = asyncHandler(async (req, res) => {
  const { resourceId, date } = req.query;

  const where = { ...(resourceId && { resourceId }) };
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    where.startTime = { gte: start, lte: end };
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: { resource: true, bookedBy: { select: { id: true, name: true } } },
    orderBy: { startTime: 'asc' },
  });
  res.json(bookings);
});

// POST /api/bookings - book a slot. Overlap validation: reject if
// requested [start,end) intersects an existing non-cancelled booking.
const createBooking = asyncHandler(async (req, res) => {
  const { resourceId, startTime, endTime, purpose, departmentId } = req.body;

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (!(start < end)) {
    res.statusCode = 400;
    throw new Error('Start time must be before end time');
  }

  const conflict = await prisma.booking.findFirst({
    where: {
      resourceId,
      status: { in: ['UPCOMING', 'ONGOING'] },
      AND: [{ startTime: { lt: end } }, { endTime: { gt: start } }],
    },
  });

  if (conflict) {
    res.statusCode = 409;
    throw new Error(
      `This slot conflicts with an existing booking from ${conflict.startTime.toLocaleTimeString()} to ${conflict.endTime.toLocaleTimeString()}`
    );
  }

  const booking = await prisma.booking.create({
    data: {
      resourceId,
      bookedById: req.user.id,
      departmentId: departmentId || req.user.departmentId,
      startTime: start,
      endTime: end,
      purpose,
      status: 'UPCOMING',
    },
  });

  await notify(req.user.id, 'BOOKING_CONFIRMED', `Booking confirmed for ${start.toLocaleString()}`);
  await logActivity(req.user.id, 'BOOKING_CREATED', `Booking created for resource ${resourceId}`);
  res.status(201).json(booking);
});

// PATCH /api/bookings/:id/cancel
const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const booking = await prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  await logActivity(req.user.id, 'BOOKING_CANCELLED', `Booking ${id} cancelled`);
  res.json(booking);
});

// PATCH /api/bookings/:id/reschedule
const rescheduleBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { startTime, endTime } = req.body;
  const start = new Date(startTime);
  const end = new Date(endTime);

  const existing = await prisma.booking.findUnique({ where: { id } });
  const conflict = await prisma.booking.findFirst({
    where: {
      resourceId: existing.resourceId,
      id: { not: id },
      status: { in: ['UPCOMING', 'ONGOING'] },
      AND: [{ startTime: { lt: end } }, { endTime: { gt: start } }],
    },
  });

  if (conflict) {
    res.statusCode = 409;
    throw new Error('New slot conflicts with an existing booking');
  }

  const booking = await prisma.booking.update({ where: { id }, data: { startTime: start, endTime: end } });
  res.json(booking);
});

module.exports = { listBookings, createBooking, cancelBooking, rescheduleBooking };
