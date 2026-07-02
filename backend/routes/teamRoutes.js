// backend/routes/teamRoutes.js
const router = require('express').Router();
const { requireAuth } = require('../middleware/requireAuth');
const { requireTeamMember } = require('../middleware/requireTeamMember');
const { requireTeamAdmin } = require('../middleware/requireTeamAdmin');
const teamController = require('../controllers/teamController');

// Create a new team (authenticated)
router.post('/', requireAuth, teamController.createTeam);

// List teams for authenticated user
router.get('/', requireAuth, teamController.listUserTeams);

// Get specific team details (must be a member)
router.get('/:teamId', requireAuth, requireTeamMember, teamController.getTeamDetails);

module.exports = router;
