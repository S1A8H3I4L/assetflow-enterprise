const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notify, logActivity } = require('../utils/notify');

function sanitize(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

// GET /api/employees - the Employee Directory (Screen 3, Tab C)
const listEmployees = asyncHandler(async (req, res) => {
  const employees = await prisma.user.findMany({
    include: { department: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(employees.map(sanitize));
});

// PATCH /api/employees/:id - edit profile / department / status
const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, departmentId, status } = req.body;
  const employee = await prisma.user.update({
    where: { id },
    data: { name, departmentId: departmentId || null, status },
  });
  res.json(sanitize(employee));
});

// PATCH /api/employees/:id/role - the ONLY place roles are assigned (Admin only)
const changeRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  const validRoles = ['EMPLOYEE', 'DEPARTMENT_HEAD', 'ASSET_MANAGER', 'ADMIN'];
  if (!validRoles.includes(role)) {
    res.statusCode = 400;
    throw new Error('Invalid role');
  }

  const employee = await prisma.user.update({ where: { id }, data: { role } });
  await logActivity(req.user.id, 'ROLE_CHANGED', `${req.user.name} set ${employee.name}'s role to ${role}`);
  await notify(employee.id, 'ROLE_CHANGED', `Your role was updated to ${role.replace('_', ' ')}`);
  res.json(sanitize(employee));
});

module.exports = { listEmployees, updateEmployee, changeRole };
