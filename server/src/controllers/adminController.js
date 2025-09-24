const Todo = require('../models/Todo');
const User = require('../models/User');

// Get all users (admin only) - includes both local and Keycloak users
const getUsers = async(req, res) => {
    try {
        const {
            page = 1,
                limit = 10,
                search,
                role,
                authProvider,
                sortBy = 'createdAt',
                sortOrder = 'desc'
        } = req.query;

        const query = {};

        // Apply filters
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (role) {
            query.role = role;
        }
        if (authProvider) {
            query.authProvider = authProvider;
        }

        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const users = await User.find(query)
            .sort(sortOptions)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .select('-password -refreshTokens');

        const total = await User.countDocuments(query);

        res.json({
            users,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalUsers: total,
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get single user (admin only)
const getUser = async(req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password -refreshTokens');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({ user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Update user (admin only)
const updateUser = async(req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Prevent actions on superior admin
        if (user.email === 'admin@example.com') {
            return res.status(403).json({
                message: 'Cannot modify the superior admin'
            });
        }

        // Update user fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                user[key] = req.body[key];
            }
        });

        await user.save();

        res.json({
            message: 'User updated successfully',
            user: user.toJSON()
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Delete user (admin only)
const deleteUser = async(req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Prevent actions on superior admin
        if (user.email === 'admin@example.com') {
            return res.status(403).json({
                message: 'Cannot delete the superior admin'
            });
        }

        // Prevent admin from deleting themselves
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                message: 'Cannot delete your own account'
            });
        }

        // Delete user and all their todos
        await Promise.all([
            User.findByIdAndDelete(req.params.id),
            Todo.deleteMany({ user: req.params.id })
        ]);

        res.json({
            message: 'User and all associated todos deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get all todos (admin only)
const getAllTodos = async(req, res) => {
    try {
        const {
            page = 1,
                limit = 10,
                userId,
                completed,
                priority,
                category,
                sortBy = 'createdAt',
                sortOrder = 'desc',
                search
        } = req.query;

        const query = { isArchived: false };

        // Apply filters
        if (userId) {
            query.user = userId;
        }
        if (completed !== undefined) {
            query.completed = completed === 'true';
        }
        if (priority) {
            query.priority = priority;
        }
        if (category) {
            query.category = category;
        }
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const todos = await Todo.find(query)
            .sort(sortOptions)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('user', 'name email role');

        const total = await Todo.countDocuments(query);

        res.json({
            todos,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalTodos: total,
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Get all todos error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Create user (admin only)
const createUser = async(req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email, and password are required'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: 'User with this email already exists'
            });
        }

        const user = new User({
            name,
            email,
            password,
            role: role || 'user'
        });

        await user.save();

        res.status(201).json({
            message: 'User created successfully',
            user: user.toJSON()
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Create todo for any user (admin only)
const createTodo = async(req, res) => {
    try {
        const { userId, title, description, priority, category, dueDate } = req.body;

        if (!userId || !title) {
            return res.status(400).json({
                message: 'User ID and title are required'
            });
        }

        const todo = new Todo({
            user: userId,
            title,
            description,
            priority: priority || 'medium',
            category: category || 'personal',
            dueDate
        });

        await todo.save();

        res.status(201).json({
            message: 'Todo created successfully',
            todo
        });
    } catch (error) {
        console.error('Create todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Update any todo (admin only)
const updateTodo = async(req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        // Update fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                todo[key] = req.body[key];
            }
        });

        await todo.save();

        res.json({
            message: 'Todo updated successfully',
            todo
        });
    } catch (error) {
        console.error('Update todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Delete any todo (admin only)
const deleteTodo = async(req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        await Todo.findByIdAndDelete(req.params.id);

        res.json({
            message: 'Todo deleted successfully'
        });
    } catch (error) {
        console.error('Delete todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get dashboard statistics (admin only)
const getDashboardStats = async(req, res) => {
    try {
        // Total counts
        const totalUsers = await User.countDocuments();
        const totalTodos = await Todo.countDocuments({ isArchived: false });
        const activeUsers = await User.countDocuments({ isActive: true });

        // Auth provider breakdown
        const localUsers = await User.countDocuments({ authProvider: { $ne: 'keycloak' } });
        const keycloakUsers = await User.countDocuments({ authProvider: 'keycloak' });

        // Todo statistics
        const todoStats = await Todo.aggregate([
            { $match: { isArchived: false } },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    completed: { $sum: { $cond: ['$completed', 1, 0] } },
                    pending: { $sum: { $cond: ['$completed', 0, 1] } },
                    highPriority: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
                    mediumPriority: { $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] } },
                    lowPriority: { $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] } }
                }
            }
        ]);

        // Todos over time (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const todosOverTime = await Todo.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo }, isArchived: false } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);

        // User activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const userActivity = await User.aggregate([
            { $match: { lastLogin: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$lastLogin' },
                        month: { $month: '$lastLogin' },
                        day: { $dayOfMonth: '$lastLogin' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);

        // Top users by todo count
        const topUsers = await Todo.aggregate([
            { $match: { isArchived: false } },
            {
                $group: {
                    _id: '$user',
                    todoCount: { $sum: 1 },
                    completedCount: { $sum: { $cond: ['$completed', 1, 0] } }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            {
                $unwind: '$user'
            },
            {
                $project: {
                    name: '$user.name',
                    email: '$user.email',
                    todoCount: 1,
                    completedCount: 1,
                    completionRate: {
                        $round: [
                            { $multiply: [{ $divide: ['$completedCount', '$todoCount'] }, 100] },
                            1
                        ]
                    }
                }
            },
            { $sort: { todoCount: -1 } },
            { $limit: 10 }
        ]);

        // Category distribution
        const categoryStats = await Todo.aggregate([
            { $match: { isArchived: false } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        const stats = todoStats[0] || {
            total: 0,
            completed: 0,
            pending: 0,
            highPriority: 0,
            mediumPriority: 0,
            lowPriority: 0
        };

        stats.completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

        res.json({
            overview: {
                totalUsers,
                totalTodos,
                activeUsers,
                localUsers,
                keycloakUsers,
                completionRate: stats.completionRate
            },
            todoStats: stats,
            todosOverTime,
            userActivity,
            topUsers,
            categoryStats
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    getAllTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    getDashboardStats
};