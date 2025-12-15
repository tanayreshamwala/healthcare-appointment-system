import Booking from '../models/Booking.js';
import AppointmentSlot from '../models/AppointmentSlot.js';
import mongoose from 'mongoose';

/**
 * Concurrency-safe booking service
 * Uses atomic MongoDB operations to prevent overbooking under concurrent requests
 * 
 * CONCURRENCY HANDLING:
 * - Uses atomic findOneAndUpdate with conditions to check and increment capacity
 * - The $lt operator in the query ensures atomic capacity check
 * - Only one update can succeed when capacity is reached, preventing overbooking
 * - This approach works on both standalone MongoDB and replica sets
 */
class BookingService {
  /**
   * Creates a new booking with concurrency-safe logic
   * 
   * Uses atomic operations that prevent race conditions where multiple users
   * try to book the last available slot simultaneously.
   */
  async createBooking(doctorId, slotId, userIdentifier) {
    // First, fetch slot to validate and get capacity
    const slot = await AppointmentSlot.findById(slotId).populate('doctorId');
    
    if (!slot) {
      throw new Error('Appointment slot not found');
    }

    if (!slot.isActive) {
      throw new Error('Appointment slot is not active');
    }

    if (slot.doctorId._id.toString() !== doctorId.toString()) {
      throw new Error('Slot does not belong to the specified doctor');
    }

    // Atomic capacity check and increment using findOneAndUpdate
    // The query condition ensures we only update if bookedCount < capacity
    // This is atomic and prevents overbooking - MongoDB guarantees atomicity
    // for single document operations, even without transactions
    const updatedSlot = await AppointmentSlot.findOneAndUpdate(
      {
        _id: slotId,
        isActive: true,
        bookedCount: { $lt: slot.capacity } // Only update if capacity not exceeded
      },
      {
        $inc: { bookedCount: 1 }
      },
      {
        new: true
      }
    );

    if (!updatedSlot) {
      throw new Error('Slot is fully booked or no longer available');
    }

    // Calculate expiry time (2 minutes from now)
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

    // Create booking with PENDING status
    // After capacity check passes, booking is created and will be confirmed
    const booking = await Booking.create({
      doctorId: doctorId,
      slotId: slotId,
      userIdentifier: userIdentifier,
      status: 'PENDING', // Start as PENDING
      expiresAt: expiresAt
    });

    // Automatically confirm the booking since capacity check already passed
    // In a real system, this might involve payment processing or additional validation
    // For this simple system, we confirm immediately after creation
    const confirmedBooking = await this.confirmBooking(booking._id);

    // Populate doctor and slot information before returning
    const populatedBooking = await Booking.findById(confirmedBooking._id)
      .populate('doctorId', 'name specialization')
      .populate('slotId', 'startTime endTime capacity bookedCount');

    return populatedBooking;
  }

  /**
   * Confirms a booking (moves from PENDING to CONFIRMED)
   * Only updates status - does not populate fields (caller should populate if needed)
   */
  async confirmBooking(bookingId) {
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'PENDING') {
      throw new Error(`Booking cannot be confirmed. Current status: ${booking.status}`);
    }

    booking.status = 'CONFIRMED';
    await booking.save();

    return booking;
  }

  /**
   * Marks a booking as FAILED and releases slot capacity
   */
  async failBooking(bookingId) {
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    // Only process if still PENDING
    if (booking.status === 'PENDING') {
      booking.status = 'FAILED';
      await booking.save();

      // Release capacity atomically
      await AppointmentSlot.findByIdAndUpdate(
        booking.slotId,
        { $inc: { bookedCount: -1 } }
      );
    }

    return booking;
  }

  /**
   * Expires old PENDING bookings (for expiry worker)
   * Processes bookings that have been PENDING for more than 2 minutes
   */
  async expirePendingBookings() {
    const now = new Date();
    const expiredBookings = await Booking.find({
      status: 'PENDING',
      expiresAt: { $lt: now }
    });

    const results = [];
    
    for (const booking of expiredBookings) {
      try {
        const failedBooking = await this.failBooking(booking._id);
        results.push({ bookingId: booking._id, status: 'FAILED', success: true });
      } catch (error) {
        results.push({ bookingId: booking._id, status: 'ERROR', error: error.message, success: false });
      }
    }

    return results;
  }

  /**
   * Gets a booking by ID
   */
  async getBookingById(bookingId) {
    const booking = await Booking.findById(bookingId)
      .populate('doctorId', 'name specialization')
      .populate('slotId', 'startTime endTime capacity bookedCount');
    
    return booking;
  }

  /**
   * Gets all bookings for a specific doctor
   * Optionally filters by status (default: CONFIRMED for admin view)
   */
  async getBookingsByDoctor(doctorId, status = 'CONFIRMED') {
    const query = { doctorId };
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    const bookings = await Booking.find(query)
      .populate('doctorId', 'name specialization')
      .populate('slotId', 'startTime endTime capacity bookedCount')
      .sort({ createdAt: -1 });
    
    return bookings;
  }
}

export default new BookingService();
