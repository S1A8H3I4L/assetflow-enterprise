const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { assets: true } } },
    orderBy: { name: 'asc' },
  });
  res.json(categories);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, warrantyPeriodMonths } = req.body;
  const category = await prisma.category.create({
    data: { name, description, warrantyPeriodMonths: warrantyPeriodMonths ? Number(warrantyPeriodMonths) : null },
  });
  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, warrantyPeriodMonths } = req.body;
  const category = await prisma.category.update({
    where: { id },
    data: { name, description, warrantyPeriodMonths: warrantyPeriodMonths ? Number(warrantyPeriodMonths) : null },
  });
  res.json(category);
});

module.exports = { listCategories, createCategory, updateCategory };
