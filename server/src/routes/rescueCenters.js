const express = require('express');

const RescueCenter = require('../models/RescueCenter');
const { toId } = require('../utils/serialize');

const router = express.Router();

router.get('/', async (req, res) => {
  const status = req.query.status;
  const city = req.query.city;
  const type = req.query.type;
  const filter = {
    city: { $exists: true, $ne: '' },
    latitude: { $gte: 23, $lte: 37.5 },
    longitude: { $gte: 60, $lte: 77.5 },
  };
  if (status) filter.status = status;
  if (city) filter.city = new RegExp(`^${String(city).trim()}$`, 'i');
  if (type) filter.type = String(type).trim();

  const items = await RescueCenter.find(filter).sort({ name: 1 });
  res.json({ data: items.map(toId) });
});

module.exports = router;
