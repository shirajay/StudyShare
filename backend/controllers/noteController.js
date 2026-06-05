// Note Controller - handles all note-related operations
const { validationResult } = require('express-validator');
const Note = require('../models/Note');
const Download = require('../models/Download');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get current user's notes (including unapproved)
// @route   GET /api/notes/my-notes
// @access  Private (user can see their own notes regardless of approval status)
exports.getMyNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ uploadedBy: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approved notes (with pagination, filter by subject)
// @route   GET /api/notes
// @access  Public (anyone can view approved notes)
exports.getNotes = async (req, res, next) => {
  try {
    // Pagination setup - default page 1, limit 10
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    // Build the filter query
    let query = { approved: true }; // Only show approved notes to public

    // Filter by subject if provided
    if (req.query.subject) {
      query.subject = req.query.subject;
    }

    // Filter by category if provided
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Get total count for pagination info
    const total = await Note.countDocuments(query);

    // Fetch notes with pagination and populate uploader info
    const notes = await Note.find(query)
      .populate('uploadedBy', 'name email') // Show who uploaded the note
      .sort({ createdAt: -1 }) // Sort by newest first
      .skip(startIndex)
      .limit(limit);

    // Pagination result object
    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalNotes: total,
      hasNext: startIndex + limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: notes.length,
      pagination,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
// @access  Public
exports.getNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id)
      .populate('uploadedBy', 'name email');

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    res.status(200).json({
      success: true,
      data: note
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload a new note (PDF file)
// @route   POST /api/notes
// @access  Private (requires login)
exports.createNote = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { title, subject, category, description } = req.body;

    // Check if file was uploaded
    if (!req.file) {
      return next(new ErrorResponse('Please upload a PDF file', 400));
    }

    // Create the note with file URL from multer upload
    const note = await Note.create({
      title,
      subject,
      category,
      description,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: req.user.id // Set from auth middleware
    });

    res.status(201).json({
      success: true,
      message: 'Note uploaded successfully. Waiting for admin approval.',
      data: note
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing note (only by the uploader)
// @route   PUT /api/notes/:id
// @access  Private (only the note owner can update)
exports.updateNote = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Find the note by ID
    let note = await Note.findById(req.params.id);

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    // Check if the logged-in user is the owner of this note
    if (note.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('You can only edit your own notes', 403));
    }

    // Update the note fields
    const { title, subject, category, description } = req.body;

    note = await Note.findByIdAndUpdate(
      req.params.id,
      { title, subject, category, description },
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: note
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note (owner or admin can delete)
// @route   DELETE /api/notes/:id
// @access  Private
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    // Check if the user is the note owner or an admin
    if (note.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('You can only delete your own notes', 403));
    }

    // Remove the note from database
    await Note.deleteOne({ _id: req.params.id });

    // Also remove related download records
    await Download.deleteMany({ noteId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search notes by title or subject
// @route   GET /api/notes/search
// @access  Public
exports.searchNotes = async (req, res, next) => {
  try {
    const { q } = req.query; // Search query keyword

    if (!q) {
      return next(new ErrorResponse('Please provide a search query', 400));
    }

    // Pagination setup
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    // Search in title and subject fields using regex (case-insensitive)
    const searchQuery = {
      approved: true,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { subject: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ]
    };

    const total = await Note.countDocuments(searchQuery);

    const notes = await Note.find(searchQuery)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalNotes: total,
      hasNext: startIndex + limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: notes.length,
      pagination,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download a note (increments download count and records download)
// @route   GET /api/notes/:id/download
// @access  Private (requires login)
exports.downloadNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    // Check if note is approved
    if (!note.approved) {
      return next(new ErrorResponse('This note is not yet approved', 403));
    }

    // Increment the download count
    note.downloadCount += 1;
    await note.save();

    // Record the download in Download collection
    await Download.create({
      userId: req.user.id,
      noteId: note._id
    });

    res.status(200).json({
      success: true,
      message: 'Download recorded successfully',
      fileUrl: note.fileUrl,
      downloadCount: note.downloadCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recently uploaded approved notes
// @route   GET /api/notes/recent
// @access  Public
exports.getRecentNotes = async (req, res, next) => {
  try {
    // Get the 5 most recently uploaded approved notes
    const notes = await Note.find({ approved: true })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top downloaded notes
// @route   GET /api/notes/top-downloads
// @access  Public
exports.getTopDownloadedNotes = async (req, res, next) => {
  try {
    // Get the 5 most downloaded approved notes
    const notes = await Note.find({ approved: true })
      .populate('uploadedBy', 'name email')
      .sort({ downloadCount: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get download history for logged-in user
// @route   GET /api/notes/download-history
// @access  Private
exports.getDownloadHistory = async (req, res, next) => {
  try {
    // Find all downloads by this user, populate note details
    const downloads = await Download.find({ userId: req.user.id })
      .populate({
        path: 'noteId',
        select: 'title subject category fileUrl downloadCount'
      })
      .sort({ downloadedAt: -1 });

    res.status(200).json({
      success: true,
      count: downloads.length,
      data: downloads
    });
  } catch (error) {
    next(error);
  }
};