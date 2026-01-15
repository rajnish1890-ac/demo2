const express = require('express');
const router = express.Router();
const { signup, login, logout, validateSignup, validateLogin, handleValidationErrors } = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware'); // 🔐 JWT middleware

// Public routes
router.post('/signup', validateSignup, handleValidationErrors, signup);
router.post('/login', validateLogin, handleValidationErrors, login);
router.post('/logout', logout);

// Protected route - requires valid JWT
router.get('/welcome', verifyToken, (req, res) => {
  res.json({
    message: `Welcome to the protected route, ${req.user.name}!`,
    user: req.user,
  });
});

module.exports = router;
