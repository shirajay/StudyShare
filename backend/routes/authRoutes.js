// Auth Routes - defines API endpoints for authentication
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

// Import auth controller functions
const { register, login, getProfile } = require('../controllers/authController');

// Import auth middleware for protected routes
const { protect } = require('../middleware/auth');

// ============ AUTH ROUTES ============

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    // Validation rules for registration
    body('name')
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ max: 50 })
      .withMessage('Name cannot exceed 50 characters'),
    body('email')
      .isEmail()
      .withMessage('Please enter a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters')
  ],
  register
);

// @route   POST /api/auth/login
// @desc    Login user and get token
// @access  Public
router.post(
  '/login',
  [
    // Validation rules for login
    body('email')
      .isEmail()
      .withMessage('Please enter a valid email'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  login
);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private (requires authentication)
router.get('/profile', protect, getProfile);

module.exports = router;