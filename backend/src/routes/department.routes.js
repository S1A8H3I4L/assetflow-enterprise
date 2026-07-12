const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/department.controller');

router.use(protect);
router.get('/', ctrl.listDepartments);
router.post('/', authorize('ADMIN'), ctrl.createDepartment);
router.patch('/:id', authorize('ADMIN'), ctrl.updateDepartment);
router.patch('/:id/deactivate', authorize('ADMIN'), ctrl.deactivateDepartment);

module.exports = router;
