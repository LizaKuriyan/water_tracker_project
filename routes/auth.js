const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/userModel');

const router = express.Router();

/* Signup */
router.get('/signup', (req, res) => {
    res.render('signup', { error: null });
});

router.post('/signup', async (req, res) => {
  const { email, password, confirmPassword } = req.body;

  // 1. Check empty fields
  if (!email || !password || !confirmPassword) {
    return res.render('signup', { error: 'All fields are required' });
  }

  // 2. Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.render('signup', { error: 'Invalid email format' });
  }

  // 3. Password strength validation
  // Min 6 chars, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
  if (!passwordRegex.test(password)) {
    return res.render('signup', { 
      error: 'Password must be at least 6 characters and include uppercase, lowercase, and a number' 
    });
  }

  // 4. Confirm password match
  if (password !== confirmPassword) {
    return res.render('signup', { error: 'Passwords do not match' });
  }

  // 5. Check if email already exists
  const exists = await User.findOne({ email });
  if (exists) {
    return res.render('signup', { error: 'Email already exists' });
  }

  // 6. Hash password
  const hashed = await bcrypt.hash(password, 10);

  // 7. Save user
  await User.create({ email, password: hashed });

  res.redirect('/login');
});


/* Login */
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
    {
      return res.render('login', { error: 'Invalid email' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
    {
      return res.render('login', { error: 'Invalid password' });
    }

    req.session.userId = user._id;
    res.redirect('/dashboard');
});

/* Logout */
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
    res.redirect('/login');
    });
});

module.exports = router;
