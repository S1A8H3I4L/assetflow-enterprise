const prisma = require('../config/db');

// Generates a sequential, human-readable asset tag like AF-0001, AF-0002...
async function generateAssetTag() {
  const count = await prisma.asset.count();
  const next = count + 1;
  return `AF-${String(next).padStart(4, '0')}`;
}

module.exports = generateAssetTag;
