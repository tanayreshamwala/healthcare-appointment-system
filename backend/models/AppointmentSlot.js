import mongoose from 'mongoose';

const appointmentSlotSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: [true, 'Doctor ID is required'],
    index: true
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required'],
    index: true
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required']
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  bookedCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true
});

// Compound index for efficient slot queries
appointmentSlotSchema.index({ doctorId: 1, startTime: 1, isActive: 1 });
appointmentSlotSchema.index({ startTime: 1, isActive: 1 });

// Virtual to check if slot is available
appointmentSlotSchema.virtual('isAvailable').get(function() {
  return this.isActive && this.bookedCount < this.capacity;
});

const AppointmentSlot = mongoose.model('AppointmentSlot', appointmentSlotSchema);

export default AppointmentSlot;

