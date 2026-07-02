// backend/controllers/teamController.js
const mongoose = require('mongoose');
const Team = require('../models/Team');
const TeamMembership = require('../models/TeamMembership');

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
