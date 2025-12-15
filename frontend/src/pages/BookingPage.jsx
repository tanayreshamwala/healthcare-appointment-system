import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Heading,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  Spinner,
  Text,
  Badge,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Card,
  CardBody,
  Divider
} from '@chakra-ui/react'
import Layout from '../components/Layout.jsx'
import { useData } from '../contexts/DataContext.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { userAPI } from '../services/api.js'

const BookingPage = () => {
  const { slotId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { createBooking, fetchBooking, loading, error } = useData()
  const { login } = useAuth()
  
  const [slot, setSlot] = useState(null)
  const [slotLoading, setSlotLoading] = useState(true)
  const [booking, setBooking] = useState(null)
  const [formData, setFormData] = useState({ userIdentifier: '' })
  const [submitting, setSubmitting] = useState(false)
  const [pollingInterval, setPollingInterval] = useState(null)

  useEffect(() => {
    // Fetch slot details
    const fetchSlotDetails = async () => {
      try {
        setSlotLoading(true)
        const response = await userAPI.getSlotById(slotId)
        setSlot(response.data.data)
      } catch (err) {
        toast({
          title: 'Error',
          description: 'Failed to load slot details',
          status: 'error',
          duration: 5000,
          isClosable: true
        })
        navigate('/')
      } finally {
        setSlotLoading(false)
      }
    }
    fetchSlotDetails()
  }, [slotId])

  useEffect(() => {
    // If booking exists and is PENDING, poll for status updates
    // This handles the case where booking starts as PENDING and gets confirmed
    if (booking && booking.status === 'PENDING') {
      const interval = setInterval(async () => {
        try {
          const updatedBooking = await fetchBooking(booking._id)
          setBooking(updatedBooking)
          
          // Stop polling if booking is no longer PENDING
          if (updatedBooking.status !== 'PENDING') {
            clearInterval(interval)
            setPollingInterval(null)
            
            // Show success message if confirmed
            if (updatedBooking.status === 'CONFIRMED') {
              toast({
                title: 'Booking Confirmed',
                description: 'Your appointment has been confirmed!',
                status: 'success',
                duration: 3000,
                isClosable: true
              })
            }
          }
        } catch (err) {
          console.error('Error polling booking status:', err)
        }
      }, 2000) // Poll every 2 seconds for faster confirmation feedback

      setPollingInterval(interval)

      return () => {
        if (interval) clearInterval(interval)
      }
    } else {
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }
    }
  }, [booking])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.userIdentifier.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter your name or identifier',
        status: 'error',
        duration: 3000,
        isClosable: true
      })
      return
    }

    if (!slot) {
      toast({
        title: 'Error',
        description: 'Slot information not loaded',
        status: 'error',
        duration: 3000,
        isClosable: true
      })
      return
    }

    setSubmitting(true)

    try {
      // Create booking
      const newBooking = await createBooking({
        doctorId: slot.doctorId._id,
        slotId: slotId,
        userIdentifier: formData.userIdentifier
      })

      setBooking(newBooking)
      login(formData.userIdentifier)

      // Show appropriate message based on booking status
      if (newBooking.status === 'PENDING') {
        toast({
          title: 'Booking Created',
          description: 'Your booking is being processed. Please wait for confirmation...',
          status: 'info',
          duration: 3000,
          isClosable: true
        })
      } else if (newBooking.status === 'CONFIRMED') {
        toast({
          title: 'Booking Confirmed',
          description: 'Your appointment has been successfully confirmed!',
          status: 'success',
          duration: 3000,
          isClosable: true
        })
      }
    } catch (err) {
      toast({
        title: 'Booking Failed',
        description: err.message || 'Failed to create booking. Slot may be full.',
        status: 'error',
        duration: 5000,
        isClosable: true
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge colorScheme="green" fontSize="md" px={3} py={1}>CONFIRMED</Badge>
      case 'FAILED':
        return <Badge colorScheme="red" fontSize="md" px={3} py={1}>FAILED</Badge>
      case 'PENDING':
        return <Badge colorScheme="yellow" fontSize="md" px={3} py={1}>PENDING</Badge>
      default:
        return null
    }
  }

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  if (slotLoading) {
    return (
      <Layout title="Book Appointment">
        <Box maxW="2xl" mx="auto" textAlign="center" py={12}>
          <Spinner size="xl" />
          <Text mt={4}>Loading slot details...</Text>
        </Box>
      </Layout>
    )
  }

  if (!slot) {
    return (
      <Layout title="Book Appointment">
        <Box maxW="2xl" mx="auto">
          <Alert status="error" borderRadius="md">
            <AlertIcon />
            <AlertTitle>Slot not found</AlertTitle>
            <AlertDescription>This appointment slot does not exist or is no longer available.</AlertDescription>
          </Alert>
          <Button mt={4} onClick={() => navigate('/')}>Back to Home</Button>
        </Box>
      </Layout>
    )
  }

  return (
    <Layout title="Book Appointment">
      <Box maxW="2xl" mx="auto">
        {!booking ? (
          <Card>
            <CardBody>
              <Heading size="md" mb={4}>
                Complete Your Booking
              </Heading>
              
              {/* Show slot info before booking */}
              {slot && (
                <Box mb={6} p={4} bg="blue.50" borderRadius="md">
                  <Text fontWeight="semibold" mb={2}>Appointment Details:</Text>
                  <VStack align="stretch" spacing={1} fontSize="sm">
                    <Text><strong>Doctor:</strong> {slot.doctorId?.name}</Text>
                    {slot.doctorId?.specialization && (
                      <Text><strong>Specialization:</strong> {slot.doctorId.specialization}</Text>
                    )}
                    <Text><strong>Date & Time:</strong> {formatDateTime(slot.startTime)} - {formatDateTime(slot.endTime)}</Text>
                    <Text><strong>Availability:</strong> {slot.capacity - slot.bookedCount} of {slot.capacity} spots remaining</Text>
                  </VStack>
                </Box>
              )}

              <form onSubmit={handleSubmit}>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Your Name / Identifier</FormLabel>
                    <Input
                      value={formData.userIdentifier}
                      onChange={(e) =>
                        setFormData({ userIdentifier: e.target.value })
                      }
                      placeholder="Enter your name"
                    />
                  </FormControl>
                  <Button
                    type="submit"
                    colorScheme="blue"
                    w="full"
                    isLoading={submitting || loading}
                    loadingText="Creating Booking..."
                    isDisabled={slot && slot.bookedCount >= slot.capacity}
                  >
                    {slot && slot.bookedCount >= slot.capacity ? 'Slot is Full' : 'Book Appointment'}
                  </Button>
                  <Button
                    variant="outline"
                    w="full"
                    onClick={() => navigate('/')}
                  >
                    Cancel
                  </Button>
                </VStack>
              </form>
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardBody>
              <VStack spacing={6} align="stretch">
                <Box textAlign="center">
                  <Heading size="lg" mb={4}>
                    Booking Status
                  </Heading>
                  {getStatusBadge(booking.status)}
                </Box>

                <Divider />

                {booking.status === 'PENDING' && (
                  <Alert status="info" borderRadius="md">
                    <AlertIcon />
                    <Box>
                      <AlertTitle>Booking Processing</AlertTitle>
                      <AlertDescription>
                        Your booking is being processed. This page will update automatically.
                        Bookings expire after 2 minutes if not confirmed.
                      </AlertDescription>
                    </Box>
                  </Alert>
                )}

                {booking.status === 'CONFIRMED' && (
                  <Alert status="success" borderRadius="md">
                    <AlertIcon />
                    <AlertTitle>Booking Confirmed!</AlertTitle>
                    <AlertDescription>
                      Your appointment has been successfully confirmed.
                    </AlertDescription>
                  </Alert>
                )}

                {booking.status === 'FAILED' && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    <AlertTitle>Booking Failed</AlertTitle>
                    <AlertDescription>
                      Your booking could not be completed. The slot may have been fully booked
                      or the booking may have expired.
                    </AlertDescription>
                  </Alert>
                )}

                {booking.status === 'PENDING' && (
                  <Box textAlign="center">
                    <Spinner size="lg" />
                    <Text mt={2} color="gray.600">
                      Waiting for confirmation...
                    </Text>
                  </Box>
                )}

                <Box>
                  <Text fontWeight="semibold" mb={2}>Appointment Details:</Text>
                  <VStack align="stretch" spacing={2} pl={4}>
                    {booking.doctorId && typeof booking.doctorId === 'object' ? (
                      <Text>
                        <strong>Doctor:</strong> {booking.doctorId.name || 'Unknown'}
                        {booking.doctorId.specialization && ` - ${booking.doctorId.specialization}`}
                      </Text>
                    ) : (
                      <Text>
                        <strong>Doctor:</strong> Loading...
                      </Text>
                    )}
                    {booking.slotId && typeof booking.slotId === 'object' ? (
                      <>
                        <Text>
                          <strong>Start:</strong> {formatDateTime(booking.slotId.startTime)}
                        </Text>
                        <Text>
                          <strong>End:</strong> {formatDateTime(booking.slotId.endTime)}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Text>
                          <strong>Start:</strong> Loading...
                        </Text>
                        <Text>
                          <strong>End:</strong> Loading...
                        </Text>
                      </>
                    )}
                    <Text>
                      <strong>Booked by:</strong> {booking.userIdentifier}
                    </Text>
                    <Text>
                      <strong>Created:</strong> {formatDateTime(booking.createdAt)}
                    </Text>
                  </VStack>
                </Box>

                <Button
                  colorScheme="blue"
                  w="full"
                  onClick={() => navigate('/')}
                >
                  Back to Home
                </Button>
              </VStack>
            </CardBody>
          </Card>
        )}
      </Box>
    </Layout>
  )
}

export default BookingPage

