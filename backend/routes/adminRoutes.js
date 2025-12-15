import express from 'express';
import {
  createDoctor,
  getDoctors
} from '../controllers/doctorController.js';
import {
  createSlot,
  getSlots,
  deleteSlot
} from '../controllers/slotController.js';
import {
  getBookingsByDoctor
} from '../controllers/bookingController.js';
import {
  validateCreateDoctor,
  validateCreateSlot
} from '../middleware/validation.js';

const router = express.Router();

// Doctor routes
router.post('/doctors', validateCreateDoctor, createDoctor);
router.get('/doctors', getDoctors);

// Slot routes
router.post('/slots', validateCreateSlot, createSlot);
router.get('/slots', getSlots);
router.delete('/slots/:id', deleteSlot);

// Booking routes
router.get('/bookings/doctor/:doctorId', getBookingsByDoctor);

export default router;

