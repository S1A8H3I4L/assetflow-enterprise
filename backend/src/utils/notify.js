const prisma = require('../config/db');

// Creates a notification for a user. Never throws - notifications are best-effort.
async function notify(userId, type, message) {
  if (!userId) return;
  try {
    await prisma.notification.create({ data: { userId, type, message } });
  } catch (err) {
    console.error('notify() failed:', err.message);
  }
}

async function logActivity(userId, action, details) {
  try {
    await prisma.activityLog.create({ data: { userId, action, details } });
  } catch (err) {
    console.error('logActivity() failed:', err.message);
  }
}

module.exports = { notify, logActivity };
