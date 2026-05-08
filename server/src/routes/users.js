const express = require('express');

const User = require('../models/User');
const { authRequired, requireRole } = require('../middleware/auth');
const { stripSensitiveUser } = require('../utils/serialize');

const router = express.Router();

router.get('/teams', authRequired, requireRole('admin'), async (_req, res) => {
  const teams = await User.find({ role: 'rescue_team' }).sort({ fullName: 1 });
  res.json({ data: teams.map(stripSensitiveUser) });
});

module.exports = router;
