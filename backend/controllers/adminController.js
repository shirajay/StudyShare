// Admin Controller - handles admin-only operations
const User = require('../models/User');
const Note = require('../models/Note');
const Download = require('../models/Download');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    // Pagination setup
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    const total = await User.countDocuments();

    // Fetch all users (password is excluded by default due to select: false)
    const users = await User.find()
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total,
      hasNext: startIndex + limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: users.length,
      pagination,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user by ID
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return next(new ErrorResponse('You cannot delete your own account', 400));
    }

    // Delete all notes uploaded by this user
    await Note.deleteMany({ uploadedBy: req.params.id });

    // Delete all download records by this user
    await Download.deleteMany({ userId: req.params.id });

    // Delete the user
    await User.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'User and their notes deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Count total users
    const totalUsers = await User.countDocuments();

    // Count total notes
    const totalNotes = await Note.countDocuments();

    // Count approved notes
    const approvedNotes = await Note.countDocuments({ approved: true });

    // Count pending notes (not yet approved)
    const pendingNotes = await Note.countDocuments({ approved: false });

    // Count total downloads
    const totalDownloads = await Download.countDocuments();

    // Get top 5 most downloaded notes
    const topNotes = await Note.find({ approved: true })
      .populate('uploadedBy', 'name')
      .sort({ downloadCount: -1 })
      .limit(5);

    // Get 5 most recently uploaded notes (all, including pending)
    const recentNotes = await Note.find()
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get 5 most recently registered users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Get notes count by subject
    const notesBySubject = await Note.aggregate([
      { $match: { approved: true } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalNotes,
        approvedNotes,
        pendingNotes,
        totalDownloads,
        topNotes,
        recentNotes,
        recentUsers,
        notesBySubject
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a note (make it visible to public)
// @route   PUT /api/admin/approve-note/:id
// @access  Private (Admin only)
exports.approveNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    // Toggle the approved status
    note.approved = !note.approved;
    await note.save();

    res.status(200).json({
      success: true,
      message: note.approved ? 'Note approved successfully' : 'Note unapproved successfully',
      data: note
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all pending notes (not yet approved)
// @route   GET /api/admin/pending-notes
// @access  Private (Admin only)
exports.getPendingNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ approved: false })
      .populate('uploadedBy', 'name email')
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

// @desc    Get all notes (including unapproved) for admin management
// @route   GET /api/admin/all-notes
// @access  Private (Admin only)
exports.getAllNotes = async (req, res, next) => {
  try {
    // Pagination setup
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Note.countDocuments();

    const notes = await Note.find()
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