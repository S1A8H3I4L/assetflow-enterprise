const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/maintenance.controller');

router.use(protect);
router.get('/', ctrl.listMaintenance);
router.post('/', ctrl.raiseMaintenance);
router.patch('/:id/decision', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.decideMaintenance);
router.patch('/:id/assign-technician', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.assignTechnician);
router.patch('/:id/progress', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.markInProgress);
router.patch('/:id/resolve', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.resolveMaintenance);

module.exports = router;
