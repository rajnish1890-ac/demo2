const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { createUser, getUserByEmail } = require('../models/userModel');

// Validation middleware for signup
const validateSignup = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/[a-zA-Z]/).withMessage('Password must contain at least 1 letter')
    .matches(/\d/).withMessage('Password must contain at least 1 number')
    .matches(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/).withMessage('Password must contain at least 1 special character'),
];

// Validation middleware for login
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// ------------------- SIGNUP -------------------
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1️⃣ Check if user already exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // 2️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️⃣ Create user in DB
    const user = await createUser(name.trim(), email.trim().toLowerCase(), hashedPassword);

    // ✅ Respond (optional: can auto-login and send JWT here)
    res.status(201).json({ message: 'User created successfully', user });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// ------------------- LOGIN -------------------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Check if user exists
    const user = await getUserByEmail(email.trim().toLowerCase());
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    // 2️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    // 3️⃣ Generate JWT (include basic user info)
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name }, // payload
      process.env.JWT_SECRET,                               // secret
      { expiresIn: '1h' }                                   // expiration
    );

    // 4️⃣ Store JWT in httpOnly cookie (set path to '/' so logout can clear it)
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('token', token, {
      httpOnly: true,
      secure: isProd, // require HTTPS in production
      sameSite: isProd ? 'none' : 'lax', // none for cross-site in production (only works with HTTPS)
      path: '/', // important: match logout clear path
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    // 5️⃣ Send basic user info (no token in body)
    res.json({
      message: 'Login successful',
      name: user.name,
      token
    });
    
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// ------------------- LOGOUT -------------------
const logout = (req, res) => {
  // Explicitly expire the cookie (path must match cookie path from login)
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/', // same path as login cookie
  });

  // Also overwrite with an already-expired cookie for extra safety
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    expires: new Date(0),
  });

  res.json({ message: 'Logged out' });
};

module.exports = { 
  signup, 
  login, 
  logout, 
  validateSignup, 
  validateLogin, 
  handleValidationErrors 
};
