// backend/middleware/requireTeamAdmin.js
// Middleware that ensures the requester is an authenticated admin of the specified team.

const mongoose = require('mongoose');
const Team = require('../models/Team');
const TeamMembership = require('../models/TeamMembership');

/**
 * Checks authentication (expects req.user from requireAuth), validates the team ID,
 * and confirms the user has an accepted membership with role 'admin'.
 * Attaches req.team and req.membership for downstream handlers.
 */
module.exports = async (req, res, next) => {
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ success: false, message: 'Unauthenticated' });
  }
  const { teamId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(teamId)) {
    return res.status(400).json({ success: false, message: 'Invalid team ID' });
  }
  try {
    const team = await Team.findOne({ _id: teamId, isDeleted: false });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    const membership = await TeamMembership.findOne({
      team: teamId,
      user: req.user.userId,
      status: 'accepted',
    });
    if (!membership) {
      return res.status(403).json({ success: false, message: 'Access forbidden: not a team member' });
    }
    if (membership.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access forbidden: admin role required' });
    }
    req.team = team;
    req.membership = membership;
    next();
  } catch (err) {
    console.error('requireTeamAdmin middleware error:', err);
    return res.status(500).json({ success: false, message: 'Server error', details: err.message });
  }
};
