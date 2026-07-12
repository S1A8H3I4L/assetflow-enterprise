const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/notification.controller');

router.use(protect);
router.get('/', ctrl.listNotifications);
router.patch('/:id/read', ctrl.markRead);
router.get('/activity-log', ctrl.listActivityLog);

module.exports = router;
