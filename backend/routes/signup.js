const express = require('express');
const User = require('../models/User');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, password, role = 'patient' } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide all required fields: firstName, lastName, email, and password.' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        error: 'Password must be at least 6 characters long.' 
      });
    }

    const emailNormalized = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: emailNormalized });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        error: 'An account with this email already exists.' 
      });
    }

    const user = new User({ 
      firstName: firstName.trim(), 
      lastName: lastName.trim(), 
      email: emailNormalized, 
      password, 
      role 
    });

    await user.save();
    
    res.status(201).json({ 
      success: true, 
      message: 'Patient registered successfully. You can now log in.' 
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'Email already exists.' });
    }
    res.status(500).json({ success: false, error: error.message || 'Server error during registration.' });
  }
});

module.exports = router;
