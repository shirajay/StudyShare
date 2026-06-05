// Seed Script - creates an admin user for the StudyShare platform
// Run with: node seed.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/studyshare';

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@studyshare.com' });

    if (existingAdmin) {
      console.log('Admin user already exists:');
      console.log('  Email: admin@studyshare.com');
      console.log('  Role:', existingAdmin.role);
      console.log('  ID:', existingAdmin._id);
      process.exit(0);
    }

    // Create admin user
    // Note: The User model's pre-save hook automatically hashes the password,
    // so we pass the plain password - do NOT double-hash it manually
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@studyshare.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('Admin user created successfully!');
    console.log('  Name:', admin.name);
    console.log('  Email: admin@studyshare.com');
    console.log('  Password: admin123');
    console.log('  Role:', admin.role);
    console.log('  ID:', admin._id);
    console.log('\n⚠️  IMPORTANT: Change the default admin password after first login!');
    console.log('\nYou can now login at: http://localhost:5000 → frontend/pages/login.html');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedAdmin();