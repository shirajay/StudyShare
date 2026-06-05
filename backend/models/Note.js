// Note Model - stores uploaded notes information
const mongoose = require('mongoose');

// Define the Note schema
const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Lecture Notes', 'Assignment', 'Lab Manual', 'Question Paper', 'Reference Book', 'Other'],
    default: 'Lecture Notes'
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  fileUrl: {
    type: String,
    required: [true, 'File URL is required']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploaded by user ID is required']
  },
  approved: {
    type: Boolean,
    default: false // Notes need admin approval before being visible
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create index on subject and title for faster search queries
noteSchema.index({ subject: 1, title: 'text' });

module.exports = mongoose.model('Note', noteSchema);