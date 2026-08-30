const express = require('express');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and admin role check to all admin routes
router.use(auth);
router.use(authorize('admin'));

// Add Doctor
router.post('/add-doctor', async (req, res) => {
  const { firstName, lastName, email, specialty, licenseNumber, phoneNumber, password } = req.body;

  if (!firstName || !lastName || !email || !specialty || !licenseNumber || !phoneNumber || !password) {
    return res.status(400).json({ success: false, error: 'All fields are required.' });
  }

  try {
    const doctor = new Doctor({ 
      firstName: firstName.trim(), 
      lastName: lastName.trim(), 
      email: email.trim().toLowerCase(), 
      specialty: specialty.trim(), 
      licenseNumber: licenseNumber.trim(), 
      phoneNumber: phoneNumber.trim(), 
      password 
    });
    
    await doctor.save();
    res.status(201).json({ 
      success: true, 
      message: 'Doctor onboarded successfully.', 
      doctor: {
        id: doctor._id,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        email: doctor.email,
        specialty: doctor.specialty
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'Email or license number already registered.' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// Add Secondary Admin
router.post('/add-admin', async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ success: false, error: 'All fields are required.' });
  }

  try {
    const admin = new Admin({ 
      firstName: firstName.trim(), 
      lastName: lastName.trim(), 
      email: email.trim().toLowerCase(), 
      password 
    });
    
    await admin.save();
    res.status(201).json({ 
      success: true, 
      message: 'Admin account created successfully.' 
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, error: 'Admin with this email already exists.' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// Admin Profile
router.get('/profile', async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password');
    if (!admin) {
      return res.status(404).json({ success: false, error: 'Admin profile not found.' });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error retrieving profile.' });
  }
});

// Update Admin Profile
router.put('/profile', async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;
    const admin = await Admin.findById(req.user.id);
    if (!admin) {
      return res.status(404).json({ success: false, error: 'Admin not found.' });
    }

    if (firstName) admin.firstName = firstName.trim();
    if (lastName) admin.lastName = lastName.trim();
    if (email) admin.email = email.trim().toLowerCase();

    await admin.save();
    const adminObj = admin.toObject();
    delete adminObj.password;

    res.json({ success: true, message: 'Profile updated successfully', admin: adminObj });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error updating profile.' });
  }
});

// Total Doctor Count
router.get('/total-doctors', async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();
    res.json({ totalDoctors });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error counting doctors.' });
  }
});

// Total Patient Count
router.get('/total-patients', async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    res.json({ totalPatients });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error counting patients.' });
  }
});

// Doctor Overview
router.get('/doctor-overview', async (req, res) => {
  try {
    const doctors = await Doctor.find().select('firstName lastName specialty email phoneNumber licenseNumber');
    const doctorOverview = await Promise.all(doctors.map(async (doctor) => {
      const uniquePatients = await Appointment.distinct('patientId', { doctorId: doctor._id });
      const totalAppointments = await Appointment.countDocuments({ doctorId: doctor._id });
      return {
        _id: doctor._id,
        name: `${doctor.firstName} ${doctor.lastName}`,
        email: doctor.email,
        phoneNumber: doctor.phoneNumber,
        licenseNumber: doctor.licenseNumber,
        specialty: doctor.specialty,
        patients: uniquePatients.length,
        appointments: totalAppointments
      };
    }));
    res.json(doctorOverview);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error generating doctor overview.' });
  }
});

// Patient Overview
router.get('/patient-overview', async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('firstName lastName email createdAt');
    const patientOverview = await Promise.all(patients.map(async (patient) => {
      const appointmentCount = await Appointment.countDocuments({ patientId: patient._id });
      const latestAppointment = await Appointment.findOne({ patientId: patient._id }).sort({ date: -1 });
      return {
        _id: patient._id,
        name: `${patient.firstName} ${patient.lastName}`,
        email: patient.email,
        appointments: appointmentCount,
        lastActivity: latestAppointment ? latestAppointment.date : patient.createdAt
      };
    }));
    res.json(patientOverview);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error generating patient overview.' });
  }
});

// Hospital Wide Analytics & KPIs
router.get('/analytics-summary', async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalAppointments = await Appointment.countDocuments();
    const totalPrescriptions = await Prescription.countDocuments();

    // Today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayAppointments = await Appointment.countDocuments({
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const scheduledAppointments = await Appointment.countDocuments({ status: 'scheduled' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });

    // Specialty Breakdown
    const specialtyAgg = await Doctor.aggregate([
      { $group: { _id: '$specialty', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const specialtyDistribution = specialtyAgg.map(item => ({
      specialty: item._id || 'General',
      doctors: item.count
    }));

    const hospitalCapacity = 1000;
    const occupancyRate = Number(((totalPatients / hospitalCapacity) * 100).toFixed(1));

    res.json({
      success: true,
      data: {
        totalDoctors,
        totalPatients,
        totalAppointments,
        totalPrescriptions,
        todayAppointments,
        completedAppointments,
        scheduledAppointments,
        cancelledAppointments,
        occupancyRate,
        hospitalCapacity,
        specialtyDistribution
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error calculating analytics summary.' });
  }
});

// Delete Doctor
router.delete('/doctors/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor not found.' });
    }
    res.json({ success: true, message: 'Doctor removed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error deleting doctor.' });
  }
});

// All Hospital Appointments
router.get('/all-appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'firstName lastName email')
      .populate('doctorId', 'firstName lastName specialty')
      .sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error fetching hospital appointments.' });
  }
});

module.exports = router;
