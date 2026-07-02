// backend/utils/validation.js
// Simple validation helpers used across the team module.

const mongoose = require('mongoose');

/**
 * Validate that a string is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * Very basic email validation using a regular expression.
 * For stricter validation you can replace this with the `validator` package.
 * @param {string} email
 * @returns {boolean}
 */
const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  const re = /^\S+@\S+\.\S+$/;
  return re.test(email.trim());
};

module.exports = {
  isValidObjectId,
  isValidEmail,
};
