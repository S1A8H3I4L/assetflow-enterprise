const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notify, logActivity } = require('../utils/notify');

// GET /api/audits
const listAuditCycles = asyncHandler(async (req, res) => {
  const cycles = await prisma.auditCycle.findMany({
    include: {
      scopeDepartment: true,
      assignments: { include: { auditor: { select: { id: true, name: true } } } },
      items: { include: { asset: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(cycles);
});

// POST /api/audits - create a cycle, assign auditors, seed checklist from asset scope
const createAuditCycle = asyncHandler(async (req, res) => {
  const { name, scopeDepartmentId, startDate, endDate, auditorIds, assetIds } = req.body;

  const cycle = await prisma.auditCycle.create({
    data: {
      name,
      scopeDepartmentId: scopeDepartmentId || null,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      createdById: req.user.id,
      assignments: { create: (auditorIds || []).map((auditorId) => ({ auditorId })) },
      items: {
        create: (assetIds || []).map((assetId) => ({ assetId, verification: 'PENDING' })),
      },
    },
    include: { assignments: true, items: true },
  });

  for (const auditorId of auditorIds || []) {
    await notify(auditorId, 'AUDIT_ASSIGNED', `You've been assigned to audit cycle "${name}"`);
  }
  await logActivity(req.user.id, 'AUDIT_CREATED', `Audit cycle "${name}" created`);
  res.status(201).json(cycle);
});

// PATCH /api/audits/items/:id - auditor marks Verified/Missing/Damaged
const updateAuditItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { verification, notes } = req.body;
  const item = await prisma.auditItem.update({ where: { id }, data: { verification, notes } });
  res.json(item);
});

// PATCH /api/audits/:id/close - locks the cycle, flips confirmed-missing assets to LOST
const closeAuditCycle = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const cycle = await prisma.auditCycle.findUnique({ where: { id }, include: { items: true } });

  if (!cycle || cycle.status === 'CLOSED') {
    res.statusCode = 400;
    throw new Error('Audit cycle is already closed or does not exist');
  }

  const missingAssetIds = cycle.items.filter((i) => i.verification === 'MISSING').map((i) => i.assetId);
  const damagedAssetIds = cycle.items.filter((i) => i.verification === 'DAMAGED').map((i) => i.assetId);

  await prisma.$transaction([
    prisma.auditCycle.update({ where: { id }, data: { status: 'CLOSED' } }),
    ...(missingAssetIds.length
      ? [prisma.asset.updateMany({ where: { id: { in: missingAssetIds } }, data: { status: 'LOST' } })]
      : []),
    ...(damagedAssetIds.length
      ? [prisma.asset.updateMany({ where: { id: { in: damagedAssetIds } }, data: { condition: 'Damaged' } })]
      : []),
  ]);

  await logActivity(req.user.id, 'AUDIT_CLOSED', `Audit cycle ${id} closed - ${missingAssetIds.length} missing, ${damagedAssetIds.length} damaged`);
  res.json({ message: 'Audit cycle closed', missing: missingAssetIds.length, damaged: damagedAssetIds.length });
});

// GET /api/audits/:id/discrepancy-report - auto-generated report of flagged items
const discrepancyReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const items = await prisma.auditItem.findMany({
    where: { auditCycleId: id, verification: { in: ['MISSING', 'DAMAGED'] } },
    include: { asset: true },
  });
  res.json(items);
});

module.exports = { listAuditCycles, createAuditCycle, updateAuditItem, closeAuditCycle, discrepancyReport };
