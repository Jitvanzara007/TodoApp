const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middlewares/auth');
const { validate } = require('../utils/validators');
const { userValidation } = require('../utils/validators');

// Public routes
router.post('/signup', validate(userValidation.signup), authController.signup);
router.post('/login', validate(userValidation.login), authController.login);
router.post('/refresh', authController.refreshToken);

// Keycloak authentication (public route for initial sync)
router.post('/keycloak', authController.keycloakAuth);

// Protected routes
router.use(auth); // All routes below require authentication
router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);

module.exports = router;