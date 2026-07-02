// backend/middleware/requireTeamMember.js
const mongoose = require('mongoose');
const Team = require('../models/Team');
const TeamMembership = require('../models/TeamMembership');

/**
 * Middleware to verify that the authenticated user is an accepted member of the team.
 * Attaches `req.team` and `req.membership` for downstream handlers.
 */
module.exports = async (req, res, next) => {
  const userId = req.user && req.user.userId;
  const { teamId } = req.params;

  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthenticated' });
  }

  // Validate teamId format
  if (!mongoose.Types.ObjectId.isValid(teamId)) {
    return res.status(400).json({ success: false, message: 'Invalid team ID' });
  }

  try {
    // Find team that is not deleted
    const team = await Team.findOne({ _id: teamId, isDeleted: false });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    // Find membership with accepted status
    const membership = await TeamMembership.findOne({
      team: teamId,
      user: userId,
      status: 'accepted',
    });

    if (!membership) {
      return res.status(403).json({ success: false, message: 'Access forbidden: not an accepted team member' });
    }

    // Attach to request for downstream use
    req.team = team;
    req.membership = membership;
    next();
  } catch (err) {
    console.error('requireTeamMember middleware error:', err);
    return res.status(500).json({ success: false, message: 'Server error', details: err.message });
  }
};
