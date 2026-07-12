const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/employee.controller');

router.use(protect);
router.get('/', ctrl.listEmployees);
router.patch('/:id', authorize('ADMIN'), ctrl.updateEmployee);
router.patch('/:id/role', authorize('ADMIN'), ctrl.changeRole);

module.exports = router;
