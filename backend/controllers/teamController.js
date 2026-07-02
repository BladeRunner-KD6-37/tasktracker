// backend/controllers/teamController.js
const mongoose = require('mongoose');
const Team = require('../models/Team');
const TeamMembership = require('../models/TeamMembership');
const TeamTask = require('../models/TeamTask');

// Helper to send consistent JSON responses
const sendSuccess = (res, data, status = 200) => {
  return res.status(status).json({ success: true, ...data });
};

const sendError = (res, message, status = 500, details) => {
  const payload = { success: false, message };
  if (details) payload.details = details;
  return res.status(status).json(payload);
};

// POST /api/teams - create a new team and admin membership
exports.createTeam = async (req, res) => {
  const { name, description } = req.body;
  const creatorId = req.user.userId;

  // Basic validation
  if (!name || typeof name !== 'string' || !name.trim()) {
    return sendError(res, 'Team name is required', 400);
  }
  const trimmedName = name.trim();
  if (trimmedName.length > 100) {
    return sendError(res, 'Team name must be at most 100 characters', 400);
  }
  if (description && typeof description !== 'string') {
    return sendError(res, 'Description must be a string', 400);
  }
  const trimmedDescription = description ? description.trim() : undefined;
  if (trimmedDescription && trimmedDescription.length > 500) {
    return sendError(res, 'Description must be at most 500 characters', 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const team = await Team.create([
      {
        name: trimmedName,
        description: trimmedDescription,
        createdBy: creatorId,
      },
    ], { session });
    // team is an array because create with array returns docs array
    const createdTeam = team[0];

    await TeamMembership.create([
      {
        team: createdTeam._id,
        user: creatorId,
        role: 'admin',
        status: 'accepted',
        invitedBy: creatorId,
        joinedAt: new Date(),
      },
    ], { session });

    await session.commitTransaction();
    session.endSession();

    // Return team data (exclude internal fields via toJSON)
    return sendSuccess(res, { team: createdTeam });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    // Duplicate key error from unique index on membership can surface here
    if (err.code === 11000) {
      return sendError(res, 'Duplicate membership detected', 409);
    }
    return sendError(res, 'Failed to create team', 500, err.message);
  }
};

// GET /api/teams - list teams for authenticated user
exports.listUserTeams = async (req, res) => {
  const userId = req.user.userId;
  try {
    const memberships = await TeamMembership.find({
      user: userId,
      status: 'accepted',
    })
      .populate({
        path: 'team',
        match: { isDeleted: false },
        select: '_id name description createdAt',
      })
      .exec();

    // Filter out null teams (deleted)
    const teams = memberships
      .filter((m) => m.team)
      .map((m) => m.team);

    return sendSuccess(res, { teams });
  } catch (err) {
    return sendError(res, 'Failed to fetch teams', 500, err.message);
  }
};

// GET /api/teams/:teamId - team details (team loaded by middleware)
exports.getTeamDetails = async (req, res) => {
  // req.team is already a Mongoose document via middleware
  const team = req.team;
  // Return selected fields only
  const result = {
    _id: team._id,
    name: team.name,
    description: team.description,
    createdBy: team.createdBy,
    createdAt: team.createdAt,
  };
  return sendSuccess(res, { team: result });
};

// Helper to count accepted admins in a team
const countAcceptedAdmins = async (teamId) => {
  return await TeamMembership.countDocuments({
    team: teamId,
    role: 'admin',
    status: 'accepted',
  });
};

/**
 * DELETE /api/teams/:teamId/members/:userId
 * Admin removes a member from the team and unassigns their tasks.
 */
exports.removeMember = async (req, res) => {
  const { teamId, userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(teamId)) {
    return sendError(res, 'Invalid team ID', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return sendError(res, 'Invalid user ID', 400);
  }
  try {
    const membership = await TeamMembership.findOne({
      team: teamId,
      user: userId,
      status: 'accepted',
    });
    if (!membership) {
      return sendError(res, 'Membership not found', 404);
    }
    if (membership.role === 'admin') {
      const adminCount = await countAcceptedAdmins(teamId);
      if (adminCount <= 1) {
        return sendError(res, 'A team must always have at least one admin.', 409);
      }
    }
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      await TeamMembership.deleteOne({ _id: membership._id }, { session });
      await TeamTask.updateMany(
        { team: teamId, assignedTo: userId },
        { $set: { assignedTo: null } },
        { session }
      );
      await session.commitTransaction();
      session.endSession();
      return sendSuccess(res, { message: 'Member removed successfully' });
    } catch (txErr) {
      await session.abortTransaction();
      session.endSession();
      return sendError(res, 'Failed to remove member', 500, txErr.message);
    }
  } catch (err) {
    return sendError(res, 'Server error', 500, err.message);
  }
};

/**
 * PATCH /api/teams/:teamId/members/:userId
 * Admin changes a member's role.
 */
exports.changeMemberRole = async (req, res) => {
  const { teamId, userId } = req.params;
  const { role } = req.body;
  if (!['admin', 'member'].includes(role)) {
    return sendError(res, 'Invalid role', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(teamId)) {
    return sendError(res, 'Invalid team ID', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return sendError(res, 'Invalid user ID', 400);
  }
  try {
    const membership = await TeamMembership.findOne({
      team: teamId,
      user: userId,
      status: 'accepted',
    });
    if (!membership) {
      return sendError(res, 'Membership not found', 404);
    }
    if (membership.role === role) {
      return sendSuccess(res, { membership });
    }
    if (membership.role === 'admin' && role === 'member') {
      const adminCount = await countAcceptedAdmins(teamId);
      if (adminCount <= 1) {
        return sendError(res, 'A team must always have at least one admin.', 409);
      }
    }
    membership.role = role;
    await membership.save();
    return sendSuccess(res, { membership });
  } catch (err) {
    return sendError(res, 'Server error', 500, err.message);
  }
};

/**
 * DELETE /api/teams/:teamId
 * Soft delete a team by setting isDeleted = true.
 */
exports.softDeleteTeam = async (req, res) => {
  const { teamId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(teamId)) {
    return sendError(res, 'Invalid team ID', 400);
  }
  try {
    const team = await Team.findOne({ _id: teamId, isDeleted: false });
    if (!team) {
      return sendError(res, 'Team not found', 404);
    }
    team.isDeleted = true;
    await team.save();
    return sendSuccess(res, { message: 'Team deleted successfully' });
  } catch (err) {
    return sendError(res, 'Server error', 500, err.message);
  }
};
