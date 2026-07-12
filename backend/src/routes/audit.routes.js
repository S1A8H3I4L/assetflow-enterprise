const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/audit.controller');

router.use(protect);
router.get('/', ctrl.listAuditCycles);
router.post('/', authorize('ADMIN'), ctrl.createAuditCycle);
router.patch('/items/:id', ctrl.updateAuditItem);
router.patch('/:id/close', authorize('ADMIN'), ctrl.closeAuditCycle);
router.get('/:id/discrepancy-report', ctrl.discrepancyReport);

module.exports = router;
