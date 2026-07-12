const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/allocation.controller');

router.use(protect);
router.get('/', ctrl.listAllocations);
router.post('/', authorize('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), ctrl.allocateAsset);
router.post('/transfer', ctrl.requestTransfer);
router.get('/transfers', ctrl.listTransfers);
router.patch('/transfers/:id', authorize('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), ctrl.resolveTransfer);
router.patch('/:id/return', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.returnAsset);

module.exports = router;
