const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/notify');

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sanitize(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

// POST /api/auth/signup
// Always creates a plain EMPLOYEE account. Roles are elevated only by an
// Admin from the Employee Directory (Organization Setup screen).
const signup = asyncHandler(async (req, res) => {
  const { name, email, password, departmentId } = req.body;

  if (!name || !email || !password) {
    res.statusCode = 400;
    throw new Error('Name, email and password are required');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.statusCode = 409;
    throw new Error('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'EMPLOYEE',
      departmentId: departmentId || null,
    },
  });

  await logActivity(user.id, 'SIGNUP', `${user.name} created an employee account`);

  const token = signToken(user);
  res.status(201).json({ token, user: sanitize(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.status !== 'ACTIVE') {
    res.statusCode = 401;
    throw new Error('Invalid credentials or inactive account');
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    res.statusCode = 401;
    throw new Error('Invalid credentials');
  }

  const token = signToken(user);
  await logActivity(user.id, 'LOGIN', `${user.name} logged in`);
  res.json({ token, user: sanitize(user) });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitize(req.user) });
});

module.exports = { signup, login, me };
