const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/asset.controller');

router.use(protect);
router.get('/', ctrl.listAssets);
router.get('/:id', ctrl.getAsset);
router.post('/', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.createAsset);
router.patch('/:id', authorize('ADMIN', 'ASSET_MANAGER'), ctrl.updateAsset);

module.exports = router;
