// Admin Routes - defines API endpoints for admin-only operations
const express = require('express');
const router = express.Router();

// Import admin controller functions
const {
  getAllUsers,
  deleteUser,
  getDashboardStats,
  approveNote,
  getPendingNotes,
  getAllNotes
} = require('../controllers/adminController');

// Import auth middleware for protected and role-based routes
const { protect, authorize } = require('../middleware/auth');

// ============ ADMIN ROUTES ============
// All admin routes require authentication AND admin role

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard', protect, authorize('admin'), getDashboardStats);

// @route   GET /api/admin/users
// @desc    Get all registered users
// @access  Private (Admin only)
router.get('/users', protect, authorize('admin'), getAllUsers);

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user by ID
// @access  Private (Admin only)
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

// @route   GET /api/admin/pending-notes
// @desc    Get all pending (unapproved) notes
// @access  Private (Admin only)
router.get('/pending-notes', protect, authorize('admin'), getPendingNotes);

// @route   GET /api/admin/all-notes
// @desc    Get all notes (including unapproved)
// @access  Private (Admin only)
router.get('/all-notes', protect, authorize('admin'), getAllNotes);

// @route   PUT /api/admin/approve-note/:id
// @desc    Approve or unapprove a note
// @access  Private (Admin only)
router.put('/approve-note/:id', protect, authorize('admin'), approveNote);

module.exports = router;