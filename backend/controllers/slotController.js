import AppointmentSlot from "../models/AppointmentSlot.js";
import Doctor from "../models/Doctor.js";
import Booking from "../models/Booking.js";

/**
 * Create a new appointment slot
 */
export const createSlot = async (req, res, next) => {
  try {
    const { doctorId, startTime, endTime, capacity } = req.body;

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Validate time range
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time",
      });
    }

    if (start < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Start time cannot be in the past",
      });
    }

    const slot = await AppointmentSlot.create({
      doctorId,
      startTime: start,
      endTime: end,
      capacity,
      bookedCount: 0,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: slot,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all appointment slots (admin)
 */
export const getSlots = async (req, res, next) => {
  try {
    const slots = await AppointmentSlot.find()
      .populate("doctorId", "name specialization")
      .sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get slots for a specific doctor (user)
 */
export const getSlotsByDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.query;

    if (!doctorId) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID is required",
      });
    }

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Get active slots for this doctor that haven't started yet (can still be booked)
    const now = new Date();

    // Get all active slots first (for debugging/comparison)
    const allSlots = await AppointmentSlot.find({
      doctorId: doctorId,
      isActive: true,
    });

    // Get slots that haven't started yet (only these can be booked)
    const slots = await AppointmentSlot.find({
      doctorId: doctorId,
      isActive: true,
      startTime: { $gte: now }, // Only show slots that haven't started
    })
      .populate("doctorId", "name specialization")
      .sort({ startTime: 1 });

    // Log for debugging
    if (allSlots.length > 0 && slots.length === 0) {
      console.log(
        `Warning: Doctor ${doctorId} has ${allSlots.length} active slot(s), but none have future startTime.`
      );
      console.log(`Current time: ${now.toISOString()}`);
      console.log(
        `Slot startTimes: ${allSlots
          .map((s) => s.startTime.toISOString())
          .join(", ")}`
      );
    } else {
      console.log(
        `Doctor ${doctorId}: Found ${slots.length} bookable slot(s) out of ${allSlots.length} active slot(s)`
      );
    }

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single slot by ID
 */
export const getSlotById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const slot = await AppointmentSlot.findById(id).populate(
      "doctorId",
      "name specialization"
    );

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found",
      });
    }

    res.status(200).json({
      success: true,
      data: slot,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a slot and all associated bookings
 */
export const deleteSlot = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find the slot
    const slot = await AppointmentSlot.findById(id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found",
      });
    }

    // Delete all bookings associated with this slot
    const deleteBookingsResult = await Booking.deleteMany({ slotId: id });

    // Delete the slot
    await AppointmentSlot.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Slot and all associated bookings deleted successfully",
      data: {
        deletedSlot: slot._id,
        deletedBookingsCount: deleteBookingsResult.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
