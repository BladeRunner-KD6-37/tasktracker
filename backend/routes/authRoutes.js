const express = require('express');
const router = express.Router();

const { signup, login, getMe } = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');

// Register new user
router.post('/signup', signup);
// Login existing user
router.post('/login', login);
// Get current authenticated user
router.get('/me', requireAuth, getMe);

module.exports = router;
