const express = require('express');

const { authRequired, requireRole } = require('../middleware/auth');
const DisasterAlert = require('../models/DisasterAlert');
const SOSRequest = require('../models/SOSRequest');
const User = require('../models/User');
const Volunteer = require('../models/Volunteer');

const router = express.Router();

router.get('/', authRequired, requireRole('admin'), async (_req, res) => {
  const [
    totalAlerts,
    activeAlerts,
    totalSOS,
    pendingSOS,
    rescuedSOS,
    totalUsers,
    rescueTeams,
    volunteers,
  ] = await Promise.all([
    DisasterAlert.countDocuments({}),
    DisasterAlert.countDocuments({ status: 'active' }),
    SOSRequest.countDocuments({}),
    SOSRequest.countDocuments({ status: 'pending' }),
    SOSRequest.countDocuments({ status: 'rescued' }),
    User.countDocuments({}),
    User.countDocuments({ role: 'rescue_team' }),
    Volunteer.countDocuments({}),
  ]);

  res.json({
    stats: {
      totalAlerts,
      activeAlerts,
      totalSOS,
      pendingSOS,
      rescuedSOS,
      totalUsers,
      rescueTeams,
      volunteers,
    },
  });
});

module.exports = router;
