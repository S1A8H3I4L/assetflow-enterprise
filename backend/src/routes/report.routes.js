const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/report.controller');

router.use(protect);
router.get('/utilization-by-department', ctrl.utilizationByDepartment);
router.get('/maintenance-frequency', ctrl.maintenanceFrequency);
router.get('/most-used-idle', ctrl.mostUsedIdle);
router.get('/due-for-maintenance-or-retirement', ctrl.dueForMaintenanceOrRetirement);
router.get('/booking-heatmap', ctrl.bookingHeatmap);

module.exports = router;
