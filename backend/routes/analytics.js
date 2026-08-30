const express = require('express');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const { auth } = require('../middleware/auth');

const router = express.Router();

// System Health / Quick Stats (Public overview)
router.get('/health', async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalAppointments = await Appointment.countDocuments({ status: { $ne: 'cancelled' } });

    res.json({
      status: 'healthy',
      system: 'MedFlowX Healthcare Engine',
      version: '2.0.0',
      stats: {
        doctors: totalDoctors,
        patients: totalPatients,
        appointments: totalAppointments
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ status: 'unhealthy', error: error.message });
  }
});

module.exports = router;
