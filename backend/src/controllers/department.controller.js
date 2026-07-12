const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/notify');

const listDepartments = asyncHandler(async (req, res) => {
  const departments = await prisma.department.findMany({
    include: { head: { select: { id: true, name: true } }, parent: true, _count: { select: { employees: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(departments);
});

const createDepartment = asyncHandler(async (req, res) => {
  const { name, headId, parentId, status } = req.body;
  const department = await prisma.department.create({
    data: { name, headId: headId || null, parentId: parentId || null, status: status || 'ACTIVE' },
  });
  await logActivity(req.user.id, 'DEPARTMENT_CREATED', `${req.user.name} created department ${name}`);
  res.status(201).json(department);
});

const updateDepartment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, headId, parentId, status } = req.body;
  const department = await prisma.department.update({
    where: { id },
    data: { name, headId: headId || null, parentId: parentId || null, status },
  });
  await logActivity(req.user.id, 'DEPARTMENT_UPDATED', `${req.user.name} updated department ${department.name}`);
  res.json(department);
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const department = await prisma.department.delete({
    where: { id },
  });

  await logActivity(
    req.user.id,
    'DEPARTMENT_DELETED',
    `${req.user.name} deleted department ${department.name}`
  );

  res.json({
    message: "Department deleted successfully",
  });
});

const deactivateDepartment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const department = await prisma.department.update({ where: { id }, data: { status: 'INACTIVE' } });
  res.json(department);
});

module.exports = { listDepartments, createDepartment, updateDepartment,deleteDepartment, deactivateDepartment };
