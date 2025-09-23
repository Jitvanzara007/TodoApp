const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Connect to database
connectDB();

// Create admin user if not exists
const createAdmin = async (retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      const adminEmail = process.env.ADMIN_EMAIL;
      const adminPassword = process.env.ADMIN_PASSWORD;

      if (!adminEmail || !adminPassword) {
        console.log('⚠️ Admin credentials not set in .env');
        return;
      }

      const User = require('./models/User');

      // Check if admin exists
      const existingAdmin = await User.findOne({ email: adminEmail });

      if (!existingAdmin) {
        const admin = new User({
          name: 'Admin',
          email: adminEmail,
          password: adminPassword,
          role: 'admin',
          isActive: true
        });

        await admin.save();
        console.log('✅ Admin user created successfully');
      } else {
        console.log('ℹ️ Admin user already exists');
      }
      return; // Success, exit retry loop
    } catch (error) {
      console.error(`❌ Admin creation attempt ${i + 1}/${retries} failed:`, error.message);

      if (i === retries - 1) {
        console.error('❌ Failed to create admin user after all retries');
      } else {
        console.log('⏳ Retrying admin creation in 1 second...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }
};

// Initialize admin after DB connection with retry
const initializeAdmin = async () => {
  console.log('🔄 Initializing admin user...');
  await createAdmin();
};

// Wait for DB connection then create admin
setTimeout(initializeAdmin, 3000); // Increased wait time for DB

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs for auth endpoints
    message: 'Too many authentication attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

// CORS configuration
const corsOptions = {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(limiter);

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        // Check database connectivity
        const mongoose = require('mongoose');
        const dbState = mongoose.connection.readyState;
        const dbStatus = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };

        res.json({
            status: dbState === 1 ? 'OK' : 'DB_ERROR',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV,
            database: {
                status: dbStatus[dbState],
                name: mongoose.connection.name,
                host: mongoose.connection.host
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'ERROR',
            timestamp: new Date().toISOString(),
            error: error.message
        });
    }
});

// API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        message: 'Route not found',
        path: req.originalUrl
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({
            message: 'Validation error',
            errors
        });
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({
            message: `${field} already exists`
        });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            message: 'Invalid token'
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            message: 'Token expired'
        });
    }

    // Default error
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

const PORT = process.env.PORT || 5000;

// Start server only after database connection
const startServer = async () => {
    try {
        // Wait for database connection
        await connectDB();

        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 Health check: http://localhost:${PORT}/health`);
            console.log(`🗄️ Database: Connected to ${process.env.MONGODB_URI.split('/').pop()}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;