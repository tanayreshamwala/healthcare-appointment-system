import bookingService from '../services/bookingService.js';

/**
 * Create a new booking
 */
export const createBooking = async (req, res, next) => {
  try {
    const { doctorId, slotId, userIdentifier } = req.body;

    const booking = await bookingService.createBooking(doctorId, slotId, userIdentifier);

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    // Handle specific booking errors
    if (error.message.includes('not found') || error.message.includes('not active')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    if (error.message.includes('fully booked') || error.message.includes('capacity')) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    next(error);
  }
};

/**
 * Get booking by ID
 */
export const getBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await bookingService.getBookingById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all bookings for a specific doctor (admin)
 * Only returns CONFIRMED bookings
 */
export const getBookingsByDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.params;

    if (!doctorId) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID is required'
      });
    }

    // Only show CONFIRMED bookings for admin view
    const bookings = await bookingService.getBookingsByDoctor(doctorId, 'CONFIRMED');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

