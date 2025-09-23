require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/db');

const makeAdmin = async () => {
  await connectDB();

  const email = process.argv[2] || process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || 'admin123';

  try {
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        name: 'Admin',
        email,
        password,
        role: 'admin'
      });
      await user.save();
      console.log(`Admin user created: ${user.email}`);
    } else {
      user.role = 'admin';
      await user.save();
      console.log(`User ${user.email} is now an admin.`);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

makeAdmin();