const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/category.controller');

router.use(protect);
router.get('/', ctrl.listCategories);
router.post('/', authorize('ADMIN'), ctrl.createCategory);
router.patch('/:id', authorize('ADMIN'), ctrl.updateCategory);

module.exports = router;
