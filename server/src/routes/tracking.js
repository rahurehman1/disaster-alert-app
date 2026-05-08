const express = require('express');

const SOSRequest = require('../models/SOSRequest');
const RescueLocation = require('../models/RescueLocation');
const VictimLocation = require('../models/VictimLocation');
const User = require('../models/User');
const { authRequired, requireRole } = require('../middleware/auth');
const { toId, stripSensitiveUser } = require('../utils/serialize');

const router = express.Router();

// Rescue team shares their current live location (polling).
router.patch('/me/location', authRequired, requireRole('rescue_team', 'admin'), async (req, res) => {
  const body = req.body || {};
  if (typeof body.latitude !== 'number' || typeof body.longitude !== 'number') {
    return res.status(400).json({ message: 'latitude and longitude are required' });
  }

  const update = {
    user_id: req.user.userId,
    latitude: body.latitude,
    longitude: body.longitude,
    accuracy: typeof body.accuracy === 'number' ? body.accuracy : undefined,
    heading: typeof body.heading === 'number' ? body.heading : undefined,
    speed: typeof body.speed === 'number' ? body.speed : undefined,
    updated_at: new Date(),
  };

  const saved = await RescueLocation.findOneAndUpdate({ user_id: req.user.userId }, update, {
    upsert: true,
    new: true,
  });

  return res.json({ data: toId(saved) });
});

// Victim shares their current live location for a specific SOS request.
// Allowed: SOS owner or admin.
router.patch('/sos/:sosId/victim-location', authRequired, async (req, res) => {
  const body = req.body || {};
  if (typeof body.latitude !== 'number' || typeof body.longitude !== 'number') {
    return res.status(400).json({ message: 'latitude and longitude are required' });
  }

  const sos = await SOSRequest.findById(req.params.sosId);
  if (!sos) return res.status(404).json({ message: 'Not found' });

  const isAdmin = req.user?.role === 'admin';
  const isOwner = String(sos.user_id) === String(req.user.userId);
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const update = {
    sos_request_id: req.params.sosId,
    user_id: sos.user_id,
    latitude: body.latitude,
    longitude: body.longitude,
    accuracy: typeof body.accuracy === 'number' ? body.accuracy : undefined,
    heading: typeof body.heading === 'number' ? body.heading : undefined,
    speed: typeof body.speed === 'number' ? body.speed : undefined,
    updated_at: new Date(),
  };

  const saved = await VictimLocation.findOneAndUpdate({ sos_request_id: req.params.sosId }, update, {
    upsert: true,
    new: true,
  });

  return res.json({ data: toId(saved) });
});

// Get rescue live location for a specific SOS request.
// Allowed: SOS owner, assigned rescue team, or admin.
router.get('/sos/:sosId', authRequired, async (req, res) => {
  const sos = await SOSRequest.findById(req.params.sosId);
  if (!sos) return res.status(404).json({ message: 'Not found' });

  const isAdmin = req.user?.role === 'admin';
  const isOwner = String(sos.user_id) === String(req.user.userId);
  const isAssignedRescue = sos.assigned_to && String(sos.assigned_to) === String(req.user.userId);

  if (!isAdmin && !isOwner && !isAssignedRescue) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const victimLoc = await VictimLocation.findOne({ sos_request_id: req.params.sosId });
  const victimUser = await User.findById(sos.user_id);

  if (!sos.assigned_to) {
    return res.json({
      data: {
        sos: toId(sos),
        victim_user: victimUser ? stripSensitiveUser(victimUser) : null,
        victim_location: victimLoc ? toId(victimLoc) : null,
        rescue_location: null,
        rescue_user: null,
      },
    });
  }

  const loc = await RescueLocation.findOne({ user_id: sos.assigned_to });
  const rescueUser = await User.findById(sos.assigned_to);
  return res.json({
    data: {
      sos: toId(sos),
      victim_user: victimUser ? stripSensitiveUser(victimUser) : null,
      victim_location: victimLoc ? toId(victimLoc) : null,
      rescue_location: loc ? toId(loc) : null,
      rescue_user: rescueUser ? stripSensitiveUser(rescueUser) : null,
    },
  });
});

module.exports = router;
