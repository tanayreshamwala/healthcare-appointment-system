import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: [true, 'Doctor ID is required'],
    index: true
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AppointmentSlot',
    required: [true, 'Slot ID is required'],
    index: true
  },
  userIdentifier: {
    type: String,
    required: [true, 'User identifier is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'FAILED'],
    default: 'PENDING',
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true
  }
});

// Compound indexes for efficient queries
bookingSchema.index({ slotId: 1, status: 1 });
bookingSchema.index({ status: 1, expiresAt: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;

