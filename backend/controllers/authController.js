// backend/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to create error objects compatible with errorHandler
const createError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// @desc    Register a new user
// @route   POST /api/auth/signup
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // Basic validation
    if (!name || !email || !password) {
      return next(createError(400, 'Name, email and password are required'));
    }
    if (password.length < 8) {
      return next(createError(400, 'Password must be at least 8 characters'));
    }
    // Check duplicate email
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return next(createError(400, 'Email already in use'));
    }
    // Hash password
    const hashed = await bcrypt.hash(password, 10);
    // Create user
    await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password: hashed });
    res.status(201).json({ success: true, message: 'User created successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user and return JWT
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(createError(400, 'Email and password are required'));
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return next(createError(401, 'Invalid credentials'));
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return next(createError(401, 'Invalid credentials'));
    }
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
    // Return sanitized user (toJSON hides password)
    res.json({ success: true, token, user: { _id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current authenticated user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return next(createError(404, 'User not found'));
    }
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
