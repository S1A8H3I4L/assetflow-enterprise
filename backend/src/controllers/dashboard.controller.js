const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard - KPI snapshot for Screen 2
const getDashboard = asyncHandler(async (req, res) => {
  const now = new Date();

  const [available, allocated, maintenanceToday, activeBookings, pendingTransfers, overdueAllocations, upcomingReturns, recentActivity] =
    await Promise.all([
      prisma.asset.count({ where: { status: 'AVAILABLE' } }),
      prisma.asset.count({ where: { status: 'ALLOCATED' } }),
      prisma.maintenanceRequest.count({ where: { status: { in: ['APPROVED', 'TECHNICIAN_ASSIGNED', 'IN_PROGRESS'] } } }),
      prisma.booking.count({ where: { status: { in: ['UPCOMING', 'ONGOING'] } } }),
      prisma.transferRequest.count({ where: { status: 'PENDING' } }),
      prisma.allocation.findMany({
        where: { status: 'ACTIVE', expectedReturnDate: { lt: now } },
        include: { asset: true, employee: true },
      }),
      prisma.allocation.count({
        where: { status: 'ACTIVE', expectedReturnDate: { gte: now } },
      }),
      prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8, include: { user: { select: { name: true } } } }),
    ]);

  res.json({
    kpis: {
      available,
      allocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
    },
    overdue: overdueAllocations,
    recentActivity,
  });
});

module.exports = { getDashboard };
