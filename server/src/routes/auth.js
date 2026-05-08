const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { authRequired } = require('../middleware/auth');
const { stripSensitiveUser } = require('../utils/serialize');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { userId: String(user._id), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
}

const ALLOWED_CITIES = ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'];

function normalizeCity(input) {
  const raw = String(input || '').trim();
  if (!raw) return undefined;
  const exact = ALLOWED_CITIES.find((c) => c.toLowerCase() === raw.toLowerCase());
  if (exact) return exact;
  const lower = raw.toLowerCase();
  const contains = ALLOWED_CITIES.find((c) => lower.includes(c.toLowerCase()));
  return contains;
}

router.post('/signup', async (req, res) => {
  const {
    email,
    password,
    full_name,
    phone_number,
    role,
    city,
    headquarters,
    base_latitude,
    base_longitude,
    service_types,
  } = req.body || {};
  if (!email || !password || !full_name) {
    return res.status(400).json({ message: 'email, password, full_name are required' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) return res.status(409).json({ message: 'Email already exists' });

  const passwordHash = await bcrypt.hash(String(password), 10);

  const nextRole = role && ['public_user', 'rescue_team', 'admin'].includes(role) ? role : 'public_user';

  const allowedServiceTypes = new Set([
    'Rescue 1122',
    'Pakistan Police (15)',
    'Fire Brigade (16)',
    'Edhi Foundation (115)',
    'Chhipa Welfare Association (1020)',
    'Motorway Police (130)',
    'Pakistan Railway Police (1333)',
  ]);

  let serviceTypes = [];
  if (Array.isArray(service_types)) {
    serviceTypes = service_types.map(String).filter((x) => allowedServiceTypes.has(x));
  }

  const baseLatitude = typeof base_latitude === 'number' ? base_latitude : undefined;
  const baseLongitude = typeof base_longitude === 'number' ? base_longitude : undefined;

  const normalizedCity = nextRole === 'rescue_team' ? normalizeCity(city) : undefined;

  const user = await User.create({
    email: String(email).toLowerCase(),
    passwordHash,
    fullName: String(full_name),
    phoneNumber: phone_number ? String(phone_number) : undefined,
    role: nextRole,
    city: normalizedCity,
    headquarters: headquarters ? String(headquarters) : undefined,
    baseLatitude,
    baseLongitude,
    serviceTypes: nextRole === 'rescue_team' ? serviceTypes : [],
  });

  const token = signToken(user);
  return res.status(201).json({ token, user: stripSensitiveUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'email and password are required' });

  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(String(password), user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user);
  return res.json({ token, user: stripSensitiveUser(user) });
});

router.get('/me', authRequired, async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  return res.json({ user: stripSensitiveUser(user) });
});

module.exports = router;
