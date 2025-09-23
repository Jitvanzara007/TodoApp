require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Todo = require('../models/Todo');
const connectDB = require('../config/db');

// Helper function to seed initial todos
const seedInitialTodos = async (userId) => {
  console.log('Seeding initial todos for user:', userId);
  const sampleTodos = [
    { title: 'Welcome to Todo App!', description: 'This is your first todo. Get started by completing tasks.', priority: 'low', category: 'personal', user: userId },
    { title: 'Complete project setup', description: 'Finish setting up your development environment.', priority: 'high', category: 'work', user: userId },
    { title: 'Review documentation', description: 'Read through the app documentation to understand features.', priority: 'medium', category: 'work', user: userId },
    { title: 'Plan your day', description: 'Create a daily plan with your tasks.', priority: 'medium', category: 'personal', user: userId },
    { title: 'Explore features', description: 'Try out different features like priorities and categories.', priority: 'low', category: 'other', user: userId }
  ];

  const result = await Todo.insertMany(sampleTodos);
  console.log('Seeded todos:', result.length);
  return result;
};

const seedAllUsersTodos = async () => {
  await connectDB();

  try {
    // Delete all existing todos first
    await Todo.deleteMany({});
    console.log('Deleted all existing todos');

    // Get all users except admin
    const users = await User.find({ role: { $ne: 'admin' } });
    console.log(`Found ${users.length} users to seed todos for`);

    for (const user of users) {
      console.log(`Seeding todos for ${user.email}`);

      // Seed new todos
      await seedInitialTodos(user._id);

      // Update user flag
      user.hasInitialTodos = true;
      await user.save();
      console.log(`Seeded 5 todos for ${user.email}`);
    }

    // Count total todos
    const totalTodos = await Todo.countDocuments({ isArchived: false });
    console.log(`Total todos in database: ${totalTodos}`);

  } catch (error) {
    console.error('Error seeding todos:', error);
  } finally {
    mongoose.connection.close();
  }
};

seedAllUsersTodos();