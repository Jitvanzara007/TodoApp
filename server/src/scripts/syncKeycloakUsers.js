require('dotenv').config();
const axios = require('axios');
const User = require('../models/User');
const connectDB = require('../config/db');

const KEYCLOAK_URL = 'http://localhost:8080';
const REALM = 'todo-app';
const ADMIN_USER = process.env.KEYCLOAK_ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin';

const syncKeycloakUsers = async () => {
  await connectDB();

  try {
    console.log('Syncing Keycloak users...');

    // Get admin token
    const tokenResponse = await axios.post(`${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`, new URLSearchParams({
      client_id: 'admin-cli',
      username: ADMIN_USER,
      password: ADMIN_PASSWORD,
      grant_type: 'password'
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const adminToken = tokenResponse.data.access_token;

    // Get users from Keycloak
    const usersResponse = await axios.get(`${KEYCLOAK_URL}/admin/realms/${REALM}/users`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });

    const keycloakUsers = usersResponse.data;

    console.log(`Found ${keycloakUsers.length} users in Keycloak`);

    for (const kcUser of keycloakUsers) {
      const email = kcUser.email;
      if (!email) continue;

      // Check if user exists
      let user = await User.findOne({ $or: [{ keycloakId: kcUser.id }, { email }] });

      if (!user) {
        user = new User({
          name: kcUser.firstName + ' ' + kcUser.lastName || kcUser.username,
          email: email,
          keycloakId: kcUser.id,
          role: 'user', // Default role
          isActive: kcUser.enabled,
          authProvider: 'keycloak'
        });
        await user.save();
        console.log(`Created user: ${email}`);

        // Seed todos
        const Todo = require('../models/Todo');
        const sampleTodos = [
          { title: 'Welcome to Todo App!', description: 'This is your first todo.', priority: 'low', category: 'personal', user: user._id },
          { title: 'Complete setup', description: 'Finish your setup.', priority: 'high', category: 'work', user: user._id },
          { title: 'Explore features', description: 'Try out the app.', priority: 'medium', category: 'other', user: user._id }
        ];
        await Todo.insertMany(sampleTodos);
        console.log(`Seeded todos for ${email}`);
      } else {
        // Update if needed
        user.keycloakId = kcUser.id;
        user.isActive = kcUser.enabled;
        await user.save();
        console.log(`Updated user: ${email}`);
      }
    }

    const totalUsers = await User.countDocuments();
    console.log(`Total users in database: ${totalUsers}`);

  } catch (error) {
    console.error('Error syncing Keycloak users:', error.response?.data || error.message);
  } finally {
    process.exit();
  }
};

syncKeycloakUsers();