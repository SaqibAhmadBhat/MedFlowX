const Admin = require('../models/Admin');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');

async function seedDemoData() {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('[MedFlowX Seed] Seeding initial Superadmin account...');
      await Admin.create({
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@medflowx.com',
        password: 'Admin@12345'
      });
      console.log('[MedFlowX Seed] Superadmin created: admin@medflowx.com / Admin@12345');
    }

    const doctorCount = await Doctor.countDocuments();
    let doctorId = null;
    if (doctorCount === 0) {
      console.log('[MedFlowX Seed] Seeding initial medical specialists...');
      const doc1 = await Doctor.create({
        firstName: 'Stephen',
        lastName: 'Strange',
        email: 'doctor.smith@medflowx.com',
        password: 'Doctor@123',
        specialty: 'Cardiology',
        licenseNumber: 'CARD-98421',
        phoneNumber: '+1 (555) 349-1029'
      });
      doctorId = doc1._id;

      await Doctor.create({
        firstName: 'Gregory',
        lastName: 'House',
        email: 'doctor.house@medflowx.com',
        password: 'Doctor@123',
        specialty: 'Neurology',
        licenseNumber: 'NEUR-77210',
        phoneNumber: '+1 (555) 882-9901'
      });

      await Doctor.create({
        firstName: 'Meredith',
        lastName: 'Grey',
        email: 'doctor.grey@medflowx.com',
        password: 'Doctor@123',
        specialty: 'General Medicine',
        licenseNumber: 'GEN-44102',
        phoneNumber: '+1 (555) 771-4432'
      });
    } else {
      const existingDoc = await Doctor.findOne();
      if (existingDoc) doctorId = existingDoc._id;
    }

    const userCount = await User.countDocuments();
    let patientId = null;
    if (userCount === 0) {
      console.log('[MedFlowX Seed] Seeding demo patient account...');
      const patient = await User.create({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'patient.jane@medflowx.com',
        password: 'Patient@123'
      });
      patientId = patient._id;
    } else {
      const existingPatient = await User.findOne();
      if (existingPatient) patientId = existingPatient._id;
    }

    // Seed sample appointments if none exist
    const apptCount = await Appointment.countDocuments();
    if (apptCount === 0 && doctorId && patientId) {
      console.log('[MedFlowX Seed] Seeding sample consultations...');
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);

      await Appointment.create({
        patientId,
        doctorId,
        date: today,
        time: '10:00 AM',
        reason: 'Routine cardiovascular checkup and blood pressure assessment',
        status: 'in-progress'
      });

      await Appointment.create({
        patientId,
        doctorId,
        date: tomorrow,
        time: '02:00 PM',
        reason: 'Follow-up diagnostic consultation',
        status: 'scheduled'
      });

      await Prescription.create({
        patientId,
        doctorId,
        medication: 'Atorvastatin 20mg',
        dosage: '1 Tablet Daily',
        frequency: 'Once at night after dinner',
        instructions: 'Maintain low cholesterol diet. Monitor lipid levels in 3 months.',
        status: 'active'
      });
    }

    console.log('[MedFlowX Seed] Demo environment initialized successfully.');
  } catch (err) {
    console.error('[MedFlowX Seed Error] Failed to seed demo data:', err.message);
  }
}

module.exports = seedDemoData;
