const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/reports/utilization-by-department
const utilizationByDepartment = asyncHandler(async (req, res) => {
  const departments = await prisma.department.findMany({
    include: { allocations: { where: { status: 'ACTIVE' } } },
  });
  res.json(departments.map((d) => ({ department: d.name, activeAllocations: d.allocations.length })));
});

// GET /api/reports/maintenance-frequency
const maintenanceFrequency = asyncHandler(async (req, res) => {
  const requests = await prisma.maintenanceRequest.findMany({ include: { asset: { include: { category: true } } } });
  const byCategory = {};
  for (const r of requests) {
    const cat = r.asset.category.name;
    byCategory[cat] = (byCategory[cat] || 0) + 1;
  }
  res.json(Object.entries(byCategory).map(([category, count]) => ({ category, count })));
});

// GET /api/reports/most-used-idle
const mostUsedIdle = asyncHandler(async (req, res) => {
  const bookableAssets = await prisma.asset.findMany({
    where: { isBookable: true },
    include: { bookings: true },
  });

  const ranked = bookableAssets
    .map((a) => ({ id: a.id, tag: a.tag, name: a.name, bookingCount: a.bookings.length, lastBooked: a.bookings.sort((x, y) => y.startTime - x.startTime)[0]?.startTime || null }))
    .sort((a, b) => b.bookingCount - a.bookingCount);

  const mostUsed = ranked.slice(0, 5);
  const idle = ranked.filter((r) => r.bookingCount === 0 || (r.lastBooked && (Date.now() - new Date(r.lastBooked)) > 30 * 24 * 3600 * 1000));

  res.json({ mostUsed, idle });
});

// GET /api/reports/due-for-maintenance-or-retirement
const dueForMaintenanceOrRetirement = asyncHandler(async (req, res) => {
  const assets = await prisma.asset.findMany({ where: { status: { not: 'DISPOSED' } } });
  const now = Date.now();
  const nearingRetirement = assets.filter((a) => a.acquisitionDate && (now - new Date(a.acquisitionDate)) > 4 * 365 * 24 * 3600 * 1000);
  res.json({ nearingRetirement });
});

// GET /api/reports/booking-heatmap
const bookingHeatmap = asyncHandler(async (req, res) => {
  const bookings = await prisma.booking.findMany({ where: { status: { not: 'CANCELLED' } } });
  const hourCounts = Array(24).fill(0);
  for (const b of bookings) {
    hourCounts[new Date(b.startTime).getHours()] += 1;
  }
  res.json(hourCounts.map((count, hour) => ({ hour, count })));
});

module.exports = {
  utilizationByDepartment,
  maintenanceFrequency,
  mostUsedIdle,
  dueForMaintenanceOrRetirement,
  bookingHeatmap,
};
