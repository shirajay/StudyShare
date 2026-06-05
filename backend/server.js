// StudyShare - Student Notes Sharing Platform
// Main server entry point

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config();

// Import database connection
const connectDB = require('./config/db');

// Import route files
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// ============ MIDDLEWARE ============

// Enable CORS for frontend communication
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory (for PDF access)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============ ROUTES ============

// Auth routes - register, login, profile
app.use('/api/auth', authRoutes);

// Note routes - CRUD, search, filter, download
app.use('/api/notes', noteRoutes);

// Admin routes - user management, dashboard, approve notes
app.use('/api/admin', adminRoutes);

// ============ ERROR HANDLING ============

// Custom 404 handler for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// Global error handler - catches all unhandled errors
app.use((err, req, res, next) => {
  // Handle Multer file upload errors specifically
  if (err.name === 'MulterError') {
    let message = 'File upload error';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File too large. Maximum size is 10MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field name.';
    }
    return res.status(400).json({
      success: false,
      message
    });
  }

  // Handle custom file filter errors (e.g., non-PDF files)
  if (err.message && err.message.includes('Only PDF files')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  if (process.env.NODE_ENV === 'development') {
    console.error('Server Error:', err.stack);
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ============ START SERVER ============

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`StudyShare Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});