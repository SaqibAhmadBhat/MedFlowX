const express = require('express');
const Patient = require('../models/User');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Prescription = require('../models/Prescription');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and patient authorization to all patient routes
router.use(auth);
router.use(authorize('patient'));

// Patient Profile
router.get('/profile', async (req, res) => {
  try {
    const patient = await Patient.findById(req.user.id).select('-password');
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient profile not found.' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching patient profile.' });
  }
});

// Update Patient Profile
router.put('/profile', async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber } = req.body;
    const patient = await Patient.findById(req.user.id);
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found.' });
    }

    if (firstName) patient.firstName = firstName.trim();
    if (lastName) patient.lastName = lastName.trim();
    if (email) patient.email = email.trim().toLowerCase();

    await patient.save();
    const patientWithoutPassword = patient.toObject();
    delete patientWithoutPassword.password;

    res.json({ success: true, message: 'Profile updated successfully', patient: patientWithoutPassword });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'Email is already registered.' });
    }
    res.status(500).json({ success: false, error: 'Error updating profile.' });
  }
});

// Available Slots for Doctor on Given Date
router.get('/available-slots', async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ success: false, error: 'Both doctorId and date parameters are required.' });
    }

    const queryDate = new Date(date);
    const startOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate(), 0, 0, 0);
    const endOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate(), 23, 59, 59, 999);

    const bookedAppointments = await Appointment.find({ 
      doctorId, 
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' }
    });

    const bookedTimes = bookedAppointments.map(app => app.time);
    const allTimeSlots = [
      '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', 
      '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ];

    const availableSlots = allTimeSlots.filter(slot => !bookedTimes.includes(slot));
    res.json(availableSlots);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching available slots.' });
  }
});

// Book Appointment
router.post('/book-appointment', async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;

    if (!doctorId || !date || !time || !reason) {
      return res.status(400).json({ success: false, error: 'Doctor, date, time slot, and reason are required.' });
    }

    const appointmentDate = new Date(date);
    const startOfDay = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate(), 0, 0, 0);
    const endOfDay = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate(), 23, 59, 59, 999);

    // Double-booking check for this doctor
    const isDoctorBooked = await Appointment.findOne({
      doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      time,
      status: { $ne: 'cancelled' }
    });

    if (isDoctorBooked) {
      return res.status(400).json({ 
        success: false, 
        error: `Dr. is already booked at ${time} on this date. Please choose another slot.` 
      });
    }

    const appointment = new Appointment({
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      time,
      reason: reason.trim(),
      status: 'scheduled'
    });

    await appointment.save();
    
    // Populate doctor for clean client response
    await appointment.populate('doctorId', 'firstName lastName specialty');

    res.status(201).json({ 
      success: true, 
      message: 'Appointment booked successfully.', 
      appointment 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Error booking appointment.' });
  }
});

// Cancel Appointment
router.put('/appointments/:id/cancel', async (req, res) => {
  try {
    const { cancellationReason = 'Cancelled by patient' } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found.' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ success: false, error: 'Completed appointments cannot be cancelled.' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = cancellationReason;
    await appointment.save();

    res.json({ success: true, message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error cancelling appointment.' });
  }
});

// Get Patient Appointments (Supports ?view=all or default)
router.get('/appointments', async (req, res) => {
  try {
    const patientId = req.user.id;
    const { view } = req.query;

    let query = { patientId };

    if (view === 'today') {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(query)
      .populate('doctorId', 'firstName lastName specialty email phoneNumber')
      .sort({ date: -1, time: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching patient appointments.' });
  }
});

// Care Team (Doctors Patient has Visited)
router.get('/care-team', async (req, res) => {
  try {
    const patientId = req.user.id;
    const doctorIds = await Appointment.find({ patientId, status: { $ne: 'cancelled' } }).distinct('doctorId');
    const careTeam = await Doctor.find({ _id: { $in: doctorIds } }).select('firstName lastName specialty email phoneNumber');
    res.json(careTeam);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching care team.' });
  }
});

// Prescriptions for Patient
router.get('/prescriptions', async (req, res) => {
  try {
    const patientId = req.user.id;
    const prescriptions = await Prescription.find({ patientId })
      .populate('doctorId', 'firstName lastName specialty')
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching prescriptions.' });
  }
});

module.exports = router;
