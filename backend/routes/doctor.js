const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Prescription = require('../models/Prescription');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Public doctor list (used for registration, home, booking dropdowns)
router.get('/all', async (req, res) => {
  try {
    const doctors = await Doctor.find().select('firstName lastName specialty email phoneNumber licenseNumber');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to retrieve doctors list.' });
  }
});

// All subsequent routes require Doctor authentication
router.use(auth);
router.use(authorize('doctor'));

// Doctor Profile
router.get('/profile', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id).select('-password');
    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found.' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error retrieving doctor profile.' });
  }
});

// Update Doctor Profile
router.put('/profile', async (req, res) => {
  try {
    const { firstName, lastName, email, specialty, licenseNumber, phoneNumber } = req.body;
    const doctor = await Doctor.findById(req.user.id);
    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found.' });
    }

    if (firstName) doctor.firstName = firstName.trim();
    if (lastName) doctor.lastName = lastName.trim();
    if (email) doctor.email = email.trim().toLowerCase();
    if (specialty) doctor.specialty = specialty.trim();
    if (licenseNumber) doctor.licenseNumber = licenseNumber.trim();
    if (phoneNumber) doctor.phoneNumber = phoneNumber.trim();

    await doctor.save();
    const doctorWithoutPassword = doctor.toObject();
    delete doctorWithoutPassword.password;

    res.json({ success: true, message: 'Profile updated successfully', doctor: doctorWithoutPassword });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'Email or license number already in use.' });
    }
    res.status(500).json({ success: false, error: 'Server error updating profile.' });
  }
});

// Patients with Appointments Under This Doctor
router.get('/patients-with-appointments', async (req, res) => {
  try {
    const doctorId = req.user.id;
    const appointments = await Appointment.find({ doctorId }).sort({ date: 1 });
    const patientIds = [...new Set(appointments.map(app => app.patientId.toString()))];

    const patients = await User.find({ _id: { $in: patientIds }, role: 'patient' }).select('-password');

    const patientsWithAppointments = patients.map(patient => {
      const patientAppointments = appointments.filter(app => app.patientId.toString() === patient._id.toString());
      const now = new Date();
      const pastVisits = patientAppointments.filter(app => new Date(app.date) < now);
      const upcomingVisits = patientAppointments.filter(app => new Date(app.date) >= now && app.status !== 'cancelled');

      return {
        ...patient.toObject(),
        totalVisits: patientAppointments.length,
        lastVisit: pastVisits.length ? pastVisits[pastVisits.length - 1].date : null,
        nextAppointment: upcomingVisits.length ? upcomingVisits[0].date : null,
        nextAppointmentTime: upcomingVisits.length ? upcomingVisits[0].time : null
      };
    });

    res.json(patientsWithAppointments);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching patient roster.' });
  }
});

// Available Time Slots for Doctor on Given Date
router.get('/available-slots', async (req, res) => {
  try {
    const { date } = req.query;
    const doctorId = req.user.id;

    if (!date) {
      return res.status(400).json({ success: false, error: 'Query parameter date is required.' });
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
    res.status(500).json({ success: false, error: 'Error calculating available slots.' });
  }
});

// Doctor Schedules an Appointment for Patient
router.post('/schedule-appointment', async (req, res) => {
  try {
    const { patientId, date, time, reason } = req.body;
    const doctorId = req.user.id;

    if (!patientId || !date || !time || !reason) {
      return res.status(400).json({ success: false, error: 'All fields are required to schedule an appointment.' });
    }

    const appointmentDate = new Date(date);
    const startOfDay = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate(), 0, 0, 0);
    const endOfDay = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate(), 23, 59, 59, 999);

    // Double booking check
    const existing = await Appointment.findOne({
      doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      time,
      status: { $ne: 'cancelled' }
    });

    if (existing) {
      return res.status(400).json({ 
        success: false, 
        error: `Time slot ${time} is already booked for this date.` 
      });
    }

    const appointment = new Appointment({
      patientId,
      doctorId,
      date: appointmentDate,
      time,
      reason: reason.trim(),
      status: 'scheduled'
    });

    await appointment.save();
    res.status(201).json({ success: true, message: 'Appointment scheduled successfully', appointment });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error scheduling appointment.' });
  }
});

// Update Appointment Status / Consultation Notes
router.put('/appointments/:id/status', async (req, res) => {
  try {
    const { status, notes, cancellationReason } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.user.id });

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found.' });
    }

    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    if (cancellationReason !== undefined) appointment.cancellationReason = cancellationReason;

    await appointment.save();
    res.json({ success: true, message: 'Appointment updated successfully', appointment });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error updating appointment status.' });
  }
});

// Get Doctor Appointments (Today or All with Filter)
router.get('/appointments', async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { view } = req.query; // 'all' or default 'today'

    let query = { doctorId };

    if (view !== 'all') {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'firstName lastName email phoneNumber')
      .sort({ date: 1, time: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching appointments.' });
  }
});

// Prescribe Medication
router.post('/prescribe-medication', async (req, res) => {
  try {
    const { patientId, medication, dosage, frequency, instructions, appointmentId } = req.body;
    const doctorId = req.user.id;

    if (!patientId || !medication || !dosage || !frequency) {
      return res.status(400).json({ 
        success: false, 
        error: 'Patient, medication name, dosage, and frequency are required.' 
      });
    }

    const prescription = new Prescription({
      patientId,
      doctorId,
      appointmentId: appointmentId || null,
      medication: medication.trim(),
      dosage: dosage.trim(),
      frequency: frequency.trim(),
      instructions: instructions ? instructions.trim() : '',
      status: 'active'
    });

    const savedPrescription = await prescription.save();
    res.status(201).json({ 
      success: true, 
      message: 'Medication prescribed successfully.', 
      prescription: savedPrescription 
    });
  } catch (error) {
    console.error('[MedFlowX Prescribe Error]:', error);
    res.status(500).json({ success: false, error: error.message || 'Error prescribing medication.' });
  }
});

// Get All Prescriptions Created by this Doctor
router.get('/prescriptions', async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ doctorId: req.user.id })
      .populate('patientId', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching prescriptions.' });
  }
});

// Get Prescriptions for Specific Patient
router.get('/prescriptions/:patientId', async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ 
      doctorId: req.user.id,
      patientId: req.params.patientId
    }).sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching patient prescriptions.' });
  }
});

// Update a Prescription
router.put('/prescriptions/:id', async (req, res) => {
  try {
    const { medication, dosage, frequency, instructions, status } = req.body;
    const prescription = await Prescription.findOneAndUpdate(
      { _id: req.params.id, doctorId: req.user.id },
      { medication, dosage, frequency, instructions, status },
      { new: true }
    );
    if (!prescription) {
      return res.status(404).json({ success: false, error: 'Prescription not found.' });
    }
    res.json({ success: true, message: 'Prescription updated successfully', prescription });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error updating prescription.' });
  }
});

// Delete a Prescription
router.delete('/prescriptions/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findOneAndDelete({ _id: req.params.id, doctorId: req.user.id });
    if (!prescription) {
      return res.status(404).json({ success: false, error: 'Prescription not found.' });
    }
    res.json({ success: true, message: 'Prescription deleted successfully.' });
  } catch (error) {
    console.error('[MedFlowX Delete Prescription Error]:', error);
    res.status(500).json({ success: false, error: 'Error deleting prescription.' });
  }
});

module.exports = router;