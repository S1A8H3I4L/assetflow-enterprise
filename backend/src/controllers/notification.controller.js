const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/notifications
const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json(notifications);
});

// PATCH /api/notifications/:id/read
const markRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const notification = await prisma.notification.update({ where: { id }, data: { isRead: true } });
  res.json(notification);
});

// GET /api/notifications/activity-log (Admin/Manager view of everyone's actions)
const listActivityLog = asyncHandler(async (req, res) => {
  const logs = await prisma.activityLog.findMany({
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  res.json(logs);
});

module.exports = { listNotifications, markRead, listActivityLog };
