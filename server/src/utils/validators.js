const Joi = require('joi');

// User validation schemas
const userValidation = {
    signup: Joi.object({
        name: Joi.string().min(2).max(50).trim().required(),
        email: Joi.string().email().lowercase().trim().required(),
        password: Joi.string().min(6).required(),
        confirmPassword: Joi.string().valid(Joi.ref('password')).required()
    }),

    login: Joi.object({
        email: Joi.string().email().lowercase().trim().required(),
        password: Joi.string().required()
    }),

    updateProfile: Joi.object({
        name: Joi.string().min(2).max(50).trim(),
        avatar: Joi.string().uri().allow('')
    })
};

// Todo validation schemas
const todoValidation = {
    create: Joi.object({
        title: Joi.string().min(1).max(200).trim().required(),
        description: Joi.string().max(1000).trim().allow(''),
        priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
        tags: Joi.array().items(Joi.string().max(30).trim()).max(10),
        dueDate: Joi.date().allow(null),
        category: Joi.string().valid('personal', 'work', 'shopping', 'health', 'other').default('personal'),
        completed: Joi.boolean().default(false)
    }),

    update: Joi.object({
        title: Joi.string().min(1).max(200).trim(),
        description: Joi.string().max(1000).trim().allow(''),
        completed: Joi.boolean(),
        priority: Joi.string().valid('low', 'medium', 'high'),
        tags: Joi.array().items(Joi.string().max(30).trim()).max(10),
        dueDate: Joi.date().allow(null),
        category: Joi.string().valid('personal', 'work', 'shopping', 'health', 'other'),
        isArchived: Joi.boolean()
    })
};

// Admin validation schemas
const adminValidation = {
    updateUser: Joi.object({
        name: Joi.string().min(2).max(50).trim(),
        role: Joi.string().valid('user', 'admin'),
        isActive: Joi.boolean()
    })
};

const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            return res.status(400).json({
                message: 'Validation error',
                errors: error.details.map(detail => ({
                    field: detail.path[0],
                    message: detail.message
                }))
            });
        }
        next();
    };
};

module.exports = {
    userValidation,
    todoValidation,
    adminValidation,
    validate
};