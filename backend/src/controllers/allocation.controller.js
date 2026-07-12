const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { notify, logActivity } = require('../utils/notify');

// GET /api/allocations?assetId=&employeeId=&status=
const listAllocations = asyncHandler(async (req, res) => {
  const { assetId, employeeId, status } = req.query;
  const allocations = await prisma.allocation.findMany({
    where: {
      ...(assetId && { assetId }),
      ...(employeeId && { employeeId }),
      ...(status && { status }),
    },
    include: { asset: true, employee: { select: { id: true, name: true } }, department: true },
    orderBy: { allocatedDate: 'desc' },
  });
  res.json(allocations);
});

// POST /api/allocations - allocate an asset. Blocked if already actively allocated.
const allocateAsset = asyncHandler(async (req, res) => {
  const { assetId, employeeId, departmentId, expectedReturnDate } = req.body;

  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
    include: { allocations: { where: { status: 'ACTIVE' }, include: { employee: true } } },
  });

  if (!asset) {
    res.statusCode = 404;
    throw new Error('Asset not found');
  }

  if (asset.allocations.length > 0) {
    res.statusCode = 409;
    const holder = asset.allocations[0].employee.name;
    const err = new Error(`Already allocated to ${holder}. Submit a transfer request instead.`);
    err.statusCode = 409;
    err.currentHolder = holder;
    throw err;
  }

  if (asset.status !== 'AVAILABLE') {
    res.statusCode = 409;
    throw new Error(`Asset is currently ${asset.status.toLowerCase()} and cannot be allocated`);
  }

  const [allocation] = await prisma.$transaction([
    prisma.allocation.create({
      data: {
        assetId,
        employeeId,
        departmentId: departmentId || null,
        expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null,
        status: 'ACTIVE',
      },
    }),
    prisma.asset.update({ where: { id: assetId }, data: { status: 'ALLOCATED' } }),
  ]);

  await notify(employeeId, 'ASSET_ASSIGNED', `${asset.name} (${asset.tag}) has been assigned to you`);
  await logActivity(req.user.id, 'ASSET_ALLOCATED', `${asset.tag} allocated`);
  res.status(201).json(allocation);
});

// POST /api/allocations/transfer - raise a transfer request (blocked direct re-allocation path)
const requestTransfer = asyncHandler(async (req, res) => {
  const { assetId, toEmployeeId, reason } = req.body;

  const activeAllocation = await prisma.allocation.findFirst({
    where: { assetId, status: 'ACTIVE' },
    include: { employee: true },
  });

  if (!activeAllocation) {
    res.statusCode = 400;
    throw new Error('Asset has no active holder to transfer from');
  }

  const transfer = await prisma.transferRequest.create({
    data: {
      assetId,
      fromEmployeeId: activeAllocation.employeeId,
      toEmployeeId,
      reason,
      requestedById: req.user.id,
      status: 'PENDING',
    },
  });

  await logActivity(req.user.id, 'TRANSFER_REQUESTED', `Transfer requested for asset ${assetId}`);
  res.status(201).json(transfer);
});

// GET /api/allocations/transfers?status=
const listTransfers = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const transfers = await prisma.transferRequest.findMany({
    where: { ...(status && { status }) },
    include: { asset: true, fromEmployee: true, toEmployee: true, requestedBy: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(transfers);
});

// PATCH /api/allocations/transfers/:id - approve or reject (Asset Manager / Dept Head)
const resolveTransfer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { decision } = req.body; // 'APPROVED' | 'REJECTED'

  const transfer = await prisma.transferRequest.findUnique({ where: { id }, include: { asset: true } });
  if (!transfer || transfer.status !== 'PENDING') {
    res.statusCode = 400;
    throw new Error('Transfer request is not pending');
  }

  if (decision === 'APPROVED') {
    await prisma.$transaction([
      prisma.allocation.updateMany({
        where: { assetId: transfer.assetId, status: 'ACTIVE' },
        data: { status: 'RETURNED', returnedDate: new Date() },
      }),
      prisma.allocation.create({
        data: { assetId: transfer.assetId, employeeId: transfer.toEmployeeId, status: 'ACTIVE' },
      }),
      prisma.transferRequest.update({
        where: { id },
        data: { status: 'APPROVED', approvedById: req.user.id, resolvedAt: new Date() },
      }),
    ]);
    await notify(transfer.toEmployeeId, 'TRANSFER_APPROVED', `${transfer.asset.name} has been transferred to you`);
  } else {
    await prisma.transferRequest.update({
      where: { id },
      data: { status: 'REJECTED', approvedById: req.user.id, resolvedAt: new Date() },
    });
    await notify(transfer.fromEmployeeId, 'TRANSFER_REJECTED', `Transfer request for ${transfer.asset.name} was rejected`);
  }

  await logActivity(req.user.id, 'TRANSFER_RESOLVED', `Transfer ${id} -> ${decision}`);
  res.json({ message: `Transfer ${decision.toLowerCase()}` });
});

// PATCH /api/allocations/:id/return - mark returned + condition check-in
const returnAsset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { returnCondition } = req.body;

  const allocation = await prisma.allocation.findUnique({ where: { id } });
  if (!allocation || allocation.status !== 'ACTIVE') {
    res.statusCode = 400;
    throw new Error('This allocation is not active');
  }

  const [updated] = await prisma.$transaction([
    prisma.allocation.update({
      where: { id },
      data: { status: 'RETURNED', returnedDate: new Date(), returnCondition },
    }),
    prisma.asset.update({ where: { id: allocation.assetId }, data: { status: 'AVAILABLE' } }),
  ]);

  await logActivity(req.user.id, 'ASSET_RETURNED', `Allocation ${id} marked returned`);
  res.json(updated);
});

module.exports = { listAllocations, allocateAsset, requestTransfer, listTransfers, resolveTransfer, returnAsset };
