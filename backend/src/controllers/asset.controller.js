const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const generateAssetTag = require('../utils/generateAssetTag');
const { logActivity } = require('../utils/notify');

// GET /api/assets?search=&category=&status=&department=&location=
const listAssets = asyncHandler(async (req, res) => {
  const { search, category, status, location } = req.query;

  const where = {
    AND: [
      search
        ? {
            OR: [
              { tag: { contains: search, mode: 'insensitive' } },
              { name: { contains: search, mode: 'insensitive' } },
              { serialNumber: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
      category ? { categoryId: category } : {},
      status ? { status } : {},
      location ? { location: { contains: location, mode: 'insensitive' } } : {},
    ],
  };

  const assets = await prisma.asset.findMany({
    where,
    include: {
      category: true,
      allocations: {
        where: { status: 'ACTIVE' },
        include: { employee: { select: { id: true, name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(assets);
});

// GET /api/assets/:id - full detail incl. allocation + maintenance history
const getAsset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      category: true,
      allocations: { include: { employee: true }, orderBy: { allocatedDate: 'desc' } },
      maintenanceRequests: { orderBy: { createdAt: 'desc' } },
      transferRequests: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!asset) {
    res.statusCode = 404;
    throw new Error('Asset not found');
  }
  res.json(asset);
});

// POST /api/assets - register a new asset (Asset Manager / Admin)
const createAsset = asyncHandler(async (req, res) => {
  const {
    name, categoryId, serialNumber, acquisitionDate, acquisitionCost,
    condition, location, photoUrl, isBookable,
  } = req.body;

  if (!name || !categoryId) {
    res.statusCode = 400;
    throw new Error('Name and category are required');
  }

  const tag = await generateAssetTag();

  const asset = await prisma.asset.create({
    data: {
      tag,
      name,
      categoryId,
      serialNumber,
      acquisitionDate: acquisitionDate ? new Date(acquisitionDate) : null,
      acquisitionCost: acquisitionCost ? Number(acquisitionCost) : null,
      condition: condition || 'Good',
      location,
      photoUrl,
      isBookable: Boolean(isBookable),
      status: 'AVAILABLE',
    },
  });

  await logActivity(req.user.id, 'ASSET_REGISTERED', `${req.user.name} registered ${asset.tag} - ${asset.name}`);
  res.status(201).json(asset);
});

// PATCH /api/assets/:id - edit asset details
const updateAsset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, categoryId, serialNumber, condition, location, photoUrl, isBookable, status } = req.body;

  const asset = await prisma.asset.update({
    where: { id },
    data: { name, categoryId, serialNumber, condition, location, photoUrl, isBookable, status },
  });
  res.json(asset);
});

module.exports = { listAssets, getAsset, createAsset, updateAsset };
