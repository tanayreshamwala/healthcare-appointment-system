import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Doctor name is required'],
    trim: true
  },
  specialization: {
    type: String,
    trim: true,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster lookups
doctorSchema.index({ createdAt: -1 });

const Doctor = mongoose.model('Doctor', doctorSchema);

export default Doctor;

