const express = require('express');

const ChatMessage = require('../models/ChatMessage');
const SOSRequest = require('../models/SOSRequest');
const { authRequired } = require('../middleware/auth');
const { toId, stripSensitiveUser } = require('../utils/serialize');
const User = require('../models/User');

const router = express.Router();

async function requireSosAccess(req, res, next) {
  const sos = await SOSRequest.findById(req.params.sosId);
  if (!sos) return res.status(404).json({ message: 'Not found' });

  const isAdmin = req.user?.role === 'admin';
  const isOwner = String(sos.user_id) === String(req.user.userId);
  const isAssignedRescue = sos.assigned_to && String(sos.assigned_to) === String(req.user.userId);

  if (!isAdmin && !isOwner && !isAssignedRescue) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  req.sos = sos;
  return next();
}

router.get('/sos/:sosId', authRequired, requireSosAccess, async (req, res) => {
  const items = await ChatMessage.find({ sos_request_id: req.params.sosId }).sort({ created_at: 1 });

  let rescueUser = null;
  if (req.sos?.assigned_to) {
    const u = await User.findById(req.sos.assigned_to);
    rescueUser = u ? stripSensitiveUser(u) : null;
  }

  res.json({
    data: {
      sos: toId(req.sos),
      rescue_user: rescueUser,
      messages: items.map(toId),
    },
  });
});

router.post('/sos/:sosId', authRequired, requireSosAccess, async (req, res) => {
  const body = req.body || {};
  const message = String(body.message || '').trim();
  if (!message) return res.status(400).json({ message: 'message is required' });

  const created = await ChatMessage.create({
    sos_request_id: req.params.sosId,
    sender_id: req.user.userId,
    message,
  });

  res.status(201).json({ data: toId(created) });
});

module.exports = router;
