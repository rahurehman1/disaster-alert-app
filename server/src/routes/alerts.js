const express = require('express');

const DisasterAlert = require('../models/DisasterAlert');
const { authRequired, requireRole } = require('../middleware/auth');
const { toId } = require('../utils/serialize');

const router = express.Router();

const ALLOWED_CITIES = ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'];

function normalizeCity(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  const found = ALLOWED_CITIES.find((c) => c.toLowerCase() === raw.toLowerCase());
  return found || null;
}

router.get('/', async (req, res) => {
  const status = req.query.status;
  const city = req.query.city;
  const filter = {
    city: { $in: ALLOWED_CITIES },
  };
  if (status) filter.status = status;
  if (city) {
    const normalized = normalizeCity(city);
    if (!normalized) return res.json({ data: [] });
    filter.city = normalized;
  }

  const items = await DisasterAlert.find(filter).sort({ created_at: -1 });
  res.json({ data: items.map(toId) });
});

router.post('/', authRequired, requireRole('admin', 'rescue_team'), async (req, res) => {
  const body = req.body || {};
  const normalizedCity = normalizeCity(body.city);
  if (!normalizedCity) return res.status(400).json({ message: 'Invalid city' });
  const created = await DisasterAlert.create({
    title: body.title,
    description: body.description,
    city: normalizedCity,
    category: body.category,
    severity: body.severity,
    latitude: body.latitude,
    longitude: body.longitude,
    radius_km: body.radius_km,
    status: body.status || 'active',
    created_by: req.user.userId,
  });
  res.status(201).json({ data: toId(created) });
});

router.patch('/:id', authRequired, requireRole('admin', 'rescue_team'), async (req, res) => {
  const updated = await DisasterAlert.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json({ data: toId(updated) });
});

router.delete('/:id', authRequired, requireRole('admin', 'rescue_team'), async (req, res) => {
  const deleted = await DisasterAlert.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
});

module.exports = router;
