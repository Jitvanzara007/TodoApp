require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Todo = require('../models/Todo');
const connectDB = require('../config/db');

const populateSampleData = async () => {
  await connectDB();

  try {
    console.log('Populating sample data...');

    // Create sample users
    const sampleUsers = [
      { name: 'John Doe', email: 'john@example.com', password: 'password123', role: 'user' },
      { name: 'Jane Smith', email: 'jane@example.com', password: 'password123', role: 'user' },
      { name: 'Bob Johnson', email: 'bob@example.com', password: 'password123', role: 'user' },
      { name: 'Alice Brown', email: 'alice@example.com', password: 'password123', role: 'user' },
      { name: 'Charlie Wilson', email: 'charlie@example.com', password: 'password123', role: 'user' }
    ];

    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`Created user: ${user.email}`);

        // Create some todos for this user
        const todos = [
          { title: 'Morning workout', description: '30 minutes cardio', priority: 'high', category: 'health', user: user._id },
          { title: 'Team meeting', description: 'Discuss project updates', priority: 'medium', category: 'work', user: user._id },
          { title: 'Grocery shopping', description: 'Buy weekly groceries', priority: 'low', category: 'personal', user: user._id },
          { title: 'Read book', description: 'Finish reading current book', priority: 'medium', category: 'personal', user: user._id },
          { title: 'Code review', description: 'Review pull requests', priority: 'high', category: 'work', user: user._id }
        ];

        await Todo.insertMany(todos);
        console.log(`Created 5 todos for ${user.email}`);
      }
    }

    // Count totals
    const totalUsers = await User.countDocuments();
    const totalTodos = await Todo.countDocuments();

    console.log(`Total users: ${totalUsers}`);
    console.log(`Total todos: ${totalTodos}`);

  } catch (error) {
    console.error('Error populating sample data:', error);
  } finally {
    mongoose.connection.close();
  }
};

populateSampleData();