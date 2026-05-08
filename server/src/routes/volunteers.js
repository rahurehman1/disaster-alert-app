const express = require('express');

const Volunteer = require('../models/Volunteer');
const { authRequired } = require('../middleware/auth');
const { toId } = require('../utils/serialize');

const router = express.Router();

router.get('/', authRequired, async (_req, res) => {
  const items = await Volunteer.find({}).sort({ created_at: -1 });
  res.json({ data: items.map(toId) });
});

router.post('/', authRequired, async (req, res) => {
  const body = req.body || {};
  const upserted = await Volunteer.findOneAndUpdate(
    { user_id: req.user.userId },
    {
      user_id: req.user.userId,
      skills: Array.isArray(body.skills) ? body.skills : [],
      availability: typeof body.availability === 'boolean' ? body.availability : true,
      verified: false,
    },
    { upsert: true, new: true }
  );
  res.status(201).json({ data: toId(upserted) });
});

module.exports = router;
