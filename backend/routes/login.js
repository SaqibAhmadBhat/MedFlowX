const express = require('express');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/', async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      error: 'Please provide both email and password.' 
    });
  }

  try {
    const emailNormalized = email.trim().toLowerCase();
    let user;

    if (role === 'doctor') {
      user = await Doctor.findOne({ email: emailNormalized });
    } else if (role === 'admin') {
      user = await Admin.findOne({ email: emailNormalized });
    } else if (role === 'patient') {
      user = await User.findOne({ email: emailNormalized });
    } else {
      // Automatic role discovery fallback if role not specified
      user = await Doctor.findOne({ email: emailNormalized }) || 
             await Admin.findOne({ email: emailNormalized }) || 
             await User.findOne({ email: emailNormalized });
    }

    if (!user) {
      return res.status(400).json({ 
        success: false, 
        error: `Invalid credentials or no ${role || 'user'} account found with this email.` 
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid password. Please check your credentials.' 
      });
    }

    const userRole = user.role || role || 'patient';
    const payload = {
      id: user._id,
      role: userRole,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      success: true,
      token,
      role: userRole,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: userRole,
        specialty: user.specialty || null,
        phoneNumber: user.phoneNumber || null
      }
    });
  } catch (error) {
    console.error('[MedFlowX Login Error]:', error);
    res.status(500).json({ 
      success: false, 
      error: 'An internal server error occurred during login.' 
    });
  }
});

module.exports = router;
