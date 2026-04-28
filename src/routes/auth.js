const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

// ── helpers ────────────────────────────────────────────────────────────────

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const sendToken = (res, user, statusCode = 200) =>
  res.status(statusCode).json({ token: signToken(user._id), user });

// ── POST /api/auth/register ────────────────────────────────────────────────
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

      const { firstName, lastName, email, password } = req.body;
      const exists = await User.findOne({ email });
      if (exists) return res.status(409).json({ message: 'Email already registered' });

      const user = await User.create({ firstName, lastName, email, password });
      sendToken(res, user, 201);
    } catch (err) { next(err); }
  }
);

// ── POST /api/auth/login ───────────────────────────────────────────────────
// Handles both customer (email + password) and admin (username + password)
router.post('/login', async (req, res, next) => {
  try {
    const { email, username, password } = req.body;

    let user;
    if (username) {
      // Admin login path
      user = await User.findOne({ username });
    } else {
      user = await User.findOne({ email: email?.toLowerCase() });
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    sendToken(res, user);
  } catch (err) { next(err); }
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get('/me', protect, (req, res) => res.json(req.user));

// ── PUT /api/auth/me ───────────────────────────────────────────────────────
router.put('/me', protect, async (req, res, next) => {
  try {
    const { firstName, lastName, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { firstName, lastName, email },
      { new: true, runValidators: true }
    );
    res.json(user);
  } catch (err) { next(err); }
});

module.exports = router;
