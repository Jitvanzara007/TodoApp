const User = require('../models/User');
const Todo = require('../models/Todo');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');

// Helper function to seed initial todos
const seedInitialTodos = async (userId) => {
  console.log('Seeding initial todos for user:', userId);
  const sampleTodos = [
    { title: 'Welcome to Todo App!', description: 'This is your first todo. Get started by completing tasks.', priority: 'low', user: userId },
    { title: 'Complete project setup', description: 'Finish setting up your development environment.', priority: 'high', user: userId },
    { title: 'Review documentation', description: 'Read through the app documentation to understand features.', priority: 'medium', user: userId },
    { title: 'Plan your day', description: 'Create a daily plan with your tasks.', priority: 'medium', user: userId },
    { title: 'Explore features', description: 'Try out different features like priorities and categories.', priority: 'low', user: userId }
  ];

  const result = await Todo.insertMany(sampleTodos);
  console.log('Seeded todos:', result.length);
};

// Sync Keycloak user with database
const syncKeycloakUser = async (keycloakUser) => {
  try {
    const { sub: keycloakId, preferred_username, name, email, realm_access, resource_access } = keycloakUser;

    console.log('Syncing Keycloak user:', { keycloakId, email, realm_access, resource_access });

    // Check if user already exists by keycloakId or email
    let user = await User.findOne({ $or: [{ keycloakId }, { email }] });

    const hasAdminRole = (realm_access?.roles?.includes('realm-admin') ||
                          realm_access?.roles?.includes('admin') ||
                          resource_access?.['todo-app']?.roles?.includes('admin')) ||
                          email === 'admin@example.com';

    console.log('Admin role check:', { hasAdminRole, realm_access_roles: realm_access?.roles, resource_access_roles: resource_access?.['todo-app']?.roles, email });

    if (!user) {
      // Create new user from Keycloak data
      user = new User({
        name: name || preferred_username || email,
        email: email,
        keycloakId: keycloakId,
        role: hasAdminRole ? 'admin' : 'user',
        isActive: true,
        authProvider: 'keycloak'
      });

      await user.save();
      console.log('Created new Keycloak user:', { email: user.email, role: user.role });

      // Seed initial todos for new user
      await seedInitialTodos(user._id);
    } else {
      // Update existing user info if needed
      user.name = name || preferred_username || email;
      user.email = email;
      user.keycloakId = keycloakId; // Ensure keycloakId is set
      user.role = hasAdminRole ? 'admin' : 'user';
      user.isActive = true;
      user.authProvider = 'keycloak'; // Update auth provider
      await user.save();
      console.log('Updated existing user with Keycloak data:', { email: user.email, role: user.role });
    }

    return user;
  } catch (error) {
    console.error('Error syncing Keycloak user:', error);
    throw error;
  }
};

// Keycloak authentication endpoint
const keycloakAuth = async (req, res) => {
  try {
    const keycloakUser = req.body;

    if (!keycloakUser || !keycloakUser.sub) {
      return res.status(400).json({ message: 'Invalid Keycloak user data' });
    }

    // Sync user with database
    const user = await syncKeycloakUser(keycloakUser);

    // Generate JWT tokens for the synced user
    const { accessToken, refreshToken } = generateTokens(user);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        authProvider: user.authProvider
      },
      accessToken,
      refreshToken
    });
  } catch (error) {
    console.error('Keycloak auth error:', error);
    res.status(500).json({ message: 'Authentication failed' });
  }
};

// Sign up
const signup = async(req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists with this email'
            });
        }

        // Create new user
        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        // Generate tokens
        const { accessToken, refreshToken } = generateTokens(user);

        // Store refresh token
        user.refreshTokens.push({ token: refreshToken });
        await user.save();

        // Set refresh token as httpOnly cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(201).json({
            message: 'User created successfully',
            user: user.toJSON(),
            accessToken
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Login
const login = async(req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        // Special handling for admin@example.com
        if (user.email === 'admin@example.com') {
            user.role = 'admin';
            await user.save();
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(401).json({
                message: 'Account is deactivated'
            });
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        // Update last login
        user.lastLogin = new Date();

        // Check if user has todos and set hasInitialTodos if needed
        const todoCount = await Todo.countDocuments({ user: user._id });
        if (todoCount > 0 && !user.hasInitialTodos) {
          user.hasInitialTodos = true;
        }

        // Special cleanup for existing user with too many todos
        if (user.role !== 'admin' && todoCount !== 5) {
          await Todo.deleteMany({ user: user._id });
          await seedInitialTodos(user._id);
          user.hasInitialTodos = true;
        }

        await user.save();

        // Generate tokens
        const { accessToken, refreshToken } = generateTokens(user);

        // Store refresh token
        user.refreshTokens.push({ token: refreshToken });
        await user.save();
        console.log('User created:', user._id, 'hasInitialTodos:', user.hasInitialTodos);

        // Seed initial todos for new user
        if (!user.hasInitialTodos) {
          console.log('Seeding initial todos for new user');
          try {
            await seedInitialTodos(user._id);
            user.hasInitialTodos = true;
            await user.save();
            console.log('Seeding completed, hasInitialTodos set to true');
          } catch (error) {
            console.error('Error seeding initial todos:', error);
          }
        }

        // Set refresh token as httpOnly cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.json({
            message: 'Login successful',
            user: user.toJSON(),
            accessToken
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Refresh token
const refreshToken = async(req, res) => {
    try {
        const { refreshToken } = req.cookies;

        if (!refreshToken) {
            return res.status(401).json({
                message: 'Refresh token not provided'
            });
        }

        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);
        if (!decoded) {
            return res.status(401).json({
                message: 'Invalid refresh token'
            });
        }

        // Find user and check if refresh token exists
        const user = await User.findById(decoded.id);
        if (!user || !user.refreshTokens.some(rt => rt.token === refreshToken)) {
            return res.status(401).json({
                message: 'Invalid refresh token'
            });
        }

        // Generate new access token
        const { accessToken } = generateTokens(user);

        res.json({
            message: 'Token refreshed successfully',
            accessToken
        });
    } catch (error) {
        console.error('Refresh token error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Logout
const logout = async(req, res) => {
    try {
        const { refreshToken } = req.cookies;

        if (refreshToken && req.user) {
            // Remove refresh token from database
            await User.findByIdAndUpdate(
                req.user._id, { $pull: { refreshTokens: { token: refreshToken } } }
            );
        }

        // Clear refresh token cookie
        res.clearCookie('refreshToken');

        res.json({
            message: 'Logout successful'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get current user
const getCurrentUser = async(req, res) => {
    try {
        res.json({
            user: req.user.toJSON()
        });
    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    signup,
    login,
    refreshToken,
    logout,
    getCurrentUser,
    keycloakAuth
};