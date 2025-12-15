import express from 'express';
import { getDoctors } from '../controllers/doctorController.js';
import { getSlotsByDoctor, getSlotById } from '../controllers/slotController.js';
import {
  createBooking,
  getBooking
} from '../controllers/bookingController.js';
import { validateCreateBooking } from '../middleware/validation.js';

const router = express.Router();

// Doctor routes
router.get('/doctors', getDoctors);

// Slot routes
router.get('/slots', getSlotsByDoctor);
router.get('/slots/:id', getSlotById);

// Booking routes
router.post('/bookings', validateCreateBooking, createBooking);
router.get('/bookings/:id', getBooking);

export default router;

