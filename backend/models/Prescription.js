const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Doctor', 
    required: true,
    index: true 
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    default: null
  },
  medication: { 
    type: String, 
    required: true,
    trim: true 
  },
  dosage: { 
    type: String, 
    required: true,
    trim: true 
  },
  frequency: { 
    type: String, 
    required: true,
    trim: true 
  },
  instructions: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'discontinued'],
    default: 'active'
  }
}, { timestamps: true });

prescriptionSchema.index({ patientId: 1, doctorId: 1 });

const Prescription = mongoose.model('Prescription', prescriptionSchema);

module.exports = Prescription;
