const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/booking.controller');

router.use(protect);
router.get('/', ctrl.listBookings);
router.post('/', ctrl.createBooking);
router.patch('/:id/cancel', ctrl.cancelBooking);
router.patch('/:id/reschedule', ctrl.rescheduleBooking);

module.exports = router;
