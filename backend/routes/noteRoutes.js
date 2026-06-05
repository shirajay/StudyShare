// Note Routes - defines API endpoints for note operations
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

// Import note controller functions
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  searchNotes,
  downloadNote,
  getRecentNotes,
  getTopDownloadedNotes,
  getDownloadHistory,
  getMyNotes
} = require('../controllers/noteController');

// Import middleware
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ============ NOTE ROUTES ============

// IMPORTANT: Routes with specific paths must come BEFORE routes with :id parameter
// Otherwise Express will treat the specific path as an :id

// @route   GET /api/notes/search
// @desc    Search notes by keyword
// @access  Public
router.get('/search', searchNotes);

// @route   GET /api/notes/recent
// @desc    Get recently uploaded notes
// @access  Public
router.get('/recent', getRecentNotes);

// @route   GET /api/notes/top-downloads
// @desc    Get top downloaded notes
// @access  Public
router.get('/top-downloads', getTopDownloadedNotes);

// @route   GET /api/notes/my-notes
// @desc    Get current user's notes (including unapproved)
// @access  Private
router.get('/my-notes', protect, getMyNotes);

// @route   GET /api/notes/download-history
// @desc    Get download history for logged-in user
// @access  Private
router.get('/download-history', protect, getDownloadHistory);

// @route   GET /api/notes
// @desc    Get all approved notes (with pagination and filters)
// @access  Public
router.get('/', getNotes);

// @route   GET /api/notes/:id
// @desc    Get a single note by ID
// @access  Public
router.get('/:id', getNote);

// @route   POST /api/notes
// @desc    Upload a new note with PDF file
// @access  Private (requires login)
router.post(
  '/',
  protect,
  upload.single('file'), // Multer middleware handles the PDF file upload
  [
    // Validation rules for note creation
    body('title')
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 100 })
      .withMessage('Title cannot exceed 100 characters'),
    body('subject')
      .notEmpty()
      .withMessage('Subject is required'),
    body('category')
      .notEmpty()
      .withMessage('Category is required'),
    body('description')
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters')
  ],
  createNote
);

// @route   PUT /api/notes/:id
// @desc    Update an existing note
// @access  Private (only note owner can update)
router.put(
  '/:id',
  protect,
  [
    // Validation rules for note update
    body('title')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Title cannot exceed 100 characters'),
    body('subject')
      .optional()
      .notEmpty()
      .withMessage('Subject cannot be empty'),
    body('description')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters')
  ],
  updateNote
);

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private (owner or admin can delete)
router.delete('/:id', protect, deleteNote);

// @route   GET /api/notes/:id/download
// @desc    Download a note (records download and increments count)
// @access  Private (requires login)
router.get('/:id/download', protect, downloadNote);

module.exports = router;