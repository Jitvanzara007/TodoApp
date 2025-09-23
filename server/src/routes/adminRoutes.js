const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middlewares/auth');
const { adminOnly } = require('../middlewares/rbac');
const { validate } = require('../utils/validators');
const { adminValidation } = require('../utils/validators');

// All routes require authentication and admin role
router.use(auth, adminOnly);

// User management
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.get('/users/:id', adminController.getUser);
router.put('/users/:id', validate(adminValidation.updateUser), adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Todo management
router.get('/todos', adminController.getAllTodos);
router.post('/todos', adminController.createTodo);
router.put('/todos/:id', adminController.updateTodo);
router.delete('/todos/:id', adminController.deleteTodo);

// Dashboard and statistics
router.get('/stats', adminController.getDashboardStats);

module.exports = router;