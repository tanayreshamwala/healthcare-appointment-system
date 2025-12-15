import { createContext, useContext, useState, useCallback } from 'react'
import { adminAPI, userAPI } from '../services/api.js'

const DataContext = createContext()

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

export const DataProvider = ({ children }) => {
  const [doctors, setDoctors] = useState([])
  const [slots, setSlots] = useState({})
  const [bookings, setBookings] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch doctors (user view)
  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await userAPI.getDoctors()
      setDoctors(response.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch doctors')
      console.error('Error fetching doctors:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch doctors (admin view)
  const fetchAdminDoctors = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.getDoctors()
      setDoctors(response.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch doctors')
      console.error('Error fetching doctors:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch slots for a specific doctor
  const fetchSlots = useCallback(async (doctorId) => {
    if (!doctorId) return
    
    try {
      setLoading(true)
      setError(null)
      const response = await userAPI.getSlotsByDoctor(doctorId)
      setSlots(prev => ({
        ...prev,
        [doctorId]: response.data.data || []
      }))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch slots')
      console.error('Error fetching slots:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch slots (admin view)
  const fetchAdminSlots = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.getSlots()
      setSlots({ all: response.data.data || [] })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch slots')
      console.error('Error fetching slots:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch booking by ID
  const fetchBooking = useCallback(async (bookingId) => {
    try {
      setLoading(true)
      setError(null)
      const response = await userAPI.getBooking(bookingId)
      setBookings(prev => ({
        ...prev,
        [bookingId]: response.data.data
      }))
      return response.data.data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch booking')
      console.error('Error fetching booking:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Create booking
  const createBooking = useCallback(async (bookingData) => {
    try {
      setLoading(true)
      setError(null)
      const response = await userAPI.createBooking(bookingData)
      const booking = response.data.data
      setBookings(prev => ({
        ...prev,
        [booking._id]: booking
      }))
      return booking
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create booking'
      setError(errorMsg)
      console.error('Error creating booking:', err)
      throw new Error(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  // Create doctor (admin)
  const createDoctor = useCallback(async (doctorData) => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.createDoctor(doctorData)
      const doctor = response.data.data
      setDoctors(prev => [...prev, doctor])
      return doctor
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create doctor'
      setError(errorMsg)
      console.error('Error creating doctor:', err)
      throw new Error(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  // Create slot (admin)
  const createSlot = useCallback(async (slotData) => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.createSlot(slotData)
      const slot = response.data.data
      // Clear cached slots to force refresh
      setSlots({})
      return slot
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create slot'
      setError(errorMsg)
      console.error('Error creating slot:', err)
      throw new Error(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  // Get bookings by doctor (admin)
  const fetchBookingsByDoctor = useCallback(async (doctorId) => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.getBookingsByDoctor(doctorId)
      return response.data.data || []
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch bookings'
      setError(errorMsg)
      console.error('Error fetching bookings:', err)
      throw new Error(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  // Delete slot (admin)
  const deleteSlot = useCallback(async (slotId) => {
    try {
      setLoading(true)
      setError(null)
      const response = await adminAPI.deleteSlot(slotId)
      // Clear cached slots to force refresh
      setSlots({})
      return response.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to delete slot'
      setError(errorMsg)
      console.error('Error deleting slot:', err)
      throw new Error(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [])

  const value = {
    doctors,
    slots,
    bookings,
    loading,
    error,
    fetchDoctors,
    fetchAdminDoctors,
    fetchSlots,
    fetchAdminSlots,
    fetchBooking,
    createBooking,
    createDoctor,
    createSlot,
    deleteSlot,
    fetchBookingsByDoctor,
    clearError: () => setError(null)
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}

