const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');
const auth = require('../middlewares/auth');
const { validate } = require('../utils/validators');
const { todoValidation } = require('../utils/validators');

// All routes require authentication
router.use(auth);

// Todo CRUD routes
router.get('/', todoController.getTodos);
router.get('/stats', todoController.getTodoStats);
router.get('/:id', todoController.getTodo);
router.post('/', validate(todoValidation.create), todoController.createTodo);
router.put('/:id', validate(todoValidation.update), todoController.updateTodo);
router.delete('/:id', todoController.deleteTodo);

// Special actions
router.patch('/:id/toggle', todoController.toggleTodo);
router.patch('/:id/archive', todoController.archiveTodo);

module.exports = router;