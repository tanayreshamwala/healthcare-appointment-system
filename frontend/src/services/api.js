import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Admin APIs
export const adminAPI = {
  // Doctor endpoints
  createDoctor: (data) => api.post('/admin/doctors', data),
  getDoctors: () => api.get('/admin/doctors'),

  // Slot endpoints
  createSlot: (data) => api.post('/admin/slots', data),
  getSlots: () => api.get('/admin/slots'),
  deleteSlot: (slotId) => api.delete(`/admin/slots/${slotId}`),

  // Booking endpoints
  getBookingsByDoctor: (doctorId) => api.get(`/admin/bookings/doctor/${doctorId}`)
}

// User APIs
export const userAPI = {
  // Doctor endpoints
  getDoctors: () => api.get('/doctors'),

  // Slot endpoints
  getSlotsByDoctor: (doctorId) => api.get(`/slots?doctorId=${doctorId}`),
  getSlotById: (slotId) => api.get(`/slots/${slotId}`),

  // Booking endpoints
  createBooking: (data) => api.post('/bookings', data),
  getBooking: (bookingId) => api.get(`/bookings/${bookingId}`)
}

export default api

