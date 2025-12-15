import { useState, useEffect } from 'react'
import {
  Box,
  Heading,
  Text,
  VStack,
  SimpleGrid,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription
} from '@chakra-ui/react'
import Layout from '../components/Layout.jsx'
import DoctorCard from '../components/DoctorCard.jsx'
import SlotCard from '../components/SlotCard.jsx'
import { useData } from '../contexts/DataContext.jsx'

const PatientLanding = () => {
  const { doctors, slots, loading, error, fetchDoctors, fetchSlots } = useData()
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)

  useEffect(() => {
    fetchDoctors()
  }, [])

  useEffect(() => {
    if (selectedDoctor) {
      fetchSlots(selectedDoctor._id)
    } else {
      setSelectedSlot(null)
    }
  }, [selectedDoctor])

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor)
    setSelectedSlot(null)
  }

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot._id === selectedSlot ? null : slot._id)
  }

  const doctorSlots = selectedDoctor ? slots[selectedDoctor._id] || [] : []

  return (
    <Layout title="Book an Appointment">
      {error && (
        <Alert status="error" mb={4} borderRadius="md">
          <AlertIcon />
          <AlertTitle mr={2}>Error!</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <VStack spacing={8} align="stretch">
        {/* Doctors Section */}
        <Box>
          <Heading size="lg" mb={4}>
            Select a Doctor
          </Heading>
          {loading ? (
            <Box textAlign="center" py={8}>
              <Spinner size="xl" />
            </Box>
          ) : doctors.length === 0 ? (
            <Box bg="white" p={6} borderRadius="lg" textAlign="center">
              <Text color="gray.500">No doctors available at the moment.</Text>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor._id}
                  doctor={doctor}
                  isSelected={selectedDoctor?._id === doctor._id}
                  onSelect={() => handleDoctorSelect(doctor)}
                />
              ))}
            </SimpleGrid>
          )}
        </Box>

        {/* Slots Section */}
        {selectedDoctor && (
          <Box>
            <Heading size="lg" mb={4}>
              Available Slots for {selectedDoctor.name}
            </Heading>
            {loading ? (
              <Box textAlign="center" py={8}>
                <Spinner size="xl" />
              </Box>
            ) : doctorSlots.length === 0 ? (
              <Box bg="white" p={6} borderRadius="lg" textAlign="center">
                <Text color="gray.500">
                  No available slots for this doctor at the moment.
                </Text>
              </Box>
            ) : (
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                {doctorSlots.map((slot) => (
                  <SlotCard
                    key={slot._id}
                    slot={slot}
                    doctorId={selectedDoctor._id}
                    isSelected={selectedSlot === slot._id}
                    onSelect={() => handleSlotSelect(slot)}
                  />
                ))}
              </SimpleGrid>
            )}
          </Box>
        )}

        {!selectedDoctor && (
          <Box bg="blue.50" p={6} borderRadius="lg" textAlign="center">
            <Text color="blue.700">
              Please select a doctor above to view available appointment slots.
            </Text>
          </Box>
        )}
      </VStack>
    </Layout>
  )
}

export default PatientLanding

