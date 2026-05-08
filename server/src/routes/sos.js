const express = require('express');

const SOSRequest = require('../models/SOSRequest');
const User = require('../models/User');
const { authRequired, requireRole } = require('../middleware/auth');
const { toId } = require('../utils/serialize');

const router = express.Router();

const ALLOWED_DANGER_TYPES = new Set([
  'Rescue 1122',
  'Pakistan Police (15)',
  'Fire Brigade (16)',
  'Edhi Foundation (115)',
  'Chhipa Welfare Association (1020)',
  'Motorway Police (130)',
  'Pakistan Railway Police (1333)',
]);

const ALLOWED_CITIES = ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'];

function normalizeCity(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';

  // Exact match first
  const exact = ALLOWED_CITIES.find((c) => c.toLowerCase() === raw.toLowerCase());
  if (exact) return exact;

  // Loose contains match (reverse geocode often returns variants)
  const lower = raw.toLowerCase();
  const contains = ALLOWED_CITIES.find((c) => lower.includes(c.toLowerCase()));
  return contains || '';
}

function haversineKm(aLat, aLng, bLat, bLng) {
  const toRad = (n) => (n * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const aa = s1 * s1 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * s2 * s2;
  return 2 * R * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

router.get('/', authRequired, requireRole('rescue_team', 'admin'), async (req, res) => {
  if (req.user?.role === 'admin') {
    const items = await SOSRequest.find({}).sort({ created_at: -1 });
    return res.json({ data: items.map(toId) });
  }

  const me = await User.findById(req.user.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });

  const myCity = normalizeCity(me.city);
  const myServices = Array.isArray(me.serviceTypes) ? me.serviceTypes : [];

  const onlyAssigned = { assigned_to: req.user.userId };

  if (!myCity) {
    // If rescue team has no city configured, show only assigned requests.
    const items = await SOSRequest.find({ $or: [onlyAssigned] }).sort({ created_at: -1 });
    return res.json({ data: items.map(toId) });
  }

  const cityClause = {
    status: { $in: ['pending', 'in_progress'] },
    city: myCity,
  };

  // Consider unassigned if field is missing OR explicitly null.
  const unassignedClause = {
    $or: [{ assigned_to: { $exists: false } }, { assigned_to: null }],
  };

  const serviceClause = myServices.length
    ? { danger_type: { $in: myServices } }
    : {};

  const filter = {
    $or: [
      onlyAssigned,
      {
        ...unassignedClause,
        ...cityClause,
        ...serviceClause,
      },
    ],
  };

  const items = await SOSRequest.find(filter).sort({ created_at: -1 });
  return res.json({ data: items.map(toId) });
});

// Victim: list my SOS requests
router.get('/me', authRequired, async (req, res) => {
  const items = await SOSRequest.find({ user_id: req.user.userId }).sort({ created_at: -1 });
  return res.json({ data: items.map(toId) });
});

// Owner / assigned rescue / admin: get one SOS
router.get('/:id', authRequired, async (req, res) => {
  const sos = await SOSRequest.findById(req.params.id);
  if (!sos) return res.status(404).json({ message: 'Not found' });
  const isAdmin = req.user?.role === 'admin';
  const isOwner = String(sos.user_id) === String(req.user.userId);
  const isAssignedRescue = sos.assigned_to && String(sos.assigned_to) === String(req.user.userId);
  if (!isAdmin && !isOwner && !isAssignedRescue) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  return res.json({ data: toId(sos) });
});

router.post('/', authRequired, async (req, res) => {
  const body = req.body || {};
  if (!body.danger_type) return res.status(400).json({ message: 'danger_type is required' });
  if (!ALLOWED_DANGER_TYPES.has(String(body.danger_type))) {
    return res.status(400).json({ message: 'danger_type is invalid' });
  }
  if (typeof body.latitude !== 'number' || typeof body.longitude !== 'number') {
    return res.status(400).json({ message: 'latitude and longitude are required' });
  }

  const normalizedCity = normalizeCity(body.city);

  let assignedTo = undefined;
  if (normalizedCity) {
    const candidates = await User.find({
      role: 'rescue_team',
      city: new RegExp(`^${normalizedCity}$`, 'i'),
      serviceTypes: String(body.danger_type),
      baseLatitude: { $type: 'number' },
      baseLongitude: { $type: 'number' },
    }).select({ _id: 1, baseLatitude: 1, baseLongitude: 1 });

    let best = null;
    for (const c of candidates) {
      const d = haversineKm(body.latitude, body.longitude, c.baseLatitude, c.baseLongitude);
      if (!best || d < best.d) best = { id: c._id, d };
    }
    if (best) assignedTo = best.id;
  }

  const created = await SOSRequest.create({
    user_id: req.user.userId,
    danger_type: body.danger_type,
    description: body.description,
    city: normalizedCity || undefined,
    latitude: body.latitude,
    longitude: body.longitude,
    address: body.address,
    phone_number: body.phone_number || '',
    priority: body.priority || 'high',
    status: 'pending',
    assigned_to: assignedTo,
  });

  res.status(201).json({ data: toId(created) });
});

router.patch('/:id/status', authRequired, requireRole('rescue_team', 'admin'), async (req, res) => {
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ message: 'status is required' });

  const updated = await SOSRequest.findByIdAndUpdate(
    req.params.id,
    { status, assigned_to: req.user.userId },
    { new: true }
  );

  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json({ data: toId(updated) });
});

module.exports = router;
