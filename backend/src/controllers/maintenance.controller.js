const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notify, logActivity } = require('../utils/notify');

// GET /api/maintenance?status=
const listMaintenance = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const requests = await prisma.maintenanceRequest.findMany({
    where: { ...(status && { status }) },
    include: { asset: true, raisedBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(requests);
});

// POST /api/maintenance - raise a request (any holder/employee)
const raiseMaintenance = asyncHandler(async (req, res) => {
  const { assetId, issueDescription, priority, photoUrl } = req.body;

  if (!assetId || !issueDescription) {
    res.statusCode = 400;
    throw new Error('Asset and issue description are required');
  }

  const request = await prisma.maintenanceRequest.create({
    data: { assetId, raisedById: req.user.id, issueDescription, priority: priority || 'MEDIUM', photoUrl, status: 'PENDING' },
  });

  await logActivity(req.user.id, 'MAINTENANCE_RAISED', `Maintenance request raised for asset ${assetId}`);
  res.status(201).json(request);
});

// PATCH /api/maintenance/:id/decision - Approve/Reject (Asset Manager)
const decideMaintenance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { decision } = req.body; // APPROVED | REJECTED

  const request = await prisma.maintenanceRequest.findUnique({ where: { id }, include: { asset: true } });
  if (!request || request.status !== 'PENDING') {
    res.statusCode = 400;
    throw new Error('Request is not pending');
  }

  if (decision === 'APPROVED') {
    await prisma.$transaction([
      prisma.maintenanceRequest.update({ where: { id }, data: { status: 'APPROVED', approvedById: req.user.id } }),
      prisma.asset.update({ where: { id: request.assetId }, data: { status: 'MAINTENANCE' } }),
    ]);
    await notify(request.raisedById, 'MAINTENANCE_APPROVED', `Maintenance approved for ${request.asset.name}`);
  } else {
    await prisma.maintenanceRequest.update({ where: { id }, data: { status: 'REJECTED', approvedById: req.user.id } });
    await notify(request.raisedById, 'MAINTENANCE_REJECTED', `Maintenance request rejected for ${request.asset.name}`);
  }

  res.json({ message: `Maintenance request ${decision.toLowerCase()}` });
});

// PATCH /api/maintenance/:id/assign-technician
const assignTechnician = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { technicianName } = req.body;
  const request = await prisma.maintenanceRequest.update({
    where: { id },
    data: { technicianName, status: 'TECHNICIAN_ASSIGNED' },
  });
  res.json(request);
});

// PATCH /api/maintenance/:id/progress - move to IN_PROGRESS
const markInProgress = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const request = await prisma.maintenanceRequest.update({ where: { id }, data: { status: 'IN_PROGRESS' } });
  res.json(request);
});

// PATCH /api/maintenance/:id/resolve - resolve + asset back to Available
const resolveMaintenance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const request = await prisma.maintenanceRequest.findUnique({ where: { id } });

  const [updated] = await prisma.$transaction([
    prisma.maintenanceRequest.update({ where: { id }, data: { status: 'RESOLVED', resolvedAt: new Date() } }),
    prisma.asset.update({ where: { id: request.assetId }, data: { status: 'AVAILABLE' } }),
  ]);

  await logActivity(req.user.id, 'MAINTENANCE_RESOLVED', `Maintenance ${id} resolved`);
  res.json(updated);
});

module.exports = { listMaintenance, raiseMaintenance, decideMaintenance, assignTechnician, markInProgress, resolveMaintenance };
