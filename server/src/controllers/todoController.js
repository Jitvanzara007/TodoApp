const Todo = require('../models/Todo');
const User = require('../models/User');

// Get all todos for current user
const getTodos = async(req, res) => {
    try {
        const {
            page = 1,
                limit = 10,
                completed,
                priority,
                category,
                sortBy = 'createdAt',
                sortOrder = 'desc',
                search
        } = req.query;

        const query = { user: req.user._id, isArchived: false };

        // Apply filters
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
            .populate('user', 'name email');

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
        console.error('Get todos error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get single todo
const getTodo = async(req, res) => {
    try {
        const todo = await Todo.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate('user', 'name email');

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        res.json({ todo });
    } catch (error) {
        console.error('Get todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Create new todo
const createTodo = async(req, res) => {
    try {
        const todoData = {
            ...req.body,
            user: req.user._id
        };

        const todo = new Todo(todoData);
        await todo.save();
        await todo.populate('user', 'name email');

        res.status(201).json({
            message: 'Todo created successfully',
            todo
        });
    } catch (error) {
        console.error('Create todo error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Update todo
const updateTodo = async(req, res) => {
    try {
        const todo = await Todo.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        // Update todo fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                todo[key] = req.body[key];
            }
        });

        todo.updatedAt = new Date();
        await todo.save();
        await todo.populate('user', 'name email');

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

// Delete todo
const deleteTodo = async(req, res) => {
    try {
        const todo = await Todo.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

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

// Toggle todo completion
const toggleTodo = async(req, res) => {
    try {
        const todo = await Todo.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        todo.completed = !todo.completed;
        await todo.save();
        await todo.populate('user', 'name email');

        res.json({
            message: `Todo marked as ${todo.completed ? 'completed' : 'pending'}`,
            todo
        });
    } catch (error) {
        console.error('Toggle todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Archive todo
const archiveTodo = async(req, res) => {
    try {
        const todo = await Todo.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!todo) {
            return res.status(404).json({
                message: 'Todo not found'
            });
        }

        todo.isArchived = true;
        await todo.save();

        res.json({
            message: 'Todo archived successfully'
        });
    } catch (error) {
        console.error('Archive todo error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get todo statistics for current user
const getTodoStats = async(req, res) => {
    try {
        const userId = req.user._id;

        const stats = await Todo.aggregate([
            { $match: { user: userId, isArchived: false } },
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

        const categoryStats = await Todo.aggregate([
            { $match: { user: userId, isArchived: false } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);

        const result = stats[0] || {
            total: 0,
            completed: 0,
            pending: 0,
            highPriority: 0,
            mediumPriority: 0,
            lowPriority: 0
        };

        result.completionRate = result.total > 0 ? Math.round((result.completed / result.total) * 100) : 0;
        result.categories = categoryStats;

        res.json({ stats: result });
    } catch (error) {
        console.error('Get todo stats error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    getTodos,
    getTodo,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    archiveTodo,
    getTodoStats
};